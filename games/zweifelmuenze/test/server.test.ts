// Spielablauf, Münzen, Auswahl der verdeckten Person und Geheimhaltung (fester Seed, virtuelle Uhr).
import { createTestHarness } from "@couchplay/game-sdk/testing";
import { describe, expect, it } from "vitest";
import { ALL_QUESTIONS } from "../src/data/index.js";
import game, { parseZmSettings } from "../src/server/index.js";
import { TIMING, type ZmPlayerView, type ZmTvState } from "../src/shared.js";

type S<P extends ZmTvState["phase"]> = Extract<ZmTvState, { phase: P }>;
type V<P extends ZmPlayerView["phase"]> = Extract<ZmPlayerView, { phase: P }>;
const setup = (players: number, settings: Record<string, unknown> = {}, seed = 1) =>
  createTestHarness<ZmTvState, ZmPlayerView>(game, { players, settings: { rounds: 3, ...settings } as never, seed });
type H = ReturnType<typeof setup>;

const tv = <P extends ZmTvState["phase"]>(h: H, phase: P): S<P> => {
  const s = h.lastTv()!;
  expect(s.phase).toBe(phase);
  return s as S<P>;
};
const view = <P extends ZmPlayerView["phase"]>(h: H, id: string, phase: P): V<P> => {
  const v = h.lastView(id)!;
  expect(v.phase).toBe(phase);
  return v as V<P>;
};
const solution = (h: H): string => ALL_QUESTIONS.find((q) => q.text === (h.lastTv() as S<"answer">).text)!.answers[0]!;
const WRONG = "Quatschantwort xyz";
/** Alle antworten; `right` sind die, die es wissen. */
const answerAll = (h: H, right: string[] = []): void => {
  const sol = solution(h);
  for (const p of h.players) h.input(p.id, { type: "answer", text: right.includes(p.id) ? sol : WRONG });
};
/** Bis zum Zweifeln (Modus „turn“: in Runde 1 ist p1 verdeckt). */
const toDoubt = (h: H, right: string[] = []): void => {
  h.advance(TIMING.introMs);
  answerAll(h, right);
  tv(h, "draw");
  h.advance(TIMING.drawMs);
  tv(h, "doubt");
};
const coins = (h: H): Record<string, number> => Object.fromEntries(h.lastTv()!.players.map((p) => [p.id, p.coins]));

describe("Einstellungen", () => {
  it("Standard ist Zufall, Unsinn fällt zurück", () => {
    expect(parseZmSettings({})).toMatchObject({ hidden: "random", rounds: 8, startCoins: 3 });
    expect(parseZmSettings({ hidden: "quatsch" as never, startCoins: 99 }).hidden).toBe("random");
    expect(parseZmSettings({ startCoins: 99 }).startCoins).toBe(10);
  });
});

describe("Münzen", () => {
  it("falsche verdeckte Antwort: Zweifler +1, je Gläubigem 1 für den Bluff, richtig antworten +2", () => {
    const h = setup(4, { hidden: "turn" });
    toDoubt(h, ["p2"]);
    expect(tv(h, "doubt").targetId).toBe("p1");
    h.input("p2", { type: "decide", doubt: true });
    h.input("p3", { type: "decide", doubt: false });
    h.input("p4", { type: "decide", doubt: false });
    expect(tv(h, "flip")).toMatchObject({ hidden: { kind: "text", text: WRONG }, doubters: ["p2"] });
    h.advance(TIMING.flipMs);
    tv(h, "result");
    expect(coins(h)).toEqual({ p1: 5, p2: 6, p3: 3, p4: 3 });
    expect(view(h, "p1", "result").result.self).toEqual({ doubters: 1, believers: 2 });
  });

  it("richtige verdeckte Antwort: Einsätze gehen an die verdeckte Person", () => {
    const h = setup(3, { hidden: "turn" });
    toDoubt(h, ["p1"]);
    h.input("p2", { type: "decide", doubt: true });
    h.input("p3", { type: "decide", doubt: true });
    h.advance(TIMING.flipMs);
    expect(coins(h)).toEqual({ p1: 7, p2: 2, p3: 2 });
    expect(view(h, "p2", "result").result).toMatchObject({ targetCorrect: true, decision: "doubt", delta: -1 });
  });

  it("wer pleite ist, bekommt zur nächsten Runde eine Münze", () => {
    const h = setup(2, { hidden: "turn", startCoins: 1 });
    toDoubt(h, ["p1"]);
    h.input("p2", { type: "decide", doubt: true });
    h.advance(TIMING.flipMs);
    expect(coins(h).p2).toBe(0);
    h.advance(TIMING.resultMs);
    expect(view(h, "p2", "answer")).toMatchObject({ coins: 1, refill: true });
    expect(view(h, "p1", "answer").refill).toBe(false);
  });

  it("wer nichts drückt, glaubt; wer getrennt ist, zählt nicht mit", () => {
    const h = setup(4, { hidden: "turn" });
    toDoubt(h);
    h.setConnected("p4", false);
    h.advance(30_000);
    h.advance(TIMING.flipMs);
    expect(coins(h).p1).toBe(5);
    expect(tv(h, "result").outcomes.find((o) => o.playerId === "p4")!.decision).toBeNull();
  });
});

describe("Wessen Antwort verdeckt bleibt", () => {
  it("Zufall: trifft über viele Spiele alle, auch wer gepasst hat, aber nie jemanden ohne Reaktion", () => {
    const hit = new Set<string>();
    for (let seed = 1; seed <= 60; seed++) {
      const h = setup(4, {}, seed);
      h.advance(TIMING.introMs);
      h.input("p1", { type: "answer", text: "a" });
      h.input("p2", { type: "answer", text: null });
      h.input("p3", { type: "answer", text: "b" });
      h.advance(40_000);
      const s = tv(h, "draw");
      expect(s.spin).toBe(true);
      hit.add(s.targetId);
    }
    expect([...hit].sort()).toEqual(["p1", "p2", "p3"]);
  });

  it("Reihum: jede Runde jemand anderer", () => {
    const h = setup(3, { hidden: "turn" });
    h.advance(TIMING.introMs);
    const order: string[] = [];
    for (let i = 0; i < 3; i++) {
      answerAll(h);
      order.push(tv(h, "draw").targetId);
      h.advance(TIMING.drawMs);
      for (const p of h.players) h.input(p.id, { type: "decide", doubt: false });
      h.advance(TIMING.flipMs);
      h.advance(TIMING.resultMs);
    }
    expect(order).toEqual(["p1", "p2", "p3"]);
    tv(h, "final");
  });

  it("Auswählen: nur die Person am Zug, nicht sich selbst; „Zufall“ und Zeitablauf losen aus", () => {
    const h = setup(4, { hidden: "pick" });
    h.advance(TIMING.introMs);
    answerAll(h);
    expect(tv(h, "pick")).toMatchObject({ chooserId: "p1", candidates: ["p2", "p3", "p4"] });
    expect(view(h, "p2", "pick").options).toBeNull();
    expect(view(h, "p1", "pick").options).toHaveLength(3);
    h.input("p2", { type: "pick", playerId: "p3" });
    h.input("p1", { type: "pick", playerId: "p1" });
    tv(h, "pick");
    h.input("p1", { type: "pick", playerId: "p3" });
    expect(tv(h, "draw")).toMatchObject({ targetId: "p3", spin: false });

    for (const end of [(x: H) => x.input("p1", { type: "pick", playerId: null }), (x: H) => x.advance(TIMING.pickMs), (x: H) => x.setConnected("p1", false), (x: H) => x.leave("p1")]) {
      const g = setup(4, { hidden: "pick" });
      g.advance(TIMING.introMs);
      answerAll(g);
      end(g);
      expect(tv(g, "draw").spin).toBe(true);
      expect(tv(g, "draw").targetId).not.toBe("p1");
    }
  });

  it("Auswählen zu zweit: wechselt sich ohne Auswahl ab", () => {
    const h = setup(2, { hidden: "pick" });
    toDoubt(h);
    expect(tv(h, "doubt").targetId).toBe("p1");
    h.input("p2", { type: "decide", doubt: false });
    h.advance(TIMING.flipMs);
    h.advance(TIMING.resultMs);
    answerAll(h);
    expect(tv(h, "draw").targetId).toBe("p2");
  });
});

describe("Geheimhaltung", () => {
  it("vor dem Aufdecken kennt niemand die verdeckte Antwort, Wertungen oder fremde Entscheidungen", () => {
    const h = setup(3, { hidden: "turn" });
    h.advance(TIMING.introMs);
    const sol = solution(h);
    h.input("p1", { type: "answer", text: "Geheimtext" });
    expect(JSON.stringify([h.lastTv(), h.lastView("p2")])).not.toContain("Geheimtext");
    h.input("p2", { type: "answer", text: null });
    h.input("p3", { type: "answer", text: "Offen" });
    h.advance(TIMING.drawMs);
    h.input("p1", { type: "claim", claim: "sure" });
    h.input("p2", { type: "decide", doubt: true });
    const s = tv(h, "doubt");
    expect(s).toMatchObject({ claim: "sure", decided: ["p2"] });
    expect(s.answers).toEqual([
      { playerId: "p2", answer: { kind: "pass" } },
      { playerId: "p3", answer: { kind: "text", text: "Offen" } },
    ]);
    const publicData = JSON.stringify([s, h.lastView("p2"), h.lastView("p3")]);
    expect(publicData).not.toContain("Geheimtext");
    expect(JSON.stringify([s, h.lastView("p1"), h.lastView("p3")])).not.toContain('"doubt":true');
    expect(JSON.stringify([s, h.lastView("p1"), h.lastView("p2")])).not.toContain(sol);
    expect(view(h, "p1", "doubt").answer).toEqual({ kind: "text", text: "Geheimtext" });
  });

  it("Eingaben sind endgültig und nur in der passenden Phase möglich", () => {
    const h = setup(3, { hidden: "turn" });
    toDoubt(h);
    h.input("p1", { type: "decide", doubt: true });
    h.input("p2", { type: "claim", claim: "sure" });
    h.input("p2", { type: "decide", doubt: false });
    h.input("p2", { type: "decide", doubt: true });
    h.input("p3", { type: "answer", text: "zu spät" });
    expect(tv(h, "doubt")).toMatchObject({ claim: null, decided: ["p2"] });
    expect(view(h, "p2", "doubt").role).toMatchObject({ doubt: false });
  });
});

describe("Randfälle", () => {
  it("niemand antwortet: direkt zur Lösung", () => {
    const h = setup(3);
    h.advance(TIMING.introMs);
    h.advance(40_000);
    expect(tv(h, "result")).toMatchObject({ targetId: null });
    expect(coins(h)).toEqual({ p1: 3, p2: 3, p3: 3 });
  });

  it("verdeckte Person geht: Einsätze zurück; geht sie beim Ergebnis, bleibt alles stehen", () => {
    const h = setup(3, { hidden: "turn" });
    toDoubt(h);
    h.input("p2", { type: "decide", doubt: true });
    h.leave("p1");
    expect(tv(h, "result").targetId).toBeNull();
    expect(coins(h)).toMatchObject({ p2: 3, p3: 3 });

    const g = setup(3, { hidden: "turn" });
    toDoubt(g, ["p1"]);
    g.advance(30_000);
    g.advance(TIMING.flipMs);
    g.leave("p1");
    expect(view(g, "p2", "result").result.targetCorrect).toBe(true);
    expect(g.crash).toBeNull();
  });

  it("ganzes Spiel mit 8 Personen in jedem Modus samt Rangliste und Auszeichnungen", () => {
    for (const hidden of ["random", "pick", "turn"]) {
      const h = setup(8, { hidden, rounds: 15, categories: ["essen"] });
      for (let i = 0; i < 3000 && !h.results; i++) {
        const s = h.lastTv()!;
        if (s.phase === "answer" && s.done.length === 0) answerAll(h, ["p1", "p2"]);
        else if (s.phase === "doubt" && s.decided.length === 0) h.players.forEach((p, k) => h.input(p.id, { type: "decide", doubt: k % 2 === 0 }));
        else if (!h.skip()) h.advance(500);
        for (const p of h.lastTv()!.players) expect(p.coins).toBeGreaterThanOrEqual(0);
      }
      expect(h.crash).toBeNull();
      expect(h.results!.ranking).toHaveLength(8);
      expect(new Set((h.results!.data as { questionIds: string[] }).questionIds).size).toBe(15);
    }
  });

  it("schon gesehene Fragen kommen zuletzt", () => {
    const h = setup(2, { categories: ["sport"] });
    h.input("p1", { type: "seen", ids: { spo: Array.from({ length: 29 }, (_, i) => i + 1) } });
    h.advance(TIMING.introMs);
    expect(view(h, "p1", "answer").questionId).toBe("spo-030");
  });
});
