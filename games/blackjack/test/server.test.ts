// Spielregeln, Auszahlung, Geheimhaltung und Ablauf.
import { createTestHarness, type GameHarness } from "@couchplay/game-sdk/testing";
import { describe, expect, it } from "vitest";
import { buildShoe, handValue, isNatural, type Card } from "../src/cards.js";
import game, { judge, payout } from "../src/server/index.js";
import { REFILL, TIMING, type BjAction, type BjPlayerView, type BjTvState } from "../src/shared.js";

type H = GameHarness<BjTvState, BjPlayerView>;
type V<P extends BjPlayerView["phase"]> = Extract<BjPlayerView, { phase: P }>;
const start = (players = 2, seed = 42, settings = {}): H => createTestHarness<BjTvState, BjPlayerView>(game, { players, seed, settings });
const phase = (h: H) => h.lastTv()!.phase;
const view = <P extends BjPlayerView["phase"]>(h: H, id: string, p: P): V<P> => {
  const v = h.lastView(id)!;
  expect(v.phase).toBe(p);
  return v as V<P>;
};
const bet = (h: H, id: string, amount: number) => h.input(id, { type: "bet", amount });
function act(h: H, id: string, action: BjAction) {
  const v = view(h, id, "play");
  return h.input(id, { type: "act", action, hand: v.active, cards: v.hands[v.active]!.cards.length });
}
/** Bis zur nächsten Setzphase, alle halten. */
function toBet(h: H): void {
  for (let i = 0; i < 200 && !["bet", "final"].includes(phase(h)); i++) h.advance(1_000);
}
/** Austeilen abwarten. */
const dealt = (h: H): void => {
  for (let i = 0; i < 100 && phase(h) === "deal"; i++) h.advance(100);
};
/** Sucht einen Seed, bei dem die erste Runde für p1 zu `want` passt (Phase „play“). */
function find(want: (v: V<"play">) => boolean, players = 1, amount = 100): H {
  for (let seed = 1; seed < 3000; seed++) {
    const h = start(players, seed);
    h.advance(TIMING.introMs);
    for (const p of h.players) bet(h, p.id, amount);
    dealt(h);
    const v = h.lastView("p1")!;
    if (v.phase === "play" && v.active === 0 && want(v)) return h;
  }
  throw new Error("kein passender Seed");
}

describe("Zählweise", () => {
  it.each<[Card[], number, boolean]>([
    [["AS", "KH"], 21, true],
    [["AS", "AH"], 12, true],
    [["AS", "AH", "9C"], 21, true],
    [["AS", "5H", "10C"], 16, false],
    [["10S", "JH", "2C"], 22, false],
    [["AS", "AH", "AD", "KC", "8C"], 21, false],
  ])("%j = %i", (cards, total, soft) => expect(handValue(cards)).toEqual({ total, soft }));

  it("Kartenschlitten ist vollständig", () => {
    expect(buildShoe(6)).toHaveLength(312);
    expect(new Set(buildShoe(6)).size).toBe(52);
  });
});

describe("Wertung", () => {
  const hand = (...cards: Card[]) => ({ cards, blackjack: isNatural(cards) });
  it("vergleicht mit dem Dealer", () => {
    expect(judge(hand("10S", "9S"), ["10H", "8H"])).toBe("win");
    expect(judge(hand("10S", "8S"), ["10H", "8H"])).toBe("push");
    expect(judge(hand("10S", "7S"), ["10H", "8H"])).toBe("lose");
    expect(judge(hand("10S", "2S"), ["10H", "6H", "KD"])).toBe("win");
  });
  it("Überkauft verliert auch, wenn der Dealer überkauft", () => expect(judge(hand("10S", "6S", "9S"), ["10H", "6H", "KD"])).toBe("bust"));
  it("Blackjack schlägt 21, Dealer-Blackjack schlägt 21", () => {
    expect(judge(hand("AS", "KS"), ["10H", "6H", "5D"])).toBe("blackjack");
    expect(judge(hand("AS", "KS"), ["AH", "KH"])).toBe("push");
    expect(judge(hand("7S", "7H", "7D"), ["AH", "KH"])).toBe("lose");
    expect(judge({ cards: ["AS", "KS"], blackjack: false }, ["10H", "6H", "5D"])).toBe("push");
  });
  it("zahlt 3:2, 1:1, zurück, nichts", () => {
    expect([payout({ bet: 10, outcome: "blackjack" }), payout({ bet: 10, outcome: "win" }), payout({ bet: 10, outcome: "push" }), payout({ bet: 10, outcome: "lose" }), payout({ bet: 10, outcome: "bust" })]).toEqual([25, 20, 10, 0, 0]);
  });
});

describe("Ablauf", () => {
  it("setzen: prüft Beträge, endgültig, weiter wenn alle fertig", () => {
    const h = start();
    h.advance(TIMING.introMs);
    expect(phase(h)).toBe("bet");
    expect(bet(h, "p1", 15).ok).toBe(false);
    bet(h, "p1", 1010);
    expect(view(h, "p1", "bet").bet).toBeNull();
    bet(h, "p1", 200);
    bet(h, "p1", 500);
    expect(view(h, "p1", "bet")).toMatchObject({ bet: 200, chips: 800 });
    bet(h, "p2", 0);
    expect(phase(h)).toBe("deal");
    const tv = h.lastTv() as Extract<BjTvState, { phase: "deal" }>;
    expect(tv.seats.map((s) => s.hands.length)).toEqual([1, 0]);
  });

  it("niemand setzt: nächste Runde, am Ende Endstand", () => {
    const h = start(2, 1, { rounds: 3 });
    h.advance(TIMING.introMs + 3 * 30_000);
    expect(phase(h)).toBe("final");
    h.advance(TIMING.finalMs);
    expect(h.results!.ranking).toEqual([
      { playerId: "p1", score: 1000, rank: 1 },
      { playerId: "p2", score: 1000, rank: 1 },
    ]);
  });

  it("verdeckte Karte bleibt geheim, bis der Dealer aufdeckt", () => {
    const h = find(() => true, 2);
    for (const s of h.tvStates) if ("dealer" in s && s.dealer.length > 0) expect(s.dealer[1]).toBeNull();
    for (const id of ["p1", "p2"]) for (const v of h.views.get(id)!) expect(v).not.toHaveProperty("dealer");
    h.advance(30_000);
    expect(phase(h)).toBe("dealer");
    expect((h.lastTv() as { dealer: unknown[] }).dealer[1]).not.toBeNull();
  });

  it("Doppeltipp zieht nur eine Karte", () => {
    const h = find((v) => handValue(v.hands[0]!.cards).total <= 8);
    const input = { type: "act", action: "hit", hand: 0, cards: 2 };
    h.input("p1", input);
    h.input("p1", input);
    expect(view(h, "p1", "play").hands[0]!.cards).toHaveLength(3);
  });

  it("verdoppeln: doppelter Einsatz, genau eine Karte", () => {
    const h = find((v) => handValue(v.hands[0]!.cards).total === 11);
    act(h, "p1", "double");
    const v = view(h, "p1", "play");
    expect(v.hands[0]).toMatchObject({ bet: 200, doubled: true, done: true });
    expect(v.hands[0]!.cards).toHaveLength(3);
    expect(v.chips).toBe(800);
  });

  it("teilen: zwei Hände nacheinander, danach kein weiteres Teilen", () => {
    const h = find((v) => v.actions.includes("split") && handValue(v.hands[0]!.cards).total === 16);
    act(h, "p1", "split");
    const v = view(h, "p1", "play");
    expect(v.hands).toHaveLength(2);
    expect(v.hands.map((x) => x.bet)).toEqual([100, 100]);
    expect(v.chips).toBe(800);
    expect(v.actions).not.toContain("split");
    act(h, "p1", "stand");
    if (h.lastView("p1")!.phase === "play") expect(view(h, "p1", "play").active).not.toBe(0);
  });

  it("geteilte Asse: je eine Karte, 21 ist kein Blackjack", () => {
    const h = find((v) => v.hands[0]!.cards.every((c) => c.startsWith("A")));
    act(h, "p1", "split");
    const v = view(h, "p1", "play");
    expect(v.active).toBe(-1);
    expect(v.hands.every((x) => x.cards.length === 2 && !x.blackjack)).toBe(true);
  });

  it("ohne genug Chips kein Verdoppeln oder Teilen", () => {
    const h = find((v) => v.hands[0]!.cards.length === 2, 1, 1000);
    expect(view(h, "p1", "play").actions).toEqual(["hit", "stand"]);
  });

  it("späte Entscheidung verlängert die Zeit", () => {
    const h = find((v) => handValue(v.hands[0]!.cards).total <= 8);
    h.advance(28_000);
    act(h, "p1", "hit");
    h.advance(9_000);
    expect(phase(h)).toBe("play");
    h.advance(1_500);
    expect(phase(h)).toBe("dealer");
  });

  it("wer pleite ist, bekommt Chips vom Haus", () => {
    for (let seed = 1; seed < 50; seed++) {
      const h = start(1, seed);
      h.advance(TIMING.introMs);
      bet(h, "p1", 1000);
      toBet(h);
      const v = view(h, "p1", "bet");
      if (!v.refill) continue;
      expect(v.chips).toBe(REFILL);
      return;
    }
    throw new Error("nie pleite");
  });

  it("verlassen und getrennt blockieren die Runde nicht", () => {
    const h = find((v) => handValue(v.hands[0]!.cards).total < 20, 3);
    h.leave("p2");
    expect((h.lastTv() as Extract<BjTvState, { phase: "play" }>).seats.map((s) => s.id)).toEqual(["p1", "p3"]);
    h.setConnected("p3", false);
    act(h, "p1", "stand");
    h.advance(TIMING.settleMs);
    expect(phase(h)).toBe("dealer");
    h.leave("p1");
    h.leave("p3");
    expect(phase(h)).toBe("final");
    expect(h.crash).toBeNull();
  });
});

describe("Ganze Partien mit zufälligen Entscheidungen", () => {
  it("bleiben regelkonform und rechnen richtig ab", () => {
    for (let seed = 1; seed <= 60; seed++) {
      const h = start(1 + (seed % 8), seed, { rounds: 5 });
      let x = seed;
      const rnd = (n: number): number => (x = (x * 48271) % 2147483647) % n;
      let results = 0;
      let before = new Map<string, number>();
      let counted = -1;
      for (let guard = 0; guard < 5000 && !h.results; guard++) {
        const tv = h.lastTv()!;
        if (tv.phase === "bet") {
          before = new Map(h.players.map((p) => [p.id, h.lastView(p.id)!.chips]));
          for (const p of h.players) bet(h, p.id, Math.min(Math.floor(h.lastView(p.id)!.chips / 10), rnd(30)) * 10);
        } else if (tv.phase === "play") {
          for (const p of h.players) {
            const v = h.lastView(p.id)!;
            if (v.phase === "play" && v.actions.length > 0) act(h, p.id, v.actions[rnd(v.actions.length)]!);
          }
        } else if (tv.phase === "result" && counted !== tv.round) {
          counted = tv.round;
          results++;
          const dealer = tv.dealer as Card[];
          const waiting = tv.seats.some((s) => s.hands.some((y) => !y.blackjack && handValue(y.cards).total <= 21));
          if (waiting) expect(handValue(dealer).total).toBeGreaterThanOrEqual(17);
          expect(handValue(dealer.slice(0, -1)).total).toBeLessThan(17);
          for (const s of tv.seats) expect(s.chips).toBe(before.get(s.id)! + (s.delta ?? 0));
        }
        h.advance(700);
      }
      expect(h.crash).toBeNull();
      expect(results).toBeGreaterThan(0);
      expect(h.results!.ranking).toHaveLength(h.players.length);
    }
  });
});
