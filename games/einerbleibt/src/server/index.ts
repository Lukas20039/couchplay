// Serverlogik „Einer bleibt übrig“ (server-authoritative), 2–8 Spieler.
// Ablauf: intro → (category → (turn → beat)* → roundEnd)* → final → ctx.end().
// category: Kategorie und wer beginnt (überspringbar).
// turn:     Eine Person tippt, bis ein noch nicht genannter Listeneintrag dabei ist. Falsche oder doppelte Antworten
//           kosten nur Zeit. Zeit um oder „Mir fällt nichts ein“ → ein Leben weg; ohne Leben ist man für die Runde raus.
//           Joker (einer pro Spiel): Zug an eine andere Person weitergeben. Sie bekommt die volle Zeit, kann diesen Zug
//           nicht noch einmal weitergeben und kassiert für die richtige Antwort Konter-Punkte. Danach geht es bei der
//           Person nach der weitergebenden weiter.
// beat:     Kurze Pause mit dem Ergebnis des Zugs.
// roundEnd: Wertung, wer gewonnen hat, einige nicht genannte Einträge (überspringbar).
// Die Zugzeit sinkt mit jedem Umlauf (scoring.ts). Wer nicht verbunden ist, bekommt einen kurzen Zug
// (TIMING.offlineTurnMs); bei Rückkehr während des Zugs gilt wieder die volle Zeit.
// Die Antwortliste verlässt den Server nie; TV und Handys sehen nur Genanntes und die Zahl der offenen Einträge.
import { defineGame, type GameContext, type TimerId } from "@couchplay/game-sdk";
import type { PlayerId, SettingsValues } from "@couchplay/protocol";
import manifest from "../../manifest.json" with { type: "json" };
import { GROUP_IDS, LEVEL_SETTINGS, NERVES_MS, type GroupId, type LevelSetting } from "../constants.js";
import { CATEGORIES_BY_GROUP, type Category } from "../data/index.js";
import { cleanAnswer } from "../normalize.js";
import { computeAwards, scoreRound, turnDurationMs, type RoundScore } from "../scoring.js";
import { unpackSeen } from "../seen.js";
import {
  MISSED_SHOWN,
  TIMING,
  type EbAward,
  type EbCategory,
  type EbEvent,
  type EbInput,
  type EbNamed,
  type EbPlayerInfo,
  type EbPlayerView,
  type EbResultData,
  type EbRoundEndReason,
  type EbSettings,
  type EbTvState,
} from "../shared.js";
import { checkAnswer } from "./check.js";
import { EbInputSchema } from "./input.js";

type Ctx = GameContext<EbSettings, EbTvState, EbPlayerView>;
type Phase = "intro" | "category" | "turn" | "beat" | "roundEnd" | "final" | "done";

export function parseEbSettings(values: SettingsValues): EbSettings {
  const known = new Set<string>(GROUP_IDS);
  const raw = Array.isArray(values.groups) ? values.groups : [];
  const groups = raw.filter((g): g is GroupId => known.has(g));
  const num = (v: unknown, fallback: number, min: number, max: number): number =>
    typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback;
  return {
    groups: groups.length > 0 ? [...new Set(groups)] : [...GROUP_IDS],
    level: (LEVEL_SETTINGS as readonly string[]).includes(values.level as string) ? (values.level as LevelSetting) : "gemischt",
    rounds: num(values.rounds, 4, 1, 8),
    lives: num(values.lives, 2, 1, 3),
    turnSeconds: num(values.turnSeconds, 20, 10, 30),
  };
}

const fitsLevel = (c: Category, level: LevelSetting): boolean => level === "gemischt" || (level === "leicht" ? c.level === 1 : c.level >= 2);

/** Kategorien der gewählten Themen; passt keine zur Schwierigkeit, zählt nur das Thema. */
export function categoryPool(groups: readonly GroupId[], level: LevelSetting): Map<GroupId, Category[]> {
  const pick = (all: boolean) =>
    new Map(groups.map((g) => [g, CATEGORIES_BY_GROUP[g].filter((c) => all || fitsLevel(c, level))] as const).filter(([, list]) => list.length > 0));
  const pool = pick(false);
  return pool.size > 0 ? pool : pick(true);
}

/** Themen reihum; innerhalb des Themas die Kategorie mit der kleinsten Strafe. */
function createDeck(settings: EbSettings, ctx: Ctx) {
  const pool = categoryPool(settings.groups, settings.level);
  const queues = ctx.rng.shuffle([...pool.values()]).map((list) => ctx.rng.shuffle([...list]));
  let turn = 0;
  return {
    size: queues.reduce((n, q) => n + q.length, 0),
    next(penalty: (c: Category) => number): Category | null {
      for (let tries = 0; tries < queues.length; tries++) {
        const queue = queues[turn++ % queues.length]!;
        if (queue.length === 0) continue;
        let best = 0;
        for (let i = 1; i < queue.length; i++) if (penalty(queue[i]!) < penalty(queue[best]!)) best = i;
        return queue.splice(best, 1)[0]!;
      }
      return null;
    },
  };
}

interface PlayerState {
  score: number;
  rank: number;
  lives: number;
  out: boolean;
  joker: boolean;
  roundPoints: number;
  roundPlace: number;
  answers: number;
  counters: number;
  nerves: number;
  left: boolean;
}

export default defineGame<EbSettings, EbInput, EbTvState, EbPlayerView>({
  manifest,
  inputSchema: EbInputSchema,
  parseSettings: parseEbSettings,
  createGame(ctx) {
    const { settings } = ctx;
    const deck = createDeck(settings, ctx);
    const total = Math.min(settings.rounds, deck.size);
    const previousIds = new Set(
      ((ctx.previous?.data as Partial<EbResultData> | undefined)?.categoryIds ?? []).filter((x) => typeof x === "string"),
    );

    const seats = ctx.players.map((p) => p.id);
    const players = new Map<PlayerId, PlayerState>(
      seats.map((id) => [
        id,
        { score: 0, rank: 1, lives: settings.lives, out: false, joker: true, roundPoints: 0, roundPlace: 0, answers: 0, counters: 0, nerves: 0, left: false },
      ]),
    );
    const state = (id: PlayerId): PlayerState => players.get(id)!;
    const infoOf = (id: PlayerId) => ctx.players.find((p) => p.id === id)!;
    const nameOf = (id: PlayerId): string => infoOf(id).name;
    const isAlive = (id: PlayerId): boolean => !state(id).left && !state(id).out;
    const alive = (): PlayerId[] => seats.filter(isAlive);
    const activeIds = (): PlayerId[] => seats.filter((id) => !state(id).left);

    const seenBy = new Map<PlayerId, Set<string>>();
    const penalty = (c: Category): number => {
      let n = previousIds.has(c.id) ? 3 : 0;
      for (const [pid, seen] of seenBy) if (!state(pid).left && seen.has(c.id)) n += 2;
      // Sehr kurze Listen sind bei vielen Leuten nach einem Umlauf vorbei.
      if (c.size < activeIds().length * settings.lives) n += 1;
      return n;
    };

    let phase: Phase = "intro";
    let round = -1;
    let endsAt = 0;
    let durationMs: number = TIMING.introMs;
    let timer: TimerId | null = null;
    let category: Category | null = null;
    /** Genannte Einträge (Index in category.items) in Reihenfolge. */
    let named: EbNamed[] = [];
    let used = new Set<number>();
    let usedRequired = 0;
    let outOrder: PlayerId[] = [];
    let counters = new Map<PlayerId, number>();
    /** Sitz, von dem aus die Reihenfolge weitergeht (bei weitergegebenen Zügen: die weitergebende Person). */
    let cursor = ctx.rng.int(0, seats.length - 1);
    let starterSeat = cursor;
    let turnId = 0;
    let current: PlayerId = seats[cursor]!;
    let passedBy: PlayerId | null = null;
    /** Ziel eines gerade gespielten Jokers (bis der Zug beginnt). */
    let pendingPass: PlayerId | null = null;
    /** Ende des laufenden Zugs bei bestehender Verbindung. */
    let fullEndsAt = 0;
    let lap = 0;
    let lapSeen = new Set<PlayerId>();
    let event: EbEvent | null = null;
    /** Letzte Rückmeldung je Person (für deren Handy). */
    let feedback = new Map<PlayerId, EbEvent>();
    let seq = 0;
    let reason: EbRoundEndReason = "last";
    let scored = new Map<PlayerId, RoundScore>();
    let missed: string[] = [];
    let missedCount = 0;
    let awards: EbAward[] = [];
    const playedIds: string[] = [];

    // ---------------------------------------------------------------- Reihenfolge

    /** Nächste sitzende Person nach dem Sitz `from` (ggf. dieselbe, wenn sonst niemand sitzt). */
    const nextFrom = (from: number): PlayerId | null => {
      for (let i = 1; i <= seats.length; i++) {
        const id = seats[(from + i) % seats.length]!;
        if (isAlive(id)) return id;
      }
      return null;
    };
    const isComplete = (): boolean => category !== null && usedRequired >= category.size;
    const roundOver = (): boolean => isComplete() || alive().length <= 1;
    /** Wer nach dem aktuellen Zug drankommt (null = Runde endet). */
    const upcoming = (): PlayerId | null => {
      if (roundOver()) return null;
      if (phase === "beat" && pendingPass !== null && isAlive(pendingPass)) return pendingPass;
      return nextFrom(cursor);
    };

    // ---------------------------------------------------------------- Ansichten

    const recomputeRanks = (): void => {
      const sorted = [...players.values()].sort((a, b) => b.score - a.score);
      sorted.forEach((s, i) => {
        const prev = sorted[i - 1];
        s.rank = prev && prev.score === s.score ? prev.rank : i + 1;
      });
    };

    const playerInfos = (): EbPlayerInfo[] =>
      ctx.players.map((p) => {
        const s = state(p.id);
        return {
          id: p.id,
          name: p.name,
          avatar: p.avatar,
          color: p.color,
          score: s.score,
          rank: s.rank,
          lives: s.lives,
          out: s.out || s.left,
          joker: s.joker,
          roundPoints: s.roundPoints,
          roundPlace: s.roundPlace,
          left: s.left,
        };
      });

    const publicCategory = (): EbCategory => {
      const c = category!;
      return { id: c.id, group: c.group, title: c.title, hint: c.hint ?? null, level: c.level };
    };

    const tvState = (): EbTvState => {
      const base = { round: Math.max(0, round), total, maxLives: settings.lives, players: playerInfos() };
      switch (phase) {
        case "intro":
          return { ...base, phase, endsAt, durationMs, groups: [...settings.groups], turnSeconds: settings.turnSeconds };
        case "category":
          return { ...base, phase, category: publicCategory(), starter: current, endsAt, durationMs };
        case "turn":
        case "beat":
          return {
            ...base,
            phase,
            category: publicCategory(),
            named: [...named],
            remaining: Math.max(0, category!.size - usedRequired),
            current,
            next: upcoming(),
            passedBy,
            endsAt,
            durationMs,
            event,
          };
        case "roundEnd":
          return {
            ...base,
            phase,
            category: publicCategory(),
            reason,
            winners: [...scored].filter(([, s]) => s.survived).map(([id]) => id),
            namedCount: named.length,
            missed,
            missedCount,
            endsAt,
            durationMs,
            last: round + 1 >= total || activeIds().length < 2,
          };
        case "final":
        case "done":
          return { ...base, phase: "final", endsAt, durationMs, awards };
      }
    };

    const placeOf = (id: PlayerId): number | null => {
      const i = outOrder.indexOf(id);
      return i < 0 ? null : outOrder.length + alive().length - i;
    };

    const viewFor = (id: PlayerId): EbPlayerView => {
      const s = state(id);
      const base = { round: Math.max(0, round), total, score: s.score, rank: s.rank, playerCount: ctx.players.length };
      switch (phase) {
        case "intro":
          return { ...base, phase, endsAt };
        case "category":
        case "turn":
        case "beat": {
          const mine = phase === "turn" && current === id;
          const fb = feedback.get(id);
          const last = named.at(-1);
          return {
            ...base,
            phase: "play",
            category: publicCategory(),
            lives: s.lives,
            maxLives: settings.lives,
            place: placeOf(id),
            joker: s.joker,
            turn:
              phase === "turn"
                ? { id: turnId, mine, name: nameOf(current), passedBy: passedBy === null ? null : nameOf(passedBy), endsAt, durationMs }
                : null,
            nextUp: phase === "category" ? current === id : isAlive(id) && upcoming() === id,
            feedback: fb ? { seq: fb.seq, kind: fb.kind, text: fb.text, counter: fb.counter } : null,
            last: last ? { text: last.text, name: nameOf(last.by) } : null,
            targets:
              mine && s.joker && passedBy === null
                ? alive()
                    .filter((x) => x !== id)
                    .map((x) => ({ id: x, name: nameOf(x), avatar: infoOf(x).avatar, color: infoOf(x).color, lives: state(x).lives }))
                : [],
          };
        }
        case "roundEnd": {
          const r = scored.get(id);
          return {
            ...base,
            phase,
            place: r?.place ?? 0,
            points: r?.points ?? 0,
            survived: r?.survived ?? false,
            reason,
            counters: counters.get(id) ?? 0,
          };
        }
        case "final":
        case "done":
          return { ...base, phase: "final", answers: s.answers, awards: awards.filter((a) => a.playerIds.includes(id)).map((a) => a.kind) };
      }
    };

    const publish = (): void => {
      ctx.broadcastTv(tvState());
      ctx.sendToAllPlayers((p) => viewFor(p.id));
    };

    /** Nächster Phasenwechsel in `ms`; `graceMs` verschiebt nur den Timer, nicht das angezeigte Ende. */
    const schedule = (ms: number, next: () => void, opts: { skippable?: boolean; graceMs?: number; shownMs?: number } = {}): void => {
      if (timer !== null) ctx.timers.clear(timer);
      const grace = opts.graceMs ?? 0;
      const cd = ctx.timers.countdown(
        ms + grace,
        () => {
          timer = null;
          next();
        },
        { skippable: opts.skippable ?? false },
      );
      timer = cd.id;
      endsAt = cd.endsAt - grace;
      durationMs = opts.shownMs ?? ms;
    };

    const makeEvent = (kind: EbEvent["kind"], playerId: PlayerId, over: Partial<EbEvent> = {}): EbEvent => ({
      seq: ++seq,
      kind,
      playerId,
      text: "",
      to: null,
      out: false,
      counter: false,
      ...over,
    });

    // ---------------------------------------------------------------- Phasen

    const startRound = (): void => {
      const c = round + 1 < total && activeIds().length >= 2 ? deck.next(penalty) : null;
      if (!c) return showFinal();
      category = c;
      playedIds.push(c.id);
      named = [];
      used = new Set();
      usedRequired = 0;
      outOrder = [];
      counters = new Map();
      feedback = new Map();
      scored = new Map();
      event = null;
      passedBy = null;
      pendingPass = null;
      lap = 0;
      lapSeen = new Set();
      for (const s of players.values()) {
        s.lives = settings.lives;
        s.out = false;
        s.roundPoints = 0;
        s.roundPlace = 0;
      }
      // Reihum beginnt jede Runde jemand anderer.
      if (round >= 0) starterSeat = (starterSeat + 1) % seats.length;
      current = nextFrom((starterSeat + seats.length - 1) % seats.length)!;
      starterSeat = seats.indexOf(current);
      round++;
      phase = "category";
      schedule(TIMING.categoryMs, () => beginTurn(current, null), { skippable: true });
      publish();
    };

    const beginTurn = (id: PlayerId, from: PlayerId | null): void => {
      phase = "turn";
      turnId++;
      current = id;
      passedBy = from;
      pendingPass = null;
      event = null;
      feedback.delete(id);
      if (from === null) {
        cursor = seats.indexOf(id);
        if (lapSeen.has(id)) {
          lap++;
          lapSeen = new Set();
        }
        lapSeen.add(id);
      }
      const full = turnDurationMs(settings.turnSeconds * 1000, lap);
      fullEndsAt = ctx.now() + full;
      schedule(ctx.isConnected(id) ? full : Math.min(full, TIMING.offlineTurnMs), () => loseLife("timeout"), { graceMs: TIMING.graceMs, shownMs: full });
      publish();
    };

    const startBeat = (ms: number, e: EbEvent): void => {
      phase = "beat";
      event = e;
      feedback.set(e.playerId, e);
      schedule(ms, afterBeat);
      publish();
    };

    const afterBeat = (): void => {
      if (roundOver()) return endRound();
      if (pendingPass !== null && isAlive(pendingPass)) return beginTurn(pendingPass, current);
      beginTurn(nextFrom(cursor)!, null);
    };

    const loseLife = (kind: "timeout" | "giveup"): void => {
      const s = state(current);
      s.lives--;
      if (s.lives <= 0) {
        s.out = true;
        outOrder.push(current);
      }
      startBeat(TIMING.beatLostMs, makeEvent(kind, current, { out: s.out }));
    };

    const endRound = (): void => {
      const survivors = alive();
      reason = isComplete() ? "complete" : "last";
      scored = scoreRound(outOrder, survivors, counters);
      for (const [id, r] of scored) {
        const s = state(id);
        s.roundPlace = r.place;
        if (s.left) continue;
        s.roundPoints = r.points;
        s.score += r.points;
      }
      recomputeRanks();
      const open = category!.items.filter((item, i) => !item.extra && !used.has(i)).map((item) => item.name);
      missedCount = open.length;
      missed = ctx.rng.shuffle(open).slice(0, MISSED_SHOWN);
      phase = "roundEnd";
      schedule(TIMING.roundEndMs, startRound, { skippable: true });
      publish();
    };

    const showFinal = (): void => {
      if (phase === "final" || phase === "done") return;
      phase = "final";
      recomputeRanks();
      awards = computeAwards(
        activeIds().map((id) => {
          const s = state(id);
          return { id, answers: s.answers, counters: s.counters, nerves: s.nerves };
        }),
      );
      schedule(TIMING.finalMs, finish, { skippable: true });
      publish();
    };

    const finish = (): void => {
      if (phase === "done") return;
      phase = "done";
      const infos = playerInfos().sort((a, b) => a.rank - b.rank);
      const data: EbResultData = {
        categoryIds: playedIds,
        total: playedIds.length,
        awards,
        players: infos.map(({ id, name, score, rank, left }) => ({ id, name, score, rank, answers: state(id).answers, counters: state(id).counters, left })),
      };
      ctx.end({ ranking: infos.map((p) => ({ playerId: p.id, score: p.score, rank: p.rank })), data });
    };

    // ---------------------------------------------------------------- Eingaben

    const onAnswer = (id: PlayerId, raw: string): void => {
      const text = cleanAnswer(raw);
      const result = checkAnswer(category!, text);
      if (result.kind !== "hit" || used.has(result.item)) {
        const kind = result.kind === "hit" ? "dup" : result.kind;
        event = makeEvent(kind, id, { text: result.kind === "hit" ? category!.items[result.item]!.name : text });
        feedback.set(id, event);
        ctx.broadcastTv(tvState());
        ctx.sendToPlayer(id, viewFor(id));
        return;
      }
      const item = category!.items[result.item]!;
      const s = state(id);
      used.add(result.item);
      if (!item.extra) usedRequired++;
      named.push({ text: item.name, by: id });
      s.answers++;
      if (endsAt - ctx.now() <= NERVES_MS) s.nerves++;
      const counter = passedBy !== null;
      if (counter) {
        s.counters++;
        counters.set(id, (counters.get(id) ?? 0) + 1);
      }
      startBeat(TIMING.beatOkMs, makeEvent("ok", id, { text: item.name, counter }));
    };

    // Intro nicht überspringbar: In dieser Zeit melden die Handys ihre gespielten Kategorien (Wiederholungsschutz).
    schedule(TIMING.introMs, startRound);
    publish();

    return {
      onPlayerInput(playerId, input) {
        if (input.type === "seen") {
          seenBy.set(playerId, new Set(unpackSeen(input.ids)));
          return;
        }
        // Nur wer dran ist, und nur für den laufenden Zug (verspätete Eingaben treffen nie den nächsten).
        if (phase !== "turn" || playerId !== current || input.turn !== turnId) return;
        if (input.type === "answer") return onAnswer(playerId, input.text);
        if (input.type === "giveup") return loseLife("giveup");
        const s = state(playerId);
        if (!s.joker || passedBy !== null || input.to === playerId || !players.has(input.to) || !isAlive(input.to)) return;
        s.joker = false;
        pendingPass = input.to;
        startBeat(TIMING.beatPassMs, makeEvent("pass", playerId, { to: input.to }));
      },

      onPlayerLeave(playerId) {
        const s = players.get(playerId);
        if (!s || s.left) return;
        const inRound = phase === "category" || phase === "turn" || phase === "beat";
        if (inRound && !s.out) outOrder.push(playerId);
        s.left = true;
        if (activeIds().length === 0) return showFinal();
        if (phase === "category") {
          if (roundOver()) return endRound();
          if (current === playerId) current = nextFrom(seats.indexOf(playerId))!;
        } else if (phase === "turn") {
          if (current === playerId) return startBeat(TIMING.beatLeftMs, makeEvent("left", playerId, { out: true }));
          if (roundOver()) return endRound();
        }
        publish();
      },

      onPlayerConnectionChange(playerId, connected) {
        if (phase === "turn" && playerId === current) {
          const now = ctx.now();
          const target = connected ? fullEndsAt : Math.min(endsAt, now + TIMING.offlineTurnMs);
          if (target !== endsAt && target > now) {
            schedule(target - now, () => loseLife("timeout"), { graceMs: TIMING.graceMs, shownMs: durationMs });
            publish();
            return;
          }
        }
        if (connected) ctx.sendToPlayer(playerId, viewFor(playerId));
      },
    };
  },
});
