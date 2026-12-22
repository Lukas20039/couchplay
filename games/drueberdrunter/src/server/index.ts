// Serverlogik „Drüber oder drunter“ (server-authoritative), 1–8 Spieler.
// Ablauf: intro → (topic → (tip → reveal)×steps → standings)* → final → ctx.end(); nach der letzten Runde direkt final.
// Jede Runde hat ein Thema und eine Kette aus steps + 1 Einträgen (chain.ts). Alle tippen gleichzeitig, ob der nächste
// Wert drüber oder drunter liegt; danach wird er zum bekannten Wert. Ein Tipp ist sofort fix. Die Phase endet nach der
// Bedenkzeit oder sobald alle verbundenen Spieler getippt haben. Wertung siehe scoring.ts; Serie und „Verdoppeln“
// beginnen jede Runde neu.
// Themen werden erst gezogen, wenn sie dran sind – Kategorien reihum, darin bevorzugt solche, die noch kein Teilnehmer
// gespielt hat (Handys melden das, siehe seen.ts) und die nicht in der Vorrunde dran waren.
// Überspringbar: Themenkarte, Auflösung, Zwischenstand, Finale. Nicht: Intro (Handys melden Themen) und Bedenkzeit.
import { defineGame, type GameContext, type TimerId } from "@couchplay/game-sdk";
import type { PlayerId, SettingsValues } from "@couchplay/protocol";
import manifest from "../../manifest.json" with { type: "json" };
import { STEPS_MAX, STEPS_MIN } from "../constants.js";
import { TOPICS_BY_CATEGORY, type Topic, type TopicItem } from "../data/index.js";
import { scoreTip } from "../scoring.js";
import { unpackSeen } from "../seen.js";
import {
  CATEGORY_IDS,
  REVEAL_MS,
  TIMING,
  type CategoryId,
  type DdHidden,
  type DdInput,
  type DdPlayerInfo,
  type DdPlayerView,
  type DdResult,
  type DdResultData,
  type DdSettings,
  type DdTopic,
  type DdTvState,
  type Direction,
} from "../shared.js";
import { buildChain } from "./chain.js";
import { DdInputSchema } from "./input.js";

type Ctx = GameContext<DdSettings, DdTvState, DdPlayerView>;
type Phase = "intro" | "topic" | "tip" | "reveal" | "standings" | "final" | "done";

/** Rohwerte (bereits gegen das Manifest validiert) → typisierte Settings. Defensiv gegen Fremdwerte. */
export function parseDdSettings(values: SettingsValues): DdSettings {
  const known = new Set<string>(CATEGORY_IDS);
  const raw = Array.isArray(values.categories) ? values.categories : [];
  const categories = raw.filter((c): c is CategoryId => known.has(c));
  const num = (v: unknown, fallback: number, min: number, max: number): number =>
    typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback;
  return {
    categories: categories.length > 0 ? [...new Set(categories)] : [...CATEGORY_IDS],
    rounds: num(values.rounds, 3, 1, 8),
    steps: num(values.steps, 8, STEPS_MIN, STEPS_MAX),
    answerSeconds: num(values.answerSeconds, 15, 5, 30),
  };
}

interface PlayerState {
  score: number;
  rank: number;
  roundPoints: number;
  streak: number;
  bestStreak: number;
  correct: number;
  doubleUsed: boolean;
  tip: { dir: Direction; doubled: boolean } | null;
  left: boolean;
  order: number;
}

/** Themen je Kategorie, Kategorien reihum; innerhalb der Kategorie das mit der kleinsten Strafe. */
function createDeck(categories: readonly CategoryId[], ctx: Ctx) {
  const queues = ctx.rng.shuffle(categories).map((c) => ctx.rng.shuffle(TOPICS_BY_CATEGORY[c]));
  let turn = 0;
  return (penalty: (id: string) => number): Topic | null => {
    for (let tries = 0; tries < queues.length; tries++) {
      const queue = queues[turn++ % queues.length]!;
      if (queue.length === 0) continue;
      const scores = queue.map((t) => penalty(t.id));
      return queue.splice(scores.indexOf(Math.min(...scores)), 1)[0]!;
    }
    return null;
  };
}

const publicTopic = ({ category, icon, title, question, unit, up, down, stand }: Topic): DdTopic => ({
  category,
  icon,
  title,
  question,
  unit,
  up,
  down,
  stand,
});
/** Eintrag ohne Wert – einziger Weg, wie der nächste Eintrag vor der Auflösung nach außen geht. */
const hide = ({ label, note }: TopicItem): DdHidden => ({ label, note });

export default defineGame<DdSettings, DdInput, DdTvState, DdPlayerView>({
  manifest,
  inputSchema: DdInputSchema,
  parseSettings: parseDdSettings,
  createGame(ctx) {
    const { settings } = ctx;
    const { steps } = settings;
    const durationMs = settings.answerSeconds * 1000;
    const nextTopic = createDeck(settings.categories, ctx);
    const total = Math.min(
      settings.rounds,
      settings.categories.reduce((n, c) => n + TOPICS_BY_CATEGORY[c].length, 0),
    );
    const previousRaw = (ctx.previous?.data as Partial<DdResultData> | undefined)?.topicIds;
    const previousIds = new Set(Array.isArray(previousRaw) ? previousRaw : []);

    const players = new Map<PlayerId, PlayerState>(
      ctx.players.map((p, order) => [
        p.id,
        { score: 0, rank: 1, roundPoints: 0, streak: 0, bestStreak: 0, correct: 0, doubleUsed: false, tip: null, left: false, order },
      ]),
    );
    const state = (id: PlayerId): PlayerState => players.get(id)!;
    const solo = ctx.players.length === 1;

    const seenBy = new Map<PlayerId, Set<string>>();
    const penalty = (id: string): number => {
      let n = previousIds.has(id) ? 1 : 0;
      for (const [pid, seen] of seenBy) if (!state(pid).left && seen.has(id)) n += 2;
      return n;
    };

    let phase: Phase = "intro";
    let round = -1;
    let step = 0;
    /** Aufgelöste Vergleiche im ganzen Spiel. */
    let played = 0;
    let endsAt = 0;
    let revealAt = 0;
    let timer: TimerId | null = null;
    let topic: Topic | null = null;
    let chain: TopicItem[] = [];
    let results: DdResult[] = [];
    const topicIds: string[] = [];

    const known = (): TopicItem => chain[step]!;
    const next = (): TopicItem => chain[step + 1]!;
    const answer = (): Direction => (next().value > known().value ? "up" : "down");
    const countAt = (): number => revealAt + TIMING.revealLeadMs;
    const resultAt = (): number => countAt() + TIMING.revealCountMs;

    const recomputeRanks = (): void => {
      const sorted = [...players.values()].sort((a, b) => b.score - a.score);
      sorted.forEach((s, i) => {
        const prev = sorted[i - 1];
        s.rank = prev && prev.score === s.score ? prev.rank : i + 1;
      });
    };

    /** Nach Rang sortiert (Gleichstand: Startreihenfolge). */
    const playerInfos = (): DdPlayerInfo[] =>
      ctx.players
        .map((p) => {
          const { score, rank, roundPoints, streak, bestStreak, correct, left } = state(p.id);
          return { id: p.id, name: p.name, avatar: p.avatar, color: p.color, score, rank, roundPoints, streak, bestStreak, correct, left };
        })
        .sort((a, b) => a.rank - b.rank || state(a.id).order - state(b.id).order);

    // --------------------------------------------------------------- Ausgabe

    const tvState = (): DdTvState => {
      const base = { round: Math.max(0, round), total, solo, players: playerInfos() };
      const stepBase = () => ({ ...base, topic: publicTopic(topic!), step, steps, known: { ...known() } });
      switch (phase) {
        case "intro":
          return { ...base, phase, endsAt, categories: [...settings.categories], steps };
        case "topic":
          return { ...base, phase, endsAt, topic: publicTopic(topic!), steps };
        case "tip":
          return {
            ...stepBase(),
            phase,
            next: hide(next()),
            endsAt,
            durationMs,
            tipped: ctx.players.filter((p) => state(p.id).tip !== null).map((p) => p.id),
          };
        case "reveal":
          return {
            ...stepBase(),
            phase,
            next: { ...next() },
            answer: answer(),
            results,
            revealAt,
            countAt: countAt(),
            resultAt: resultAt(),
            endsAt,
          };
        case "standings":
          return { ...base, phase, endsAt };
        case "final":
        case "done":
          return { ...base, phase: "final", endsAt, durationMs: TIMING.finalMs };
      }
    };

    const viewFor = (id: PlayerId): DdPlayerView => {
      const s = state(id);
      const base = { round: Math.max(0, round), total, score: s.score, rank: s.rank, playerCount: ctx.players.length, solo };
      const stepBase = () => ({ ...base, topic: publicTopic(topic!), step, steps, known: { ...known() } });
      switch (phase) {
        case "intro":
          return { ...base, phase };
        case "topic":
          return { ...base, phase, topicId: topic!.id, topic: publicTopic(topic!) };
        case "tip":
          return {
            ...stepBase(),
            phase,
            next: hide(next()),
            tip: s.tip && { ...s.tip },
            canDouble: !s.doubleUsed,
            streak: s.streak,
            endsAt,
            durationMs,
          };
        case "reveal": {
          const result = results.find((r) => r.playerId === id) ?? {
            playerId: id,
            dir: null,
            correct: false,
            doubled: false,
            points: 0,
            streak: 0,
          };
          return { ...stepBase(), phase, next: { ...next() }, answer: answer(), result, scoreBefore: s.score - result.points, resultAt: resultAt() };
        }
        case "standings":
          return { ...base, phase, roundPoints: s.roundPoints };
        case "final":
        case "done":
          return { ...base, phase: "final", correct: s.correct, bestStreak: s.bestStreak, played };
      }
    };

    const publish = (): void => {
      ctx.broadcastTv(tvState());
      ctx.sendToAllPlayers((p) => viewFor(p.id));
    };

    const schedule = (ms: number, then: () => void, skippable: boolean): void => {
      if (timer !== null) ctx.timers.clear(timer);
      const cd = ctx.timers.countdown(
        ms,
        () => {
          timer = null;
          then();
        },
        { skippable },
      );
      timer = cd.id;
      endsAt = cd.endsAt;
    };

    // ---------------------------------------------------------------- Phasen

    const startRound = (): void => {
      const drawn = round + 1 < total ? nextTopic(penalty) : null;
      const built = drawn && buildChain(drawn.items, steps, drawn.unit, ctx.rng);
      if (!drawn || !built) return showFinal(); // durch total und Datentests ausgeschlossen, aber nie hängen bleiben
      topic = drawn;
      chain = built;
      topicIds.push(drawn.id);
      round++;
      step = 0;
      for (const s of players.values()) {
        s.roundPoints = 0;
        s.streak = 0;
        s.doubleUsed = false;
        s.tip = null;
      }
      phase = "topic";
      schedule(TIMING.topicMs, startTip, true);
      publish();
    };

    const startTip = (): void => {
      for (const s of players.values()) s.tip = null;
      results = [];
      phase = "tip";
      schedule(durationMs, reveal, false);
      publish();
    };

    const reveal = (): void => {
      if (phase !== "tip") return;
      const right = answer();
      results = ctx.activePlayerIds().map((id) => {
        const s = state(id);
        const correct = s.tip?.dir === right;
        const doubled = s.tip?.doubled ?? false;
        const { points, streak } = scoreTip(correct, doubled, s.streak, s.score);
        s.score += points;
        s.roundPoints += points;
        s.streak = streak;
        s.bestStreak = Math.max(s.bestStreak, streak);
        if (correct) s.correct++;
        return { playerId: id, dir: s.tip?.dir ?? null, correct, doubled, points, streak };
      });
      played++;
      recomputeRanks();
      phase = "reveal";
      revealAt = ctx.now();
      schedule(REVEAL_MS, afterReveal, true);
      publish();
    };

    const afterReveal = (): void => {
      if (step + 1 < steps) {
        step++;
        startTip();
      } else if (round + 1 >= total) {
        showFinal();
      } else {
        phase = "standings";
        schedule(TIMING.standingsMs, startRound, true);
        publish();
      }
    };

    const showFinal = (): void => {
      phase = "final";
      schedule(TIMING.finalMs, finish, true);
      publish();
    };

    const finish = (): void => {
      if (phase === "done") return;
      phase = "done";
      recomputeRanks();
      const infos = playerInfos();
      const data: DdResultData = {
        topicIds,
        total: topicIds.length,
        players: infos.map(({ id, name, score, rank, correct, bestStreak, left }) => ({ id, name, score, rank, correct, bestStreak, left })),
      };
      ctx.end({ ranking: infos.map((p) => ({ playerId: p.id, score: p.score, rank: p.rank })), data });
    };

    /** Vorzeitig auflösen, wenn alle verbundenen Spieler getippt haben (ist niemand verbunden, läuft die Zeit normal ab). */
    const checkAllTipped = (): void => {
      if (phase !== "tip") return;
      const connected = ctx.activePlayerIds().filter((id) => ctx.isConnected(id));
      if (connected.length > 0 && connected.every((id) => state(id).tip !== null)) reveal();
    };

    schedule(TIMING.introMs, startRound, false);
    publish();

    return {
      onPlayerInput(playerId, input) {
        if (input.type === "seen") {
          seenBy.set(playerId, new Set(unpackSeen(input.ids)));
          return;
        }
        const s = state(playerId);
        if (phase !== "tip" || s.left || s.tip !== null) return;
        const doubled = input.double && !s.doubleUsed;
        s.tip = { dir: input.dir, doubled };
        if (doubled) s.doubleUsed = true;
        ctx.broadcastTv(tvState());
        ctx.sendToPlayer(playerId, viewFor(playerId));
        checkAllTipped();
      },

      onPlayerLeave(playerId) {
        const s = players.get(playerId);
        if (!s || s.left) return;
        s.left = true;
        s.tip = null;
        if (ctx.activePlayerIds().length === 0) {
          finish();
          return;
        }
        ctx.broadcastTv(tvState());
        checkAllTipped();
      },

      onPlayerConnectionChange(playerId, connected) {
        if (!connected) checkAllTipped();
        else ctx.sendToPlayer(playerId, viewFor(playerId));
      },
    };
  },
});
