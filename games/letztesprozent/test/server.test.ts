// Spielablauf, Leben, Joker, Topf und Geheimhaltung (fester Seed, virtuelle Uhr).
import { createTestHarness } from "@couchplay/game-sdk/testing";
import { describe, expect, it } from "vitest";
import { LADDERS, pointsFor } from "../src/constants.js";
import { ALL_QUESTIONS } from "../src/data/index.js";
import game, { parseLpSettings } from "../src/server/index.js";
import { TIMING, type LpPlayerView, type LpResultData, type LpTvState } from "../src/shared.js";

type S<P extends LpTvState["phase"]> = Extract<LpTvState, { phase: P }>;
type V<P extends LpPlayerView["phase"]> = Extract<LpPlayerView, { phase: P }>;
const setup = (players: number, settings: Record<string, unknown> = {}, seed = 1) =>
  createTestHarness<LpTvState, LpPlayerView>(game, { players, settings: { ladder: "short", ...settings } as never, seed });
type H = ReturnType<typeof setup>;

const tv = <P extends LpTvState["phase"]>(h: H, phase: P): S<P> => {
  const s = h.lastTv()!;
  expect(s.phase).toBe(phase);
  return s as S<P>;
};
const view = <P extends LpPlayerView["phase"]>(h: H, id: string, phase: P): V<P> => {
  const v = h.lastView(id)!;
  expect(v.phase).toBe(phase);
  return v as V<P>;
};
const info = (h: H, id: string) => h.lastTv()!.players.find((p) => p.id === id)!;
/** Richtig oder falsch antworten, egal ob Knöpfe oder Textfeld. */
const answer = (h: H, id: string, right: boolean): void => {
  const { prompt } = tv(h, "question");
  const q = ALL_QUESTIONS.find((x) => x.id === prompt.id)!;
  if (prompt.options) h.input(id, { type: "choice", index: prompt.options.findIndex((o) => (o === q.answer) === right) });
  else h.input(id, { type: "text", text: right ? q.answer : "Quatsch" });
};
const toQuestion = (h: H): void => {
  if (h.lastTv()!.phase === "intro") h.advance(TIMING.introMs);
  if (h.lastTv()!.phase === "reveal") h.advance(TIMING.revealMs);
  tv(h, "step");
  h.advance(TIMING.stepMs);
  tv(h, "question");
};
/** Nächstes Rätsel stellen und alle antworten lassen. */
const round = (h: H, right: string[]): void => {
  toQuestion(h);
  for (const p of h.players) answer(h, p.id, right.includes(p.id));
  tv(h, "reveal");
};
const isLast = (h: H): boolean => h.lastTv()!.step === h.lastTv()!.ladder.length - 1;

describe("Einstellungen", () => {
  it("Standard und Unsinn", () => {
    expect(parseLpSettings({})).toEqual({ ladder: "normal", lives: 2, seconds: 40 });
    expect(parseLpSettings({ ladder: "toString", lives: 99, seconds: 1 })).toEqual({ ladder: "normal", lives: 3, seconds: 20 });
  });
});

describe("Leiter und Punkte", () => {
  it("geht jede Stufe durch, richtig bringt 100 minus Prozent", () => {
    const h = setup(1);
    let sum = 0;
    for (const level of LADDERS.short) {
      round(h, ["p1"]);
      const s = tv(h, "reveal");
      expect(s.prompt.level).toBe(level);
      expect(s.outcomes[0]).toMatchObject({ correct: true, delta: 100 - level, lostLife: false });
      sum += 100 - level;
    }
    expect(info(h, "p1").score).toBe(sum);
    h.advance(TIMING.revealMs);
    expect(tv(h, "final").champions).toEqual(["p1"]);
    h.advance(TIMING.finalMs);
    const data = h.results!.data as LpResultData;
    expect(new Set(data.questionIds).size).toBe(8);
  });

  it("schwere Rätsel bekommen mehr Zeit", () => {
    const h = setup(1, { seconds: 40 });
    toQuestion(h);
    expect(tv(h, "question").durationMs).toBe(40_000);
    answer(h, "p1", true);
    while (h.lastTv()!.ladder[h.lastTv()!.step]! > 20) round(h, ["p1"]);
    expect(view(h, "p1", "reveal").step).toBe(4);
    toQuestion(h);
    expect(tv(h, "question").durationMs).toBe(60_000);
  });
});

describe("Leben und Topf", () => {
  it("falsch kostet ein Leben und füllt den Topf, danach gibt es halbe Punkte", () => {
    const h = setup(2, { lives: 1 });
    round(h, ["p1"]);
    expect(tv(h, "reveal").outcomes.find((o) => o.playerId === "p2")).toMatchObject({ correct: false, lostLife: true, delta: 0 });
    expect(info(h, "p2").lives).toBe(0);
    expect(h.lastTv()!.pot).toBe(50);
    round(h, ["p2"]);
    expect(info(h, "p2").score).toBe(pointsFor(70, false));
    expect(pointsFor(70, false)).toBe(15);
    round(h, []);
    // p2 ist schon draußen und füllt den Topf nicht weiter.
    expect(h.lastTv()!.pot).toBe(100);
  });

  it("wer das letzte Prozent mit Leben löst, teilt den Topf; Geister nicht", () => {
    const h = setup(4, { lives: 1 });
    round(h, ["p1", "p2"]);
    while (h.lastTv()!.step < 6) round(h, ["p1", "p2"]);
    round(h, ["p1", "p2", "p3"]);
    expect(isLast(h)).toBe(true);
    const s = tv(h, "reveal");
    expect(s.jackpot).toEqual({ playerIds: ["p1", "p2"], share: 50 });
    expect(s.pot).toBe(0);
    expect(s.outcomes.map((o) => o.delta)).toEqual([149, 149, 50, 0]);
    expect(view(h, "p1", "reveal").jackpot).toBe(50);
    expect(view(h, "p3", "reveal").jackpot).toBe(0);
    h.advance(TIMING.revealMs);
    expect(tv(h, "final").awards.find((a) => a.kind === "ghost")!.playerIds).toEqual(["p3"]);
  });

  it("schafft es niemand, bleibt der Topf stehen und niemand verliert beim letzten Rätsel ein Leben", () => {
    const h = setup(2);
    round(h, ["p1"]);
    while (!isLast(h)) round(h, ["p1", "p2"].slice(0, h.lastTv()!.step < 6 ? 2 : 0));
    const s = tv(h, "reveal");
    expect(s.jackpot).toEqual({ playerIds: [], share: 0 });
    expect(s.outcomes.every((o) => !o.lostLife)).toBe(true);
    expect(s.pot).toBe(50);
  });

  it("keine Antwort kostet ein Leben, getrennt sein nicht", () => {
    const h = setup(3);
    toQuestion(h);
    h.setConnected("p3", false);
    answer(h, "p1", true);
    h.advance(40_000);
    const s = tv(h, "reveal");
    expect(s.outcomes.map((o) => [o.answer.kind, o.lostLife])).toEqual([
      ["text", false],
      ["none", true],
      ["absent", false],
    ]);
  });
});

describe("Joker", () => {
  it("erst ab 50 %, nur einmal, kostet kein Leben und bringt keine Punkte", () => {
    const h = setup(2);
    toQuestion(h);
    expect(view(h, "p1", "question").canJoker).toBe(false);
    h.input("p1", { type: "joker" });
    expect(view(h, "p1", "question").answer).toBeNull();
    answer(h, "p1", true);
    answer(h, "p2", true);
    round(h, ["p1", "p2"]);
    h.advance(TIMING.revealMs);
    expect(tv(h, "step").jokerNews).toBe(true);
    h.advance(TIMING.stepMs);
    expect(view(h, "p1", "question").canJoker).toBe(true);
    h.input("p1", { type: "joker" });
    answer(h, "p2", false);
    expect(tv(h, "reveal").outcomes[0]).toMatchObject({ answer: { kind: "joker" }, correct: false, delta: 0, lostLife: false });
    expect(info(h, "p1")).toMatchObject({ lives: 2, joker: false });
    h.advance(TIMING.revealMs);
    expect(tv(h, "step").jokerNews).toBe(false);
    h.advance(TIMING.stepMs);
    expect(view(h, "p1", "question").canJoker).toBe(false);
    expect(view(h, "p2", "question").canJoker).toBe(true);
  });

  it("nicht beim letzten Prozent und nicht ohne Leben", () => {
    const h = setup(2, { lives: 1 });
    round(h, ["p1"]);
    while (h.lastTv()!.step < 6) {
      toQuestion(h);
      expect(view(h, "p2", "question").canJoker).toBe(false);
      answer(h, "p1", true);
      answer(h, "p2", true);
    }
    toQuestion(h);
    expect(view(h, "p1", "question").canJoker).toBe(false);
  });
});

describe("Geheimhaltung und Eingaben", () => {
  it("Lösung und fremde Antworten stehen vor der Auflösung nirgends", () => {
    for (let seed = 1; seed <= 20; seed++) {
      const h = setup(2, {}, seed);
      toQuestion(h);
      h.input("p1", { type: "text", text: "Geheimtipp" });
      answer(h, "p1", false);
      const s = tv(h, "question");
      expect(s.done).toEqual(["p1"]);
      const q = ALL_QUESTIONS.find((x) => x.id === s.prompt.id)!;
      for (const x of [s, view(h, "p2", "question")]) {
        expect(JSON.stringify(x)).not.toContain(q.explanation);
        expect(x).not.toHaveProperty("solution");
        expect(JSON.stringify(x)).not.toContain("Geheimtipp");
      }
    }
  });

  it("Antworten sind endgültig, falsche Eingabeart wird ignoriert", () => {
    const h = setup(2);
    toQuestion(h);
    const { prompt } = tv(h, "question");
    h.input("p1", prompt.options ? { type: "text", text: "x" } : { type: "choice", index: 0 });
    h.input("p1", { type: "choice", index: 9 });
    expect(view(h, "p1", "question").answer).toBeNull();
    answer(h, "p1", false);
    answer(h, "p1", true);
    answer(h, "p2", true);
    expect(tv(h, "reveal").outcomes[0]!.correct).toBe(false);
  });

  it("schon gesehene Rätsel kommen erst wieder, wenn es keine neuen gibt", () => {
    for (let seed = 1; seed <= 15; seed++) {
      const h = setup(1, {}, seed);
      const pool = ALL_QUESTIONS.filter((q) => q.level === 90).map((q) => Number(q.id.slice(3)));
      h.input("p1", { type: "seen", ids: { lp: pool.slice(1) } });
      toQuestion(h);
      expect(tv(h, "question").prompt.id).toBe(`lp-${String(pool[0]).padStart(3, "0")}`);
    }
  });
});

describe("Verlassen", () => {
  it("Gegangene halten das Rätsel nicht auf und verlieren nichts", () => {
    const h = setup(2);
    toQuestion(h);
    answer(h, "p1", true);
    h.leave("p2");
    expect(tv(h, "reveal").outcomes.map((o) => o.playerId)).toEqual(["p1"]);
    h.leave("p1");
    tv(h, "final");
  });
});
