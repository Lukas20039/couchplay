// Serverlogik „Kritzelpost“ (server-authoritative), 3–8 Spieler – Stille Post mit Stift.
// Ablauf: intro → work × Stationen → (deliver → vote → stamps) je Brief → final → ctx.end().
// Jede Person hat einen Brief. In jeder Station bearbeitet jeder genau einen fremden Brief (Station 0: den
// eigenen) und sieht davon nur die vorige Station. Gewertet wird erst bei der Zustellung: Jeder drückt je
// Brief einen Stempel auf den besten fremden Beitrag; ein Stempel = ein Punkt.
import { defineGame, type GameContext, type TimerId } from "@couchplay/game-sdk";
import type { PlayerId, SettingsValues } from "@couchplay/protocol";
import manifest from "../../manifest.json" with { type: "json" };
import { IDEAS_PER_PLAYER } from "../constants.js";
import {
  taskOf,
  TIMING,
  type Entry,
  type KpInput,
  type KpPlayerInfo,
  type KpPlayerView,
  type KpResultData,
  type KpSettings,
  type KpTvState,
  type Person,
  type VoteOption,
} from "../shared.js";
import { IDEAS } from "./ideas.js";
import { cleanText, KpInputSchema } from "./input.js";
import { Sheet } from "./sheet.js";

type Ctx = GameContext<KpSettings, KpTvState, KpPlayerView>;
type Phase = "intro" | "work" | "deliver" | "vote" | "stamps" | "final" | "done";

export function parseKpSettings(values: SettingsValues): KpSettings {
  const num = (v: unknown, fallback: number, min: number, max: number): number =>
    typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback;
  return {
    stations: num(values.stations, 6, 3, 8),
    drawSeconds: num(values.drawSeconds, 80, 40, 120),
    writeSeconds: num(values.writeSeconds, 45, 30, 75),
  };
}

interface PlayerState {
  score: number;
  rank: number;
  order: number;
  left: boolean;
  /** Aufgabe der laufenden Station erledigt. */
  done: boolean;
  text: string;
  sheet: Sheet;
  ideas: string[];
  /** Stempel für den laufenden Brief (Station) oder null. */
  vote: number | null;
  gained: number;
}

/** Satzvorrat ohne Wiederholung (erst wenn alles verbraucht ist, wird neu gemischt). */
function createIdeaDeck(ctx: Ctx) {
  let pile: string[] = [];
  return (): string => {
    if (pile.length === 0) pile = ctx.rng.shuffle([...IDEAS]);
    return pile.pop()!;
  };
}

export default defineGame<KpSettings, KpInput, KpTvState, KpPlayerView>({
  manifest,
  inputSchema: KpInputSchema,
  parseSettings: parseKpSettings,
  createGame(ctx) {
    const { settings } = ctx;
    const idea = createIdeaDeck(ctx);
    const count = ctx.players.length;
    const steps = Math.min(settings.stations, count);
    /** Zufälliger Kreis, in dem die Briefe weitergereicht werden; Brief i gehört circle[i]. */
    const circle = ctx.rng.shuffle(ctx.players.map((p) => p.id));
    const letters: Entry[][] = circle.map(() => []);

    const players = new Map<PlayerId, PlayerState>(
      ctx.players.map((p, order) => [
        p.id,
        {
          score: 0,
          rank: 1,
          order,
          left: false,
          done: false,
          text: "",
          sheet: new Sheet(),
          ideas: Array.from({ length: IDEAS_PER_PLAYER }, idea),
          vote: null,
          gained: 0,
        },
      ]),
    );
    const state = (id: PlayerId): PlayerState => players.get(id)!;
    const person = (id: PlayerId): Person => {
      const p = ctx.players.find((x) => x.id === id)!;
      return { id: p.id, name: p.name, avatar: p.avatar, color: p.color };
    };

    let phase: Phase = "intro";
    let step = 0;
    let letter = 0;
    /** Aufgedeckte Stationen des laufenden Briefs. */
    let shown = 0;
    let endsAt = 0;
    let timer: TimerId | null = null;
    let backupTimer: TimerId | null = null;
    const backupDue = new Set<PlayerId>();

    /** Wer bearbeitet in Station `s` den Brief `l`? */
    const workerOf = (l: number, s: number): PlayerId => circle[(l + s) % count]!;
    /** Index des Briefs, den `id` in der laufenden Station bearbeitet. */
    const letterFor = (id: PlayerId): number => (circle.indexOf(id) - step + count) % count;
    const durationMs = (): number => (taskOf(step) === "draw" ? settings.drawSeconds : settings.writeSeconds) * 1000;

    const recomputeRanks = (): void => {
      const sorted = [...players.values()].sort((a, b) => b.score - a.score);
      sorted.forEach((s, i) => {
        const prev = sorted[i - 1];
        s.rank = prev && prev.score === s.score ? prev.rank : i + 1;
      });
    };

    const playerInfos = (): KpPlayerInfo[] =>
      ctx.players
        .map((p) => {
          const s = state(p.id);
          return { ...person(p.id), score: s.score, rank: s.rank, done: phase === "vote" ? s.vote !== null : s.done, left: s.left };
        })
        .sort((a, b) => a.rank - b.rank || state(a.id).order - state(b.id).order);

    /** Beiträge, die `id` im laufenden Brief stempeln darf: nur fremde und nur echte. */
    const votable = (id: PlayerId): Entry[] => letters[letter]!.filter((e) => e.author.id !== id && !e.missing);

    const tvState = (): KpTvState => {
      const base = { players: playerInfos() };
      switch (phase) {
        case "intro":
          return { ...base, phase, endsAt };
        case "work":
          return { ...base, phase, task: taskOf(step), step, steps, endsAt, durationMs: durationMs() };
        case "deliver":
        case "vote":
        case "stamps": {
          const entries = letters[letter]!.slice(0, shown).map((e) => (phase === "stamps" ? e : { ...e, stamps: 0 }));
          const common = { ...base, letter, letters: count, steps, owner: person(circle[letter]!), entries, endsAt };
          return phase === "vote" ? { ...common, phase, durationMs: TIMING.voteMs } : { ...common, phase };
        }
        case "final":
        case "done":
          return { ...base, phase: "final", endsAt };
      }
    };

    const viewFor = (id: PlayerId): KpPlayerView => {
      const s = state(id);
      const base = { score: s.score, rank: s.rank, playerCount: count };
      switch (phase) {
        case "intro":
          return { ...base, phase };
        case "work": {
          const work = { ...base, phase, step, steps, endsAt, durationMs: durationMs(), done: s.done } as const;
          const task = taskOf(step);
          if (task === "write") return { ...work, task, ideas: s.ideas };
          const before = letters[letterFor(id)]!.at(-1)!;
          if (task === "draw") {
            return { ...work, task, text: before.kind === "text" ? before.text : "", strokes: s.sheet.copy(), nextStrokeId: s.sheet.nextStrokeId };
          }
          return { ...work, task, strokes: before.kind === "drawing" ? before.strokes : [] };
        }
        case "deliver":
          return { ...base, phase, owner: person(circle[letter]!).name, mine: circle[letter] === id };
        case "vote":
          return {
            ...base,
            phase,
            letter,
            options: votable(id).map(
              (e): VoteOption => ({ step: e.step, kind: e.kind, author: e.author.name, text: e.kind === "text" ? e.text : "" }),
            ),
            picked: s.vote,
            endsAt,
            durationMs: TIMING.voteMs,
          };
        case "stamps":
          return { ...base, phase, letter, gained: s.gained };
        case "final":
        case "done":
          return { ...base, phase: "final" };
      }
    };

    const publish = (): void => {
      ctx.broadcastTv(tvState());
      ctx.sendToAllPlayers((p) => viewFor(p.id));
    };

    /** Phasen-Countdown. `skippable` nur für reine Wartezeiten; `graceMs` läuft nach dem angezeigten Ende weiter. */
    const schedule = (ms: number, next: () => void, opts: { skippable: boolean; graceMs?: number }): void => {
      if (timer !== null) ctx.timers.clear(timer);
      const grace = opts.graceMs ?? 0;
      const cd = ctx.timers.countdown(
        ms + grace,
        () => {
          timer = null;
          next();
        },
        { skippable: opts.skippable },
      );
      timer = cd.id;
      endsAt = cd.endsAt - grace;
    };

    // ---------------------------------------------------------------- Schreiben und Zeichnen

    const startStep = (n: number): void => {
      step = n;
      phase = "work";
      for (const s of players.values()) {
        s.done = false;
        s.text = "";
        s.sheet = new Sheet();
      }
      schedule(durationMs(), collect, { skippable: false, graceMs: TIMING.graceMs });
      publish();
    };

    /** Station einsammeln: jeder Brief bekommt genau einen Eintrag, notfalls vom Postamt. */
    const collect = (): void => {
      if (phase !== "work") return;
      letters.forEach((entries, l) => {
        const id = workerOf(l, step);
        const s = state(id);
        const common = { step, author: person(id), stamps: 0 };
        if (taskOf(step) === "draw") {
          entries.push({ ...common, kind: "drawing", strokes: s.sheet.strokes, missing: s.sheet.strokes.length === 0 });
        } else {
          entries.push({ ...common, kind: "text", text: s.text || idea(), missing: s.text === "" });
        }
      });
      if (step + 1 < steps) startStep(step + 1);
      else startLetter(0);
    };

    const waiting = (isReady: (s: PlayerState, id: PlayerId) => boolean): boolean =>
      ctx.activePlayerIds().some((id) => ctx.isConnected(id) && !isReady(state(id), id));

    /** Weiter, sobald alle verbundenen Spieler fertig sind. */
    const checkReady = (): void => {
      // Ist gerade niemand verbunden, läuft die Zeit normal weiter.
      if (!ctx.activePlayerIds().some((id) => ctx.isConnected(id))) return;
      if (phase === "work" && !waiting((s) => s.done)) collect();
      else if (phase === "vote" && !waiting((s, id) => s.vote !== null || votable(id).length === 0)) countStamps();
    };

    /** Ansicht der Zeichnenden gedrosselt auffrischen (der Server cached sie für Reconnects). */
    const backup = (id: PlayerId): void => {
      backupDue.add(id);
      backupTimer ??= ctx.timers.setTimeout(() => {
        backupTimer = null;
        if (phase === "work" && taskOf(step) === "draw") for (const p of backupDue) if (!state(p).left) ctx.sendToPlayer(p, viewFor(p));
        backupDue.clear();
      }, TIMING.drawerBackupMs);
    };

    const markDone = (id: PlayerId): void => {
      state(id).done = true;
      ctx.broadcastTv(tvState());
      ctx.sendToPlayer(id, viewFor(id));
      checkReady();
    };

    // ---------------------------------------------------------------- Zustellung

    const startLetter = (n: number): void => {
      letter = n;
      shown = 0;
      phase = "deliver";
      for (const s of players.values()) {
        s.vote = null;
        s.gained = 0;
      }
      schedule(TIMING.coverMs, showNext, { skippable: true });
      publish();
    };

    const showNext = (): void => {
      if (shown >= steps) return startVote();
      const entry = letters[letter]![shown]!;
      shown++;
      schedule(entry.kind === "text" ? TIMING.textMs : TIMING.drawingMs, showNext, { skippable: true });
      ctx.broadcastTv(tvState());
    };

    const startVote = (): void => {
      phase = "vote";
      schedule(TIMING.voteMs, countStamps, { skippable: false });
      publish();
      checkReady();
    };

    const countStamps = (): void => {
      if (phase !== "vote") return;
      phase = "stamps";
      for (const s of players.values()) {
        const entry = s.vote === null ? undefined : letters[letter]![s.vote];
        if (!entry) continue;
        entry.stamps++;
        const author = state(entry.author.id);
        author.score++;
        author.gained++;
      }
      recomputeRanks();
      schedule(TIMING.stampsMs, () => (letter + 1 < count ? startLetter(letter + 1) : showFinal()), { skippable: true });
      publish();
    };

    // ---------------------------------------------------------------- Ende

    const showFinal = (): void => {
      phase = "final";
      schedule(TIMING.finalMs, finish, { skippable: true });
      publish();
    };

    const finish = (): void => {
      if (phase === "done") return;
      phase = "done";
      const infos = playerInfos();
      const data: KpResultData = {
        letters: count,
        steps,
        players: infos.map(({ id, name, score, rank, left }) => ({ id, name, score, rank, left })),
      };
      ctx.end({ ranking: infos.map((p) => ({ playerId: p.id, score: p.score, rank: p.rank })), data });
    };

    schedule(TIMING.introMs, () => startStep(0), { skippable: true });
    publish();

    return {
      onPlayerInput(id, input) {
        const s = state(id);
        if (s.left) return;
        if (input.type === "vote") {
          if (phase !== "vote" || s.vote !== null || !votable(id).some((e) => e.step === input.step)) return;
          s.vote = input.step;
          ctx.broadcastTv(tvState());
          ctx.sendToPlayer(id, viewFor(id));
          checkReady();
          return;
        }
        if (phase !== "work" || s.done) return;
        const drawing = taskOf(step) === "draw";
        if (input.type === "text") {
          const text = cleanText(input.text);
          if (drawing || text === "") return;
          s.text = text;
          markDone(id);
        } else if (!drawing) {
          return;
        } else if (input.type === "done") {
          if (s.sheet.strokes.length > 0) markDone(id);
        } else {
          s.sheet.apply(input);
          backup(id);
        }
      },

      onPlayerLeave(id) {
        const s = players.get(id);
        if (!s || s.left) return;
        s.left = true;
        if (phase === "final" || phase === "done") return;
        if (ctx.activePlayerIds().length < 2) return showFinal();
        ctx.broadcastTv(tvState());
        checkReady();
      },

      onPlayerConnectionChange(id, connected) {
        if (connected) ctx.sendToPlayer(id, viewFor(id));
        else checkReady();
      },
    };
  },
});
