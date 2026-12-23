// Serverlogik „Das letzte Prozent“ (server-authoritative), 1–8 Spieler.
// Ablauf: intro → (step → question → reveal)* → final → ctx.end()
// Die Rätsel werden immer schwerer, von „schaffen 90 von 100“ bis „schafft einer von 100“.
// Falsch oder keine Antwort: ein Leben weg und Punkte in den Topf. Ohne Leben spielt man für halbe Punkte weiter.
// Joker (einmal, ab JOKER_FROM, nicht beim letzten Prozent): Rätsel auslassen, ohne ein Leben zu verlieren.
// Wer mit Leben das letzte Prozent löst, teilt sich den Topf.
import { defineGame, type TimerId } from "@couchplay/game-sdk";
import type { PlayerId, SettingsValues } from "@couchplay/protocol";
import manifest from "../../manifest.json" with { type: "json" };
import { ANSWER_MAX, EXTRA_TIME_FROM, JOKER_FROM, LADDERS, POT_PER_LIFE, pointsFor, type LadderId, type Level } from "../constants.js";
import { ALL_QUESTIONS, type Question } from "../data/index.js";
import { unpackSeen } from "../seen.js";
import {
  TIMING,
  type LpAnswer,
  type LpAward,
  type LpAwardKind,
  type LpInput,
  type LpOutcome,
  type LpPlayerInfo,
  type LpPlayerView,
  type LpPrompt,
  type LpResultData,
  type LpSettings,
  type LpTvState,
} from "../shared.js";
import { cleanText, isCorrect, isNumeric } from "./check.js";
import { LpInputSchema } from "./input.js";

type Phase = "intro" | "step" | "question" | "reveal" | "final" | "done";

export function parseLpSettings(values: SettingsValues): LpSettings {
  const num = (v: unknown, fallback: number, min: number, max: number): number =>
    typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback;
  return {
    ladder: typeof values.ladder === "string" && Object.hasOwn(LADDERS, values.ladder) ? (values.ladder as LadderId) : "normal",
    lives: num(values.lives, 2, 1, 3),
    seconds: num(values.seconds, 40, 20, 90),
  };
}

interface PlayerState {
  score: number;
  rank: number;
  lives: number;
  joker: boolean;
  left: boolean;
  order: number;
  /** Statistik für die Auszeichnungen. */
  solo: number;
  run: number;
  streak: number;
  ghost: number;
}

export default defineGame<LpSettings, LpInput, LpTvState, LpPlayerView>({
  manifest,
  inputSchema: LpInputSchema,
  parseSettings: parseLpSettings,
  createGame(ctx) {
    const { settings } = ctx;
    const ladder: readonly Level[] = LADDERS[settings.ladder];
    const previousIds = new Set(
      ((ctx.previous?.data as Partial<LpResultData> | undefined)?.questionIds ?? []).filter((x) => typeof x === "string"),
    );
    const players = new Map<PlayerId, PlayerState>(
      ctx.players.map((p, order) => [p.id, { score: 0, rank: 1, lives: settings.lives, joker: true, left: false, order, solo: 0, run: 0, streak: 0, ghost: 0 }]),
    );
    const state = (id: PlayerId): PlayerState => players.get(id)!;

    const seenBy = new Map<PlayerId, Set<string>>();
    const penalty = (id: string): number => {
      let n = previousIds.has(id) ? 1 : 0;
      for (const [pid, seen] of seenBy) if (!state(pid).left && seen.has(id)) n += 2;
      return n;
    };

    let phase: Phase = "intro";
    let step = -1;
    let pot = 0;
    let endsAt = 0;
    let timer: TimerId | null = null;
    let question: Question | null = null;
    let prompt: LpPrompt | null = null;
    let answers = new Map<PlayerId, LpAnswer>();
    let outcomes: LpOutcome[] = [];
    let jackpot: { playerIds: PlayerId[]; share: number } | null = null;
    let champions: PlayerId[] = [];
    let awards: LpAward[] = [];
    const askedIds: string[] = [];

    const level = (): Level => ladder[Math.max(0, step)]!;
    const isLast = (): boolean => step === ladder.length - 1;
    const questionMs = (): number => Math.round(settings.seconds * (level() <= EXTRA_TIME_FROM ? 1.5 : 1)) * 1000;

    const recomputeRanks = (): void => {
      const sorted = [...players.values()].sort((a, b) => b.score - a.score);
      sorted.forEach((s, i) => {
        const prev = sorted[i - 1];
        s.rank = prev && prev.score === s.score ? prev.rank : i + 1;
      });
    };
    const playerInfos = (): LpPlayerInfo[] =>
      ctx.players
        .map((p) => {
          const { score, rank, lives, joker, left } = state(p.id);
          return { id: p.id, name: p.name, avatar: p.avatar, color: p.color, score, rank, lives, joker, left };
        })
        .sort((a, b) => a.rank - b.rank || state(a.id).order - state(b.id).order);

    const tvState = (): LpTvState => {
      const base = { step: Math.max(0, step), ladder, maxLives: settings.lives, pot, players: playerInfos() };
      switch (phase) {
        case "intro":
          return { ...base, phase, endsAt, durationMs: TIMING.introMs };
        case "step":
          return { ...base, phase, level: level(), jokerNews: level() <= JOKER_FROM && (step === 0 || ladder[step - 1]! > JOKER_FROM) };
        case "question":
          return { ...base, phase, prompt: prompt!, endsAt, durationMs: questionMs(), done: [...answers.keys()] };
        case "reveal":
          return { ...base, phase, prompt: prompt!, solution: { answer: question!.answer, explanation: question!.explanation }, outcomes, jackpot };
        case "final":
        case "done":
          return { ...base, phase: "final", endsAt, durationMs: TIMING.finalMs, champions, awards };
      }
    };

    const canJoker = (id: PlayerId): boolean => state(id).joker && state(id).lives > 0 && level() <= JOKER_FROM && !isLast();

    const viewFor = (id: PlayerId): LpPlayerView => {
      const s = state(id);
      const base = {
        step: Math.max(0, step),
        total: ladder.length,
        lives: s.lives,
        maxLives: settings.lives,
        score: s.score,
        rank: s.rank,
        playerCount: ctx.players.length,
      };
      switch (phase) {
        case "intro":
          return { ...base, phase };
        case "step":
          return { ...base, phase, level: level() };
        case "question":
          return { ...base, phase, prompt: prompt!, endsAt, durationMs: questionMs(), answer: answers.get(id) ?? null, canJoker: canJoker(id) };
        case "reveal":
          return {
            ...base,
            phase,
            solution: { answer: question!.answer, explanation: question!.explanation },
            own: outcomes.find((o) => o.playerId === id) ?? null,
            solved: outcomes.filter((o) => o.correct).length,
            of: outcomes.length,
            jackpot: jackpot?.playerIds.includes(id) ? jackpot.share : 0,
          };
        case "final":
        case "done":
          return { ...base, phase: "final", champion: champions.includes(id), awards: awards.filter((a) => a.playerIds.includes(id)).map((a) => a.kind) };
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

    // ---------------------------------------------------------------- Phasen

    /** Rätsel dieser Stufe, das die Runde am wenigsten kennt. */
    const pickQuestion = (): Question => {
      const pool = ctx.rng.shuffle(ALL_QUESTIONS.filter((q) => q.level === level()));
      return pool.reduce((best, q) => (penalty(q.id) < penalty(best.id) ? q : best));
    };

    const makePrompt = (q: Question): LpPrompt => {
      let options: string[] | null = null;
      if (q.wrong) {
        options = [q.answer, ...q.wrong];
        // Zahlen und Uhrzeiten der Größe nach, alles andere gemischt.
        options = options.every((o) => /^\d/.test(o)) ? options.sort((a, b) => a.localeCompare(b, "de", { numeric: true })) : ctx.rng.shuffle(options);
      }
      return { id: q.id, level: q.level, text: q.text, visual: q.visual, options, numeric: options === null && isNumeric(q) };
    };

    const startStep = (): void => {
      if (isLast() || ctx.activePlayerIds().length === 0) return showFinal();
      step++;
      phase = "step";
      schedule(TIMING.stepMs, startQuestion, true);
      publish();
    };

    const startQuestion = (): void => {
      question = pickQuestion();
      askedIds.push(question.id);
      prompt = makePrompt(question);
      answers = new Map();
      outcomes = [];
      phase = "question";
      schedule(questionMs(), showReveal, false);
      publish();
    };

    const showReveal = (): void => {
      if (phase !== "question") return;
      const last = isLast();
      const alive = (id: PlayerId): boolean => state(id).lives > 0;
      const right = new Set(
        ctx.activePlayerIds().filter((id) => {
          const a = answers.get(id);
          return a?.kind === "text" && (question!.wrong ? a.text === question!.answer : isCorrect(question!, a.text));
        }),
      );
      if (last) {
        champions = [...right].filter(alive);
        jackpot = { playerIds: champions, share: champions.length > 0 ? Math.round(pot / champions.length) : 0 };
      }
      outcomes = ctx.players
        .filter((p) => !state(p.id).left)
        .map(({ id }) => {
          const s = state(id);
          const answer: LpAnswer = answers.get(id) ?? { kind: ctx.isConnected(id) ? "none" : "absent" };
          const correct = right.has(id);
          const missed = !correct && (answer.kind === "text" || answer.kind === "none");
          const delta = correct ? pointsFor(level(), alive(id)) + (last && alive(id) ? jackpot!.share : 0) : 0;
          // Beim letzten Prozent gibt es nichts mehr zu verlieren.
          const lostLife = missed && alive(id) && !last;
          if (correct) {
            s.run++;
            s.streak = Math.max(s.streak, s.run);
            if (right.size === 1 && ctx.players.length > 1) s.solo++;
            if (!alive(id)) s.ghost++;
          } else if (missed) {
            s.run = 0;
          }
          s.score += delta;
          return { playerId: id, answer, correct, delta, lostLife };
        });
      for (const o of outcomes) {
        if (!o.lostLife) continue;
        state(o.playerId).lives--;
        pot += POT_PER_LIFE;
      }
      if (champions.length > 0) pot = 0;
      recomputeRanks();
      phase = "reveal";
      schedule(TIMING.revealMs, startStep, true);
      publish();
    };

    const showFinal = (): void => {
      if (phase === "final" || phase === "done") return;
      phase = "final";
      recomputeRanks();
      const active = ctx.players.filter((p) => !state(p.id).left);
      const award = (kind: LpAwardKind, min: number): LpAward[] => {
        const count = Math.max(0, ...active.map((p) => state(p.id)[kind]));
        return count < min ? [] : [{ kind, count, playerIds: active.filter((p) => state(p.id)[kind] === count).map((p) => p.id) }];
      };
      awards = [...award("streak", 2), ...award("solo", 1), ...award("ghost", 1)];
      schedule(TIMING.finalMs, finish, true);
      publish();
    };

    const finish = (): void => {
      if (phase === "done") return;
      phase = "done";
      const infos = playerInfos();
      const data: LpResultData = {
        questionIds: askedIds,
        champions,
        awards,
        players: infos.map(({ id, name, score, rank, lives, left }) => ({ id, name, score, rank, lives, left })),
      };
      ctx.end({ ranking: infos.map((p) => ({ playerId: p.id, score: p.score, rank: p.rank })), data });
    };

    const checkAllDone = (): void => {
      if (phase !== "question") return;
      const connected = ctx.activePlayerIds().filter((id) => ctx.isConnected(id));
      if (connected.length > 0 && connected.every((id) => answers.has(id))) showReveal();
    };

    schedule(TIMING.introMs, startStep, false);
    publish();

    return {
      onPlayerInput(playerId, input) {
        if (input.type === "seen") {
          seenBy.set(playerId, new Set(unpackSeen(input.ids)));
          return;
        }
        if (phase !== "question" || state(playerId).left || answers.has(playerId)) return;
        switch (input.type) {
          case "choice": {
            const text = prompt!.options?.[input.index];
            if (text === undefined) return;
            answers.set(playerId, { kind: "text", text });
            break;
          }
          case "text": {
            const text = cleanText(input.text, ANSWER_MAX);
            if (prompt!.options !== null || text === "") return;
            answers.set(playerId, { kind: "text", text });
            break;
          }
          case "joker":
            if (!canJoker(playerId)) return;
            state(playerId).joker = false;
            answers.set(playerId, { kind: "joker" });
            break;
        }
        ctx.broadcastTv(tvState());
        ctx.sendToPlayer(playerId, viewFor(playerId));
        checkAllDone();
      },

      onPlayerLeave(playerId) {
        const s = players.get(playerId);
        if (!s || s.left) return;
        s.left = true;
        if (ctx.activePlayerIds().length === 0) return showFinal();
        publish();
        checkAllDone();
      },

      onPlayerConnectionChange(playerId, connected) {
        if (connected) ctx.sendToPlayer(playerId, viewFor(playerId));
        else checkAllDone();
      },
    };
  },
});
