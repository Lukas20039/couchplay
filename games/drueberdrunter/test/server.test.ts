// Spielablauf über createTestHarness (fester Seed, virtuelle Uhr).
import { createTestHarness, type GameHarness } from "@couchplay/game-sdk/testing";
import type { SettingsValues } from "@couchplay/protocol";
import { describe, expect, it } from "vitest";
import { ALL_TOPICS } from "../src/data/index.js";
import game, { parseDdSettings } from "../src/server/index.js";
import { REVEAL_MS, TIMING, type DdPlayerView, type DdResultData, type DdTvState, type Direction } from "../src/shared.js";

type H = GameHarness<DdTvState, DdPlayerView>;
type Tv<P extends DdTvState["phase"]> = Extract<DdTvState, { phase: P }>;
type View<P extends DdPlayerView["phase"]> = Extract<DdPlayerView, { phase: P }>;

const setup = (players = 3, settings: SettingsValues = {}, seed = 7, previous: H["results"] = null): H =>
  createTestHarness<DdTvState, DdPlayerView>(game, { players, settings: { rounds: 2, steps: 5, answerSeconds: 10, ...settings }, seed, previous });
const tv = <P extends DdTvState["phase"]>(h: H, phase: P): Tv<P> => {
  const s = h.lastTv()!;
  expect(s.phase).toBe(phase);
  return s as Tv<P>;
};
const view = <P extends DdPlayerView["phase"]>(h: H, id: string, phase: P): View<P> => {
  const v = h.lastView(id)!;
  expect(v.phase).toBe(phase);
  return v as View<P>;
};
const toTip = (h: H): H => {
  h.advance(TIMING.introMs);
  h.advance(TIMING.topicMs);
  tv(h, "tip");
  return h;
};
const right = (h: H): Direction => {
  const s = tv(h, "tip");
  const items = ALL_TOPICS.find((x) => x.title === s.topic.title)!.items;
  return items.find((i) => i.label === s.next.label)!.value > s.known.value ? "up" : "down";
};
const wrong = (h: H): Direction => (right(h) === "up" ? "down" : "up");
const tip = (h: H, id: string, dir: Direction, double = false) => h.input(id, { type: "tip", dir, double });

describe("Ablauf", () => {
  it("Intro → Thema → Vergleiche → Zwischenstand → … → Finale → Ergebnis; die Kette rückt nach", () => {
    const h = setup(2);
    tv(h, "intro");
    expect(h.skip()).toBe(false);
    h.advance(TIMING.introMs);
    const topics: string[] = [];
    for (let r = 0; r < 2; r++) {
      topics.push(tv(h, "topic").topic.title);
      expect(h.skip()).toBe(true);
      for (let i = 0; i < 5; i++) {
        const s = tv(h, "tip");
        expect([s.round, s.step]).toEqual([r, i]);
        expect(h.skip()).toBe(false);
        const dir = right(h);
        tip(h, "p1", dir);
        tip(h, "p2", dir === "up" ? "down" : "up");
        const res = tv(h, "reveal");
        expect(res.answer).toBe(dir);
        expect(res.next.label).toBe(s.next.label);
        h.advance(REVEAL_MS);
        if (i < 4) expect(tv(h, "tip").known).toEqual(res.next);
      }
      if (r === 0) {
        expect(tv(h, "standings").players[0]).toMatchObject({ id: "p1", roundPoints: 700, score: 700 });
        h.advance(TIMING.standingsMs);
      }
    }
    expect(new Set(topics).size).toBe(2);
    // 5 Treffer in Folge: 100 + 120 + 140 + 160 + 180; die Serie beginnt jede Runde neu.
    expect(tv(h, "final").players[0]).toMatchObject({ id: "p1", score: 1400, bestStreak: 5, correct: 10 });
    h.advance(TIMING.finalMs);
    expect(h.results?.ranking).toEqual([
      { playerId: "p1", score: 1400, rank: 1 },
      { playerId: "p2", score: 0, rank: 2 },
    ]);
    expect((h.results!.data as DdResultData).topicIds).toHaveLength(2);
    expect(h.crash).toBeNull();
  });

  it("solo spielbar; mehr Runden als Themen enden sauber", () => {
    const h = setup(1, { rounds: 8, categories: ["geschichte"], steps: 10, answerSeconds: 5 });
    for (let i = 0; i < 1000 && !h.results; i++) h.skip() || h.advance(1000);
    expect(h.results?.ranking).toHaveLength(1);
    expect((h.results!.data as DdResultData).total).toBe(5); // nur 5 Themen vorhanden
  });
});

describe("Geheimhaltung", () => {
  it("vor der Auflösung kennt niemand den verdeckten Wert, die Richtung oder fremde Tipps", () => {
    const h = toTip(setup(3));
    for (let i = 0; i < 5; i++) {
      const s = tv(h, "tip");
      expect(Object.keys(s.next).sort()).toEqual(["label", "note"]);
      tip(h, "p1", "up", i === 0);
      const after = tv(h, "tip");
      expect(after.tipped).toEqual(["p1"]);
      expect(JSON.stringify(after)).not.toMatch(/"(dir|tip|doubled|answer|results)":/);
      const v = view(h, "p2", "tip");
      expect(Object.keys(v.next).sort()).toEqual(["label", "note"]);
      expect(v.tip).toBeNull();
      expect(view(h, "p1", "tip").tip).toEqual({ dir: "up", doubled: i === 0 });
      h.advance(10_000);
      h.advance(REVEAL_MS);
    }
  });
});

describe("Tippen und Wertung", () => {
  it("ein Tipp ist fix; ohne Tipp 0 Punkte und Serie weg; Zeitablauf löst auf", () => {
    const h = toTip(setup(2));
    tip(h, "p1", right(h));
    tip(h, "p1", wrong(h));
    h.advance(10_000);
    const r = tv(h, "reveal");
    expect(r.results).toEqual([
      { playerId: "p1", dir: r.answer, correct: true, doubled: false, points: 100, streak: 1 },
      { playerId: "p2", dir: null, correct: false, doubled: false, points: 0, streak: 0 },
    ]);
    h.advance(REVEAL_MS);
    h.advance(10_000); // p1 tippt nicht
    expect(tv(h, "reveal").results[0]).toMatchObject({ points: 0, streak: 0 });
  });

  it("Verdoppeln: einmal je Runde, richtig doppelt, falsch Abzug nie unter 0, nächste Runde wieder verfügbar", () => {
    const h = toTip(setup(2));
    tip(h, "p2", wrong(h), true);
    tip(h, "p1", right(h), true);
    expect(tv(h, "reveal").results.map((x) => x.points)).toEqual([200, 0]);
    expect(view(h, "p1", "reveal")).toMatchObject({ scoreBefore: 0, score: 200 });
    h.advance(REVEAL_MS);
    expect(view(h, "p1", "tip").canDouble).toBe(false);
    // Zweites Verdoppeln in derselben Runde zählt als normaler Tipp.
    tip(h, "p1", right(h), true);
    tip(h, "p2", right(h));
    expect(tv(h, "reveal").results[0]).toMatchObject({ doubled: false, points: 120 });
    for (let i = 0; i < 3; i++) {
      h.advance(REVEAL_MS);
      h.advance(10_000);
    }
    h.advance(REVEAL_MS);
    h.advance(TIMING.standingsMs);
    h.advance(TIMING.topicMs);
    expect(view(h, "p1", "tip").canDouble).toBe(true);
    tip(h, "p1", wrong(h), true);
    tip(h, "p2", right(h));
    expect(tv(h, "reveal").results[0]).toMatchObject({ doubled: true, points: -100 });
    expect(view(h, "p1", "reveal").score).toBe(220);
  });

  it("ungültige und verspätete Eingaben ändern nichts", () => {
    const h = setup(2);
    tip(h, "p1", "up");
    toTip(h);
    expect(view(h, "p1", "tip").tip).toBeNull();
    h.input("p1", { type: "tip", dir: "links", double: false });
    h.input("p1", { type: "tip", dir: "up" });
    expect(view(h, "p1", "tip").tip).toBeNull();
    h.advance(10_000);
    const before = h.lastTv();
    tip(h, "p1", "up");
    expect(h.lastTv()).toEqual(before);
  });
});

describe("Verlassen und Reconnect", () => {
  it("getrennte Spieler halten nicht auf; nach Rückkehr kommt die eigene Ansicht samt Tipp", () => {
    const h = toTip(setup(3));
    tip(h, "p3", "up", true);
    h.setConnected("p3", false);
    h.setConnected("p3", true);
    expect(view(h, "p3", "tip")).toMatchObject({ tip: { dir: "up", doubled: true }, canDouble: false });
    tip(h, "p1", "up");
    tv(h, "tip");
    h.setConnected("p2", false);
    tv(h, "reveal");
    h.advance(REVEAL_MS);
    // Sind alle getrennt, läuft die Zeit normal ab statt durchzurauschen.
    h.setConnected("p1", false);
    h.setConnected("p3", false);
    tv(h, "tip");
    h.advance(10_000);
    tv(h, "reveal");
  });

  it("Verlassen löst auf, wenn der Rest fertig ist; Gegangene bleiben in der Wertung; alle weg → Ende", () => {
    const h = toTip(setup(3));
    tip(h, "p1", right(h));
    tip(h, "p2", wrong(h));
    h.leave("p3");
    const r = tv(h, "reveal");
    expect(r.results.map((x) => x.playerId)).toEqual(["p1", "p2"]);
    expect(r.players.find((p) => p.id === "p3")!.left).toBe(true);
    h.leave("p2");
    h.leave("p1");
    expect(h.results?.ranking).toHaveLength(3);
    expect(h.results?.ranking[0]).toMatchObject({ playerId: "p1", rank: 1 });
    expect(h.crash).toBeNull();
  });
});

describe("Themenwahl", () => {
  it("bevorzugt Themen, die niemand kennt", () => {
    const own = ALL_TOPICS.filter((x) => x.category === "tiere").map((x) => Number(x.id.slice(4)));
    const fresh = own.at(-1)!;
    for (let seed = 1; seed <= 6; seed++) {
      const h = setup(2, { categories: ["tiere"], rounds: 1 }, seed);
      h.input("p2", { type: "seen", ids: { tie: own.filter((n) => n !== fresh) } });
      h.advance(TIMING.introMs);
      expect(view(h, "p1", "topic").topicId).toBe(`tie-${String(fresh).padStart(3, "0")}`);
    }
  });

  it("meidet bei einer Revanche die Themen der Vorrunde", () => {
    const ids = ALL_TOPICS.filter((x) => x.category === "tiere").map((x) => x.id);
    const data: DdResultData = { topicIds: ids.slice(1), total: ids.length - 1, players: [] };
    for (let seed = 1; seed <= 6; seed++) {
      const h = setup(2, { categories: ["tiere"], rounds: 1 }, seed, { gameId: "drueberdrunter", ranking: [], data });
      h.advance(TIMING.introMs);
      expect(view(h, "p1", "topic").topicId).toBe(ids[0]);
    }
  });

  it("Settings: Fremdwerte werden abgefangen", () => {
    expect(parseDdSettings({ categories: ["quatsch"], rounds: 99, steps: 1, answerSeconds: "x" })).toMatchObject({ rounds: 8, steps: 5, answerSeconds: 15 });
    expect(parseDdSettings({ categories: ["quatsch"] }).categories).toHaveLength(8);
  });
});
