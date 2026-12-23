// Serverlogik „Zweifelmünze“ (server-authoritative), 2–8 Spieler.
// Ablauf: intro → (answer → [pick] → draw → doubt → flip → result)* → final → ctx.end()
// answer: Alle tippen eine Antwort oder passen. Endet vorzeitig, wenn alle Verbundenen fertig sind.
// pick:   Nur im Modus „pick“: Reihum wählt eine Person, wessen Antwort verdeckt bleibt (oder „Zufall“).
// draw:   Der TV zeigt, wen es trifft. In Frage kommen alle, die geantwortet oder gepasst haben: Wer passt, muss bluffen.
// doubt:  Alle anderen Antworten liegen offen. Die verdeckte Person behauptet etwas, die anderen setzen eine Münze
//         oder glauben ihr. Wer nicht entscheidet, glaubt.
// flip:   Verdeckte Antwort umgedreht, Wertung noch offen. result: Lösung und Münzen.
// Hat niemand reagiert oder verlässt die verdeckte Person das Spiel, folgt direkt das Ergebnis ohne Zweifeln.
import { defineGame, type GameContext, type TimerId } from "@couchplay/game-sdk";
import type { PlayerId, SettingsValues } from "@couchplay/protocol";
import manifest from "../../manifest.json" with { type: "json" };
import { COINS, HIDDEN_MODES, type Claim, type HiddenMode } from "../constants.js";
import { QUESTIONS_BY_CATEGORY, type Question } from "../data/index.js";
import { cleanAnswer, isCheckable } from "../normalize.js";
import { unpackSeen } from "../seen.js";
import {
  CATEGORY_IDS,
  TIMING,
  type CategoryId,
  type ZmAnswer,
  type ZmAward,
  type ZmAwardKind,
  type ZmInput,
  type ZmOutcome,
  type ZmPlayerInfo,
  type ZmPlayerView,
  type ZmResultData,
  type ZmSettings,
  type ZmTvState,
} from "../shared.js";
import { isCorrect } from "./check.js";
import { ZmInputSchema } from "./input.js";

type Ctx = GameContext<ZmSettings, ZmTvState, ZmPlayerView>;
type Phase = "intro" | "answer" | "pick" | "draw" | "doubt" | "flip" | "result" | "final" | "done";

export function parseZmSettings(values: SettingsValues): ZmSettings {
  const known = new Set<string>(CATEGORY_IDS);
  const raw = Array.isArray(values.categories) ? values.categories : [];
  const categories = raw.filter((c): c is CategoryId => known.has(c));
  const num = (v: unknown, fallback: number, min: number, max: number): number =>
    typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback;
  return {
    hidden: HIDDEN_MODES.find((m) => m === values.hidden) ?? ("random" satisfies HiddenMode),
    categories: categories.length > 0 ? [...new Set(categories)] : [...CATEGORY_IDS],
    rounds: num(values.rounds, 8, 3, 15),
    startCoins: num(values.startCoins, 3, 1, 10),
    answerSeconds: num(values.answerSeconds, 40, 20, 90),
    doubtSeconds: num(values.doubtSeconds, 30, 10, 60),
  };
}

interface PlayerState {
  coins: number;
  rank: number;
  left: boolean;
  order: number;
  /** So oft war die eigene Antwort verdeckt bzw. durfte man auswählen. */
  hiddenCount: number;
  chooserCount: number;
  /** Statistik für die Auszeichnungen. */
  bluffer: number;
  detective: number;
  brain: number;
}

/** Fragen je Kategorie, Kategorien reihum; innerhalb der Kategorie die mit der kleinsten Strafe. */
function createDeck(categories: readonly CategoryId[], ctx: Ctx) {
  const queues = ctx.rng.shuffle([...categories]).map((c) => ctx.rng.shuffle([...QUESTIONS_BY_CATEGORY[c]]));
  let turn = 0;
  return (penalty: (id: string) => number): Question | null => {
    for (let tries = 0; tries < queues.length; tries++) {
      const queue = queues[turn++ % queues.length]!;
      if (queue.length === 0) continue;
      let best = 0;
      for (let i = 1; i < queue.length; i++) if (penalty(queue[i]!.id) < penalty(queue[best]!.id)) best = i;
      return queue.splice(best, 1)[0]!;
    }
    return null;
  };
}

export default defineGame<ZmSettings, ZmInput, ZmTvState, ZmPlayerView>({
  manifest,
  inputSchema: ZmInputSchema,
  parseSettings: parseZmSettings,
  createGame(ctx) {
    const { settings } = ctx;
    const answerMs = settings.answerSeconds * 1000;
    const doubtMs = settings.doubtSeconds * 1000;
    const nextQuestion = createDeck(settings.categories, ctx);
    const total = settings.rounds;
    const previousIds = new Set(
      ((ctx.previous?.data as Partial<ZmResultData> | undefined)?.questionIds ?? []).filter((x) => typeof x === "string"),
    );

    const players = new Map<PlayerId, PlayerState>(
      ctx.players.map((p, order) => [
        p.id,
        { coins: settings.startCoins, rank: 1, left: false, order, hiddenCount: 0, chooserCount: 0, bluffer: 0, detective: 0, brain: 0 },
      ]),
    );
    const state = (id: PlayerId): PlayerState => players.get(id)!;
    const infoOf = (id: PlayerId) => ctx.players.find((p) => p.id === id)!;

    const seenBy = new Map<PlayerId, Set<string>>();
    const penalty = (id: string): number => {
      let n = previousIds.has(id) ? 1 : 0;
      for (const [pid, seen] of seenBy) if (!state(pid).left && seen.has(id)) n += 2;
      return n;
    };

    let phase: Phase = "intro";
    let round = -1;
    let endsAt = 0;
    let startedAt = 0;
    let timer: TimerId | null = null;
    let question: Question | null = null;
    /** Antworten dieser Runde (null = gepasst). */
    let answers = new Map<PlayerId, string | null>();
    let refilled = new Set<PlayerId>();
    let chooser: PlayerId | null = null;
    let candidates: PlayerId[] = [];
    let target: PlayerId | null = null;
    /** Auslosung per Zufall (mit Lichtkegel) statt Auswahl/Reihenfolge. */
    let spin = false;
    let claim: Claim | null = null;
    let decisions = new Map<PlayerId, boolean>();
    let outcomes: ZmOutcome[] = [];
    let awards: ZmAward[] = [];
    const askedIds: string[] = [];

    const recomputeRanks = (): void => {
      const sorted = [...players.values()].sort((a, b) => b.coins - a.coins);
      sorted.forEach((s, i) => {
        const prev = sorted[i - 1];
        s.rank = prev && prev.coins === s.coins ? prev.rank : i + 1;
      });
    };

    const playerInfos = (): ZmPlayerInfo[] =>
      ctx.players
        .map((p) => {
          const s = state(p.id);
          return { id: p.id, name: p.name, avatar: p.avatar, color: p.color, coins: s.coins, rank: s.rank, left: s.left };
        })
        .sort((a, b) => a.rank - b.rank || state(a.id).order - state(b.id).order);

    const answerOf = (id: PlayerId): ZmAnswer => {
      const a = answers.get(id);
      return a === undefined ? { kind: "none" } : a === null ? { kind: "pass" } : { kind: "text", text: a };
    };
    /** Antworten in fester Sitzreihenfolge, ohne Gegangene und ohne `except`. */
    const openAnswers = (except: PlayerId | null) =>
      ctx.players.filter((p) => p.id !== except && !state(p.id).left).map((p) => ({ playerId: p.id, answer: answerOf(p.id) }));

    const tvState = (): ZmTvState => {
      const base = { round: Math.max(0, round), total, players: playerInfos() };
      if (phase === "intro") return { ...base, phase, endsAt, durationMs: TIMING.introMs, hidden: settings.hidden, startCoins: settings.startCoins };
      if (phase === "final" || phase === "done") return { ...base, phase: "final", endsAt, durationMs: TIMING.finalMs, awards };
      const q = { ...base, category: question!.category, text: question!.text };
      switch (phase) {
        case "answer":
          return { ...q, phase, endsAt, durationMs: answerMs, done: [...answers.keys()] };
        case "pick":
          return { ...q, phase, endsAt, durationMs: TIMING.pickMs, chooserId: chooser!, candidates };
        case "draw":
          return { ...q, phase, startedAt, spin, candidates, targetId: target! };
        case "doubt":
          return { ...q, phase, targetId: target!, claim, answers: openAnswers(target), endsAt, durationMs: doubtMs, decided: [...decisions.keys()] };
        case "flip":
          return {
            ...q,
            phase,
            targetId: target!,
            claim,
            answers: openAnswers(target),
            hidden: answerOf(target!),
            doubters: [...decisions].filter(([, d]) => d).map(([id]) => id),
          };
        case "result":
          return { ...q, phase, solution: question!.answers[0]!, targetId: target, answers: openAnswers(null), outcomes };
      }
    };

    const viewFor = (id: PlayerId): ZmPlayerView => {
      const s = state(id);
      const base = { round: Math.max(0, round), total, coins: s.coins, rank: s.rank, playerCount: ctx.players.length };
      switch (phase) {
        case "intro":
        case "draw":
        case "flip":
          return { ...base, phase };
        case "answer":
          return {
            ...base,
            phase,
            questionId: question!.id,
            text: question!.text,
            endsAt,
            durationMs: answerMs,
            answer: answerOf(id),
            refill: refilled.has(id),
          };
        case "pick":
          return {
            ...base,
            phase,
            endsAt,
            durationMs: TIMING.pickMs,
            chooserName: infoOf(chooser!).name,
            options:
              id === chooser
                ? candidates.map((c) => {
                    const { name, avatar, color } = infoOf(c);
                    return { id: c, name, avatar, color };
                  })
                : null,
          };
        case "doubt":
          return {
            ...base,
            phase,
            text: question!.text,
            endsAt,
            durationMs: doubtMs,
            answer: answerOf(id),
            role:
              id === target
                ? { kind: "target", claim }
                : { kind: "doubter", targetName: infoOf(target!).name, claim, doubt: decisions.get(id) ?? null },
          };
        case "result": {
          const own = outcomes.find((o) => o.playerId === id);
          const count = (d: ZmOutcome["decision"]): number => outcomes.filter((o) => o.decision === d).length;
          return {
            ...base,
            phase,
            result: {
              solution: question!.answers[0]!,
              answer: answerOf(id),
              correct: own?.correct ?? false,
              delta: own?.delta ?? 0,
              targetName: target === null || target === id ? null : infoOf(target).name,
              targetCorrect: outcomes.find((o) => o.playerId === target)?.correct ?? false,
              decision: own?.decision ?? null,
              self: target === id ? { doubters: count("doubt"), believers: count("believe") } : null,
            },
          };
        }
        case "final":
        case "done":
          return { ...base, phase: "final", awards: awards.filter((a) => a.playerIds.includes(id)).map((a) => a.kind) };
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

    const startRound = (): void => {
      const q = round + 1 < total && ctx.activePlayerIds().length > 0 ? nextQuestion(penalty) : null;
      if (!q) return showFinal();
      question = q;
      askedIds.push(q.id);
      round++;
      answers = new Map();
      decisions = new Map();
      outcomes = [];
      candidates = [];
      chooser = null;
      target = null;
      claim = null;
      // Wer pleite ist, bekommt eine Münze – so kann in jeder Runde jeder zweifeln.
      refilled = new Set(ctx.activePlayerIds().filter((id) => state(id).coins === 0));
      for (const id of refilled) state(id).coins = 1;
      recomputeRanks();
      phase = "answer";
      schedule(answerMs, afterAnswers, false);
      publish();
    };

    const afterAnswers = (): void => {
      if (phase !== "answer") return;
      candidates = ctx.activePlayerIds().filter((id) => answers.has(id));
      if (candidates.length === 0) return showResult();
      if (settings.hidden === "pick") {
        const connected = ctx.activePlayerIds().filter((id) => ctx.isConnected(id));
        const next = leastOften(connected, "chooserCount");
        const others = candidates.filter((id) => id !== next);
        // Zu zweit (oder mit nur einer Antwort) gibt es nichts zu wählen: dann gleichmäßig abwechseln.
        if (next !== null && others.length >= 2) {
          chooser = next;
          state(next).chooserCount++;
          candidates = others;
          phase = "pick";
          schedule(TIMING.pickMs, () => draw(null), false);
          publish();
          return;
        }
        return draw(leastOften(candidates, "hiddenCount"));
      }
      draw(settings.hidden === "turn" ? leastOften(candidates, "hiddenCount") : null);
    };

    /** Wer am seltensten dran war (bei Gleichstand nach Sitzreihenfolge). */
    const leastOften = (ids: readonly PlayerId[], key: "hiddenCount" | "chooserCount"): PlayerId | null =>
      [...ids].sort((a, b) => state(a)[key] - state(b)[key] || state(a).order - state(b).order)[0] ?? null;

    /** Zufall, aber gewichtet: Wer schon öfter verdeckt war, kommt seltener dran (nie ausgeschlossen). */
    const randomTarget = (): PlayerId => {
      const weights = candidates.map((id) => 1 / (1 + state(id).hiddenCount));
      let x = ctx.rng.next() * weights.reduce((a, b) => a + b, 0);
      for (let i = 0; i < candidates.length; i++) if ((x -= weights[i]!) < 0) return candidates[i]!;
      return candidates.at(-1)!;
    };

    const draw = (chosen: PlayerId | null): void => {
      candidates = candidates.filter((id) => !state(id).left);
      if (candidates.length === 0) return showResult();
      spin = chosen === null && candidates.length > 1;
      target = chosen ?? randomTarget();
      state(target).hiddenCount++;
      phase = "draw";
      startedAt = ctx.now();
      schedule(spin ? TIMING.drawMs : TIMING.drawMs - TIMING.drawSpinMs, startDoubt, true);
      publish();
    };

    const startDoubt = (): void => {
      if (phase !== "draw") return;
      phase = "doubt";
      schedule(doubtMs, startFlip, false);
      publish();
    };

    const startFlip = (): void => {
      if (phase !== "doubt") return;
      // Wer verbunden war, aber nichts gedrückt hat, glaubt die Antwort.
      for (const id of voters()) if (!decisions.has(id)) decisions.set(id, false);
      phase = "flip";
      schedule(TIMING.flipMs, showResult, false);
      publish();
    };

    const showResult = (): void => {
      if (phase === "result" || phase === "final" || phase === "done") return;
      const deltas = new Map<PlayerId, number>();
      const add = (id: PlayerId, n: number): void => void deltas.set(id, (deltas.get(id) ?? 0) + n);
      const correct = (id: PlayerId): boolean => isCorrect(question!, answers.get(id) ?? "");
      for (const id of ctx.activePlayerIds()) {
        if (!correct(id)) continue;
        add(id, COINS.correct);
        state(id).brain++;
      }
      if (target !== null) {
        const known = correct(target);
        for (const [id, doubt] of decisions) {
          if (doubt && known) {
            add(id, -COINS.stake);
            add(target, COINS.stake);
          } else if (doubt) {
            add(id, COINS.stake);
            state(id).detective++;
          } else if (!known) {
            add(target, COINS.bluff);
            state(target).bluffer++;
          }
        }
      }
      outcomes = ctx.players
        .filter((p) => !state(p.id).left)
        .map(({ id }) => {
          const d = decisions.get(id);
          return { playerId: id, correct: correct(id), decision: d === undefined ? null : d ? "doubt" : "believe", delta: deltas.get(id) ?? 0 };
        });
      for (const [id, n] of deltas) state(id).coins += n;
      recomputeRanks();
      phase = "result";
      schedule(TIMING.resultMs, startRound, true);
      publish();
    };

    const showFinal = (): void => {
      if (phase === "final" || phase === "done") return;
      phase = "final";
      recomputeRanks();
      const award = (kind: ZmAwardKind): ZmAward[] => {
        const active = ctx.players.filter((p) => !state(p.id).left);
        const count = Math.max(0, ...active.map((p) => state(p.id)[kind]));
        return count === 0 ? [] : [{ kind, count, playerIds: active.filter((p) => state(p.id)[kind] === count).map((p) => p.id) }];
      };
      awards = [...award("bluffer"), ...award("detective"), ...award("brain")];
      schedule(TIMING.finalMs, finish, true);
      publish();
    };

    const finish = (): void => {
      if (phase === "done") return;
      phase = "done";
      const infos = playerInfos();
      const data: ZmResultData = {
        questionIds: askedIds,
        awards,
        players: infos.map(({ id, name, coins, rank, left }) => ({ id, name, coins, rank, left })),
      };
      ctx.end({ ranking: infos.map((p) => ({ playerId: p.id, score: p.coins, rank: p.rank })), data });
    };

    /** Verbundene, die über die verdeckte Antwort entscheiden dürfen. */
    const voters = (): PlayerId[] => ctx.activePlayerIds().filter((id) => id !== target && ctx.isConnected(id));

    const checkAllDone = (): void => {
      if (phase === "answer") {
        const connected = ctx.activePlayerIds().filter((id) => ctx.isConnected(id));
        if (connected.length > 0 && connected.every((id) => answers.has(id))) afterAnswers();
      } else if (phase === "doubt") {
        const v = voters();
        if (v.length > 0 && v.every((id) => decisions.has(id))) startFlip();
      } else if (phase === "pick" && !ctx.isConnected(chooser!)) {
        draw(null);
      }
    };

    schedule(TIMING.introMs, startRound, false);
    publish();

    const update = (playerId: PlayerId): void => {
      ctx.broadcastTv(tvState());
      ctx.sendToPlayer(playerId, viewFor(playerId));
    };

    return {
      onPlayerInput(playerId, input) {
        if (input.type === "seen") {
          seenBy.set(playerId, new Set(unpackSeen(input.ids)));
          return;
        }
        if (state(playerId).left) return;
        switch (input.type) {
          case "answer": {
            if (phase !== "answer" || answers.has(playerId)) return;
            const text = input.text === null ? null : cleanAnswer(input.text);
            if (text !== null && !isCheckable(text)) return;
            answers.set(playerId, text);
            update(playerId);
            checkAllDone();
            return;
          }
          case "pick":
            if (phase !== "pick" || playerId !== chooser) return;
            if (input.playerId !== null && !candidates.includes(input.playerId)) return;
            draw(input.playerId);
            return;
          case "claim":
            if (phase !== "doubt" || playerId !== target || claim === input.claim) return;
            claim = input.claim;
            publish();
            return;
          case "decide":
            if (phase !== "doubt" || playerId === target || decisions.has(playerId)) return;
            decisions.set(playerId, input.doubt);
            update(playerId);
            checkAllDone();
            return;
        }
      },

      onPlayerLeave(playerId) {
        const s = players.get(playerId);
        if (!s || s.left) return;
        s.left = true;
        decisions.delete(playerId);
        if (ctx.activePlayerIds().length === 0) return showFinal();
        if (phase === "draw" || phase === "doubt" || phase === "flip") {
          if (playerId === target) {
            // Ohne verdeckte Person gibt es nichts zu bezweifeln: Einsätze zurück, direkt zur Lösung.
            target = null;
            decisions = new Map();
            return showResult();
          }
        } else if (phase === "pick") {
          candidates = candidates.filter((id) => id !== playerId);
          if (playerId === chooser || candidates.length === 0) return draw(null);
        }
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
