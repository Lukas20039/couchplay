// Serverlogik „Reingefallen!“ (server-authoritative), 1–8 Spieler.
// Ablauf: intro → (ready → [watch] → play → reveal → [standings])* → final → ctx.end().
// Alle lösen dieselbe Aufgabe gleichzeitig am eigenen Handy; ein abgegebener Tipp ist fix. Während „play“ erfährt
// niemand, ob ein Tipp gestimmt hat – die Lösung steht erst in den Zuständen der Phase „reveal“.
// Vorzeitig weiter geht es, sobald alle Verbundenen abgegeben haben. Ausnahme sind Typen, bei denen Nichtstun richtig
// sein kann (QUIET_KINDS): Sie laufen immer bis zum Ende, und der TV verrät nicht, wer gedrückt hat.
// Zeiten misst nur der Server; nach dem angezeigten Ende zählen Eingaben noch TIMING.graceMs lang (Netzlatenz).
import { defineGame, type GameContext, type TimerId } from "@couchplay/game-sdk";
import type { PlayerId, SettingsValues } from "@couchplay/protocol";
import manifest from "../../manifest.json" with { type: "json" };
import { POINTS, QUIET_KINDS, TEMPOS, type Tempo } from "../constants.js";
import { QUESTIONS, type Question } from "../data/index.js";
import { tasks as text } from "../i18n/de.js";
import { unpackSeen } from "../seen.js";
import {
  STANDINGS_EVERY,
  TIMING,
  type AwardId,
  type LightId,
  type Outcome,
  type RfAward,
  type RfInput,
  type RfPlayerInfo,
  type RfPlayerView,
  type RfResult,
  type RfResultData,
  type RfSettings,
  type RfTvState,
} from "../shared.js";
import { RfInputSchema } from "./input.js";
import { speedBonus, taskDuration } from "./scoring.js";
import { createPlan, createTask, questionTask, tileLabel, type Task } from "./tasks.js";

type Ctx = GameContext<RfSettings, RfTvState, RfPlayerView>;
type Phase = "intro" | "ready" | "watch" | "play" | "reveal" | "standings" | "final" | "done";

/** Merkzeit für „zaehlen“ (ms) bei normalem Tempo; wird im Lauf des Spiels nicht kürzer. */
const WATCH_MS = 5_000;
/** So lange ist das Licht am Ende mindestens grün. */
const GREEN_MIN_MS = 3_000;
/** Zeitfenster für den Tempobonus ab Grün. */
const GREEN_WINDOW_MS = 2_500;

export function parseRfSettings(values: SettingsValues): RfSettings {
  const n = typeof values.tasks === "number" && Number.isFinite(values.tasks) ? Math.round(values.tasks) : 15;
  return {
    tasks: Math.min(30, Math.max(10, n)),
    tempo: TEMPOS.find((x): x is Tempo => x === values.tempo) ?? "normal",
    penalty: values.penalty !== "aus",
  };
}

interface PlayerState {
  order: number;
  score: number;
  rank: number;
  left: boolean;
  right: number;
  traps: number;
  misses: number;
  speedPoints: number;
  streak: number;
  bestStreak: number;
}

/** Was ein Spieler in der laufenden Aufgabe getan hat. */
interface Attempt {
  /** Zeitpunkt des Abgebens; null = noch offen. */
  doneAt: number | null;
  picked: number | null;
  progress: number[];
  taps: number;
  /** Falscher Tipp in der Reihe. */
  failed: boolean;
}
const newAttempt = (): Attempt => ({ doneAt: null, picked: null, progress: [], taps: 0, failed: false });

/** Fangfragen, bevorzugt solche mit der kleinsten Strafe (schon gesehen). */
function createDeck(ctx: Ctx) {
  const queue = ctx.rng.shuffle(QUESTIONS);
  return (penalty: (id: string) => number): Question => {
    let best = 0;
    for (let i = 1; i < queue.length && penalty(queue[best]!.id) > 0; i++) {
      if (penalty(queue[i]!.id) < penalty(queue[best]!.id)) best = i;
    }
    return queue.splice(best, 1)[0]!;
  };
}

export default defineGame<RfSettings, RfInput, RfTvState, RfPlayerView>({
  manifest,
  inputSchema: RfInputSchema,
  parseSettings: parseRfSettings,
  createGame(ctx) {
    const { settings } = ctx;
    const total = settings.tasks;
    const plan = createPlan(total, ctx.rng);
    const nextQuestion = createDeck(ctx);
    const previousIds = new Set(
      ((ctx.previous?.data as Partial<RfResultData> | undefined)?.questionIds ?? []).filter((x) => typeof x === "string"),
    );

    const players = new Map<PlayerId, PlayerState>(
      ctx.players.map((p, order) => [
        p.id,
        { order, score: 0, rank: 1, left: false, right: 0, traps: 0, misses: 0, speedPoints: 0, streak: 0, bestStreak: 0 },
      ]),
    );
    const state = (id: PlayerId): PlayerState => players.get(id)!;
    const isIn = (id: PlayerId): boolean => players.has(id) && !state(id).left;
    const activeIds = (): PlayerId[] => ctx.players.filter((p) => isIn(p.id)).map((p) => p.id);

    const seenBy = new Map<PlayerId, Set<string>>();
    const penalty = (id: string): number => {
      let n = previousIds.has(id) ? 1 : 0;
      for (const [pid, seen] of seenBy) if (isIn(pid) && seen.has(id)) n += 2;
      return n;
    };

    let phase: Phase = "intro";
    let index = -1;
    let timer: TimerId | null = null;
    let lightTimers: TimerId[] = [];
    let endsAt = 0;
    let durationMs = 0;
    let startedAt = 0;
    let task: Task | null = null;
    let light: LightId = "rot";
    let greenAt: number | null = null;
    let attempts = new Map<PlayerId, Attempt>();
    let results: RfResult[] = [];
    const questionIds: string[] = [];

    const attempt = (id: PlayerId): Attempt => {
      let a = attempts.get(id);
      if (!a) attempts.set(id, (a = newAttempt()));
      return a;
    };
    const isDone = (id: PlayerId): boolean => (attempts.get(id)?.doneAt ?? null) !== null;

    // ---------------------------------------------------------------- Zustände

    const recomputeRanks = (): void => {
      const sorted = [...players.values()].sort((a, b) => b.score - a.score);
      sorted.forEach((s, i) => {
        const prev = sorted[i - 1];
        s.rank = prev && prev.score === s.score ? prev.rank : i + 1;
      });
    };

    const playerInfos = (): RfPlayerInfo[] =>
      ctx.players
        .map((p) => {
          const s = state(p.id);
          return { id: p.id, name: p.name, avatar: p.avatar, color: p.color, score: s.score, rank: s.rank, left: s.left };
        })
        .sort((a, b) => a.rank - b.rank || state(a.id).order - state(b.id).order);

    /** Auszeichnungen; bei Gleichstand teilen sich alle den Titel, ohne Leistung wird keiner vergeben. */
    const awards = (): RfAward[] => {
      const best = (id: AwardId, min: number, value: (s: PlayerState) => number): RfAward[] => {
        const max = Math.max(...[...players.values()].map(value));
        if (max < min) return [];
        return [{ id, value: max, playerIds: ctx.players.filter((p) => value(state(p.id)) === max).map((p) => p.id) }];
      };
      return [...best("falle", 1, (s) => s.traps), ...best("tempo", 5, (s) => s.speedPoints), ...best("serie", 2, (s) => s.bestStreak)];
    };

    const tvState = (): RfTvState => {
      const base = { index: Math.max(0, index), total, players: playerInfos() };
      switch (phase) {
        case "intro":
          return { ...base, phase, endsAt, durationMs: TIMING.introMs, penalty: settings.penalty };
        case "ready":
          return { ...base, phase, kind: task!.kind };
        case "watch":
          return { ...base, phase, kind: task!.kind, items: [...task!.items!], endsAt, durationMs };
        case "play":
        case "reveal": {
          const t = task!;
          const stage = t.stage.type === "light" ? { ...t.stage, light } : t.stage;
          const common = { ...base, kind: t.kind, instruction: t.instruction, stage, pad: t.pad, endsAt };
          if (phase === "play") {
            const quiet = QUIET_KINDS.has(t.kind);
            return { ...common, phase, durationMs, quiet, done: quiet ? [] : activeIds().filter(isDone) };
          }
          return { ...common, phase, items: t.items, solution: t.solution, answer: t.answer, why: t.why, results };
        }
        case "standings":
          return { ...base, phase, endsAt };
        case "final":
        case "done":
          return { ...base, phase: "final", endsAt, durationMs: TIMING.finalMs, awards: awards() };
      }
    };

    const viewFor = (id: PlayerId): RfPlayerView => {
      const s = state(id);
      const base = { index: Math.max(0, index), total, score: s.score, rank: s.rank, playerCount: ctx.players.length };
      switch (phase) {
        case "intro":
        case "ready":
        case "watch":
        case "standings":
          return { ...base, phase };
        case "play": {
          const t = task!;
          const a = attempts.get(id) ?? newAttempt();
          return {
            ...base,
            phase,
            kind: t.kind,
            instruction: t.instruction,
            lookAtTv: t.stage.type !== "none",
            pad: t.pad,
            endsAt,
            durationMs,
            done: a.doneAt !== null,
            picked: a.picked,
            progress: [...a.progress],
            questionId: t.questionId,
          };
        }
        case "reveal": {
          const r = results.find((x) => x.playerId === id);
          const { answer, why } = task!;
          return { ...base, phase, outcome: r?.outcome ?? "miss", points: r?.points ?? 0, did: r?.did ?? text.nothing, answer, why };
        }
        case "final":
        case "done":
          return {
            ...base,
            phase: "final",
            traps: s.traps,
            right: s.right,
            awards: awards().filter((a) => a.playerIds.includes(id)).map((a) => a.id),
          };
      }
    };

    const publish = (): void => {
      ctx.broadcastTv(tvState());
      ctx.sendToAllPlayers((p) => viewFor(p.id));
    };

    const schedule = (ms: number, next: () => void, skippable: boolean): void => {
      if (timer !== null) ctx.timers.clear(timer);
      const cd = ctx.timers.countdown(
        ms,
        () => {
          timer = null;
          next();
        },
        { skippable },
      );
      timer = cd.id;
      endsAt = cd.endsAt;
    };
    const clearLights = (): void => {
      for (const id of lightTimers) ctx.timers.clear(id);
      lightTimers = [];
    };

    // ---------------------------------------------------------------- Phasen

    const nextTask = (): void => {
      if (index + 1 >= total) return showFinal();
      index++;
      const kind = plan[index]!;
      if (kind === "fangfrage") {
        const q = nextQuestion(penalty);
        questionIds.push(q.id);
        task = questionTask(q, ctx.rng);
      } else task = createTask(kind, ctx.rng);
      attempts = new Map();
      results = [];
      light = "rot";
      greenAt = null;
      phase = "ready";
      schedule(TIMING.readyMs, task.items ? startWatch : startPlay, false);
      publish();
    };

    const startWatch = (): void => {
      phase = "watch";
      durationMs = taskDuration(WATCH_MS, 0, total, settings.tempo);
      schedule(durationMs, startPlay, false);
      publish();
    };

    const startPlay = (): void => {
      const t = task!;
      phase = "play";
      startedAt = ctx.now();
      durationMs = taskDuration(t.baseMs, index, total, settings.tempo);
      schedule(durationMs + TIMING.graceMs, resolve, false);
      endsAt = startedAt + durationMs;
      if (t.rule.type === "light") planLights(t.rule.steps, t.rule.greenShare);
      publish();
    };

    /** Lichtwechsel gleichmäßig bis Grün. Der Zeitpunkt bleibt am Server, gesendet wird nur das aktuelle Licht. */
    const planLights = (steps: readonly LightId[], greenShare: number): void => {
      const untilGreen = Math.round(Math.max(1_400, durationMs - GREEN_MIN_MS) * greenShare);
      // Kein Wechsel schneller als 0,7 s (kein Flackern).
      const shown = steps.slice(0, Math.max(1, Math.floor(untilGreen / 700)));
      const change = (to: LightId, at: number): void => {
        lightTimers.push(
          ctx.timers.setTimeout(() => {
            light = to;
            if (to === "gruen") greenAt = ctx.now();
            ctx.broadcastTv(tvState());
          }, at),
        );
      };
      shown.forEach((l, i) => {
        if (i > 0) change(l, Math.round((untilGreen * i) / shown.length));
      });
      change("gruen", untilGreen);
    };

    type Verdict = { outcome: Outcome; bonus: number; did: string };
    /** Bewertet, was ein Spieler getan hat. */
    const judge = (t: Task, id: PlayerId): Verdict => {
      const a = attempts.get(id) ?? newAttempt();
      const speed = a.doneAt === null ? 0 : speedBonus(a.doneAt - startedAt, durationMs);
      const verdict = (ok: boolean, did: string, bonus = speed): Verdict => (ok ? { outcome: "ok", bonus, did } : { outcome: "trap", bonus: 0, did });
      const miss = (did: string = text.nothing): Verdict => ({ outcome: "miss", bonus: 0, did });
      switch (t.rule.type) {
        case "oneOf":
          return a.picked === null ? miss() : verdict(t.rule.ids.includes(a.picked), tileLabel(t.pad.tiles[a.picked]));
        case "order":
          if (a.failed) return verdict(false, text.reihe.whyWrong);
          if (a.doneAt !== null) return verdict(true, text.reihe.finished);
          return miss(a.progress.length > 0 ? text.reihe.unfinished : text.nothing);
        case "count":
          // Ohne „Fertig“ zählt der Stand bei Zeitende, dann ohne Tempobonus.
          return a.taps === 0 ? miss() : verdict(a.taps === t.rule.n, text.tippen.answer(a.taps));
        case "press":
          return a.doneAt === null ? miss(text.bedingung.waited) : verdict(true, text.bedingung.pressed);
        case "nothing":
          if (a.doneAt !== null) return verdict(false, text.bedingung.pressed);
          // Wer gar nicht verbunden war, hat nicht „bewusst nichts getan“.
          return ctx.isConnected(id) ? verdict(true, text.bedingung.waited, POINTS.patience) : miss(text.bedingung.waited);
        case "light": {
          if (a.doneAt === null) return miss();
          if (greenAt === null || a.doneAt < greenAt) return verdict(false, text.licht.early);
          const reaction = a.doneAt - greenAt;
          return verdict(true, text.licht.ok(reaction), speedBonus(reaction, GREEN_WINDOW_MS));
        }
      }
    };

    const resolve = (): void => {
      if (phase !== "play") return;
      clearLights();
      const t = task!;
      results = activeIds().map((playerId) => {
        const s = state(playerId);
        const { outcome, bonus, did } = judge(t, playerId);
        const before = s.score;
        if (outcome === "ok") {
          s.score += POINTS.right + bonus;
          s.right++;
          if (t.rule.type !== "nothing") s.speedPoints += bonus;
          s.streak++;
          s.bestStreak = Math.max(s.bestStreak, s.streak);
        } else {
          s.streak = 0;
          if (outcome === "trap") {
            s.traps++;
            if (settings.penalty) s.score = Math.max(0, s.score + POINTS.trap);
          } else s.misses++;
        }
        return { playerId, outcome, points: s.score - before, did };
      });
      recomputeRanks();
      phase = "reveal";
      const standings = index + 1 < total && (index + 1) % STANDINGS_EVERY === 0;
      schedule(TIMING.revealMs, standings ? showStandings : nextTask, true);
      publish();
    };

    const showStandings = (): void => {
      phase = "standings";
      schedule(TIMING.standingsMs, nextTask, true);
      publish();
    };

    const showFinal = (): void => {
      phase = "final";
      schedule(TIMING.finalMs, finish, true);
      publish();
    };

    const finish = (): void => {
      if (phase === "done") return;
      phase = "done";
      clearLights();
      const infos = playerInfos();
      const data: RfResultData = {
        questionIds,
        total: index + 1,
        awards: awards(),
        players: infos.map(({ id, name, score, rank, left }) => {
          const { right, traps, misses } = state(id);
          return { id, name, score, rank, left, right, traps, misses };
        }),
      };
      ctx.end({ ranking: infos.map((p) => ({ playerId: p.id, score: p.score, rank: p.rank })), data });
    };

    /** Vorzeitig auflösen, wenn alle Verbundenen abgegeben haben (mindestens einer). */
    const checkAllDone = (): void => {
      if (phase !== "play" || QUIET_KINDS.has(task!.kind)) return;
      const connected = activeIds().filter((id) => ctx.isConnected(id));
      if (connected.length > 0 && connected.every(isDone)) resolve();
    };

    /** Eingabe in der laufenden Aufgabe verarbeiten. Liefert true, wenn der Spieler damit abgegeben hat. */
    const applyInput = (t: Task, a: Attempt, input: Exclude<RfInput, { type: "seen" }>): boolean => {
      if (t.pad.mode === "count") {
        if (input.type === "tap") a.taps = Math.min(99, a.taps + 1);
        else if (input.type === "reset") a.taps = 0;
        return input.type === "done" && a.taps > 0;
      }
      if (input.type !== "tap" || !t.pad.tiles.some((x) => x.id === input.id)) return false;
      if (t.rule.type !== "order") {
        a.picked = input.id;
        return true;
      }
      if (a.progress.includes(input.id)) return false; // Doppeltipp auf denselben Knopf ist kein Fehler.
      a.failed = t.rule.ids[a.progress.length] !== input.id;
      a.progress.push(input.id);
      return a.failed || a.progress.length === t.rule.ids.length;
    };

    // Intro nicht überspringbar: In dieser Zeit melden die Handys ihre gesehenen Fangfragen (Wiederholungsschutz).
    schedule(TIMING.introMs, nextTask, false);
    publish();

    return {
      onPlayerInput(playerId, input) {
        if (input.type === "seen") {
          seenBy.set(playerId, new Set(unpackSeen(input.ids)));
          return;
        }
        if (phase !== "play" || input.n !== index || !isIn(playerId) || isDone(playerId)) return;
        const t = task!;
        const now = ctx.now();
        // Bei Nichtstun-Aufgaben im Zweifel für den Spieler: Nach dem angezeigten Ende zählt kein Druck mehr.
        if (t.rule.type === "nothing" && now >= endsAt) return;
        const a = attempt(playerId);
        const finished = applyInput(t, a, input);
        if (finished) a.doneAt = now;
        ctx.sendToPlayer(playerId, viewFor(playerId));
        if (!finished || QUIET_KINDS.has(t.kind)) return;
        ctx.broadcastTv(tvState());
        checkAllDone();
      },

      onPlayerLeave(playerId) {
        const s = players.get(playerId);
        if (!s || s.left) return;
        s.left = true;
        attempts.delete(playerId);
        if (activeIds().length === 0) {
          finish();
          return;
        }
        ctx.broadcastTv(tvState());
        checkAllDone();
      },

      onPlayerConnectionChange(playerId, connected) {
        if (!connected) checkAllDone();
        else if (isIn(playerId)) ctx.sendToPlayer(playerId, viewFor(playerId));
      },
    };
  },
});
