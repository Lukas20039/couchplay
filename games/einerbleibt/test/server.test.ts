// Spielablauf über createTestHarness (fester Seed, virtuelle Uhr).
import { createTestHarness, type GameHarness } from "@couchplay/game-sdk/testing";
import type { SettingsValues } from "@couchplay/protocol";
import { describe, expect, it } from "vitest";
import { ALL_CATEGORIES, type Category } from "../src/data/index.js";
import { computeAwards, scoreRound, turnDurationMs } from "../src/scoring.js";
import game, { parseEbSettings } from "../src/server/index.js";
import { TIMING, type EbPlayerView, type EbResultData, type EbTvState } from "../src/shared.js";

type H = GameHarness<EbTvState, EbPlayerView>;
const SETTINGS: SettingsValues = { rounds: 2, lives: 2, turnSeconds: 20 };
const TURN_MS = 20_000;

const setup = (players = 3, settings: SettingsValues = {}, seed = 7): H =>
  createTestHarness<EbTvState, EbPlayerView>(game, { players, settings: { ...SETTINGS, ...settings }, seed });
/** Zustand mit dieser Phase (auch, wenn sich mehrere Phasen einen Typ teilen). */
type Of<P, S = EbTvState> = S extends { phase: infer Q } ? (P extends Q ? S : never) : never;
const as = <P extends EbTvState["phase"]>(h: H, p: P) => {
  const s = h.lastTv()!;
  if (s.phase !== p) throw new Error(`Phase ${s.phase} statt ${p}`);
  return s as Of<P>;
};
const play = (h: H, id: string) => {
  const v = h.lastView(id)!;
  if (v.phase !== "play") throw new Error(`Phase ${v.phase} statt play`);
  return v;
};
const phase = (h: H) => h.lastTv()!.phase;
const cur = (h: H) => as(h, "turn").current;
const turnId = (h: H) => play(h, cur(h)).turn!.id;
const player = (h: H, id: string) => h.lastTv()!.players.find((p) => p.id === id)!;
const category = (h: H): Category => {
  const s = h.lastTv()!;
  if (!("category" in s)) throw new Error("keine Kategorie");
  return ALL_CATEGORIES.find((c) => c.id === s.category.id)!;
};
const say = (h: H, text: string, id = cur(h)) => h.input(id, { type: "answer", turn: turnId(h), text });
const giveup = (h: H) => h.input(cur(h), { type: "giveup", turn: turnId(h) });
/** Nächster noch nicht genannter Eintrag. */
const open = (h: H): string => {
  const named = new Set(as(h, "turn").named.map((n) => n.text));
  return category(h).items.find((i) => !i.extra && !named.has(i.name))!.name;
};
const correct = (h: H): void => {
  say(h, open(h));
  h.advance(TIMING.beatOkMs);
};
const toTurn = (h: H): H => {
  h.advance(TIMING.introMs + TIMING.categoryMs);
  return h;
};
/** Bis nur noch eine Person sitzt; liefert die Reihenfolge des Ausscheidens. */
const knockOut = (h: H): string[] => {
  const order: string[] = [];
  while (phase(h) === "turn") {
    const id = cur(h);
    giveup(h);
    if (player(h, id).out) order.push(id);
    h.advance(TIMING.beatLostMs);
  }
  return order;
};
/** Seed suchen, bei dem Runde 1 eine Kategorie mit dieser Eigenschaft hat. */
const withCategory = (test: (c: Category) => boolean, players = 2, settings: SettingsValues = {}): H => {
  for (let seed = 1; seed < 3_000; seed++) {
    const h = setup(players, settings, seed);
    h.advance(TIMING.introMs);
    if (test(category(h))) {
      h.advance(TIMING.categoryMs);
      return h;
    }
  }
  throw new Error("kein passender Seed");
};

describe("Ablauf", () => {
  it("Intro → Kategorie → Züge → Rundenende → … → Finale → Ergebnis; jede Runde beginnt jemand anderer", () => {
    const h = setup(3);
    expect(phase(h)).toBe("intro");
    expect(h.skip()).toBe(false);
    h.advance(TIMING.introMs);
    const starters: string[] = [];
    for (let r = 0; r < 2; r++) {
      const c = as(h, "category");
      expect([c.round, c.total]).toEqual([r, 2]);
      starters.push(c.starter);
      h.advance(TIMING.categoryMs);
      expect(cur(h)).toBe(c.starter);
      knockOut(h);
      const e = as(h, "roundEnd");
      expect([e.reason, e.winners.length, e.last]).toEqual(["last", 1, r === 1]);
      h.advance(TIMING.roundEndMs);
    }
    expect(starters[0]).not.toBe(starters[1]);
    expect(phase(h)).toBe("final");
    h.advance(TIMING.finalMs);
    const data = h.results!.data as EbResultData;
    expect(new Set(data.categoryIds).size).toBe(2);
    expect(h.results!.ranking).toHaveLength(3);
    expect(h.crash).toBeNull();
  });

  it("überspringbar sind Kategorie, Rundenende und Finale, nicht der Zug", () => {
    const h = setup(2);
    h.advance(TIMING.introMs);
    expect(h.skip()).toBe(true);
    expect(phase(h)).toBe("turn");
    expect(h.skip()).toBe(false);
    knockOut(h);
    expect(h.skip()).toBe(true);
    expect(phase(h)).toBe("category");
  });

  it("Einstellungen werden geklemmt, unbekannte Themen ignoriert", () => {
    expect(parseEbSettings({ groups: ["quatsch"], rounds: 99, lives: 0, turnSeconds: 3, level: "x" })).toMatchObject({ rounds: 8, lives: 1, turnSeconds: 10, level: "gemischt" });
    expect(parseEbSettings({ groups: [] }).groups).toHaveLength(9);
    const h = setup(2, { groups: ["oesterreich"], level: "leicht" });
    h.advance(TIMING.introMs);
    expect(category(h)).toMatchObject({ group: "oesterreich", level: 1 });
  });

  it("schon gespielte Kategorien (Handy-Gedächtnis) kommen nach hinten", () => {
    const oes = ALL_CATEGORIES.filter((c) => c.group === "oesterreich");
    const fresh = oes.find((c) => c.size > 12)!;
    for (let seed = 1; seed < 15; seed++) {
      const h = setup(2, { groups: ["oesterreich"] }, seed);
      h.input("p1", { type: "seen", ids: { oes: oes.filter((c) => c !== fresh).map((c) => Number(c.id.slice(4))) } });
      h.advance(TIMING.introMs);
      expect(category(h).id).toBe(fresh.id);
    }
  });
});

describe("Antworten", () => {
  it("richtig → genannt, nächste Person; falsch oder doppelt kostet nur Zeit", () => {
    const h = toTurn(setup(3));
    const first = cur(h);
    const item = open(h);
    const { endsAt } = as(h, "turn");
    expect(say(h, "Xyzzyquark").ok).toBe(true);
    expect(as(h, "turn").event).toMatchObject({ kind: "unknown", text: "Xyzzyquark", playerId: first });
    expect(play(h, first).feedback?.kind).toBe("unknown");
    expect(as(h, "turn").endsAt).toBe(endsAt);
    say(h, item.toLowerCase());
    expect(as(h, "beat").event).toMatchObject({ kind: "ok", text: item });
    expect(as(h, "beat").named).toEqual([{ text: item, by: first }]);
    h.advance(TIMING.beatOkMs);
    const second = cur(h);
    expect(second).not.toBe(first);
    say(h, item);
    expect(as(h, "turn").event).toMatchObject({ kind: "dup", text: item });
    expect(player(h, second).lives).toBe(2);
    correct(h);
    correct(h);
    expect(cur(h)).toBe(first);
  });

  it("nur wer dran ist und nur für den laufenden Zug; leere Eingaben werden abgelehnt", () => {
    const h = toTurn(setup(2));
    const other = cur(h) === "p1" ? "p2" : "p1";
    say(h, open(h), other);
    expect(as(h, "turn").named).toEqual([]);
    const old = turnId(h);
    const me = cur(h);
    correct(h);
    correct(h);
    expect(cur(h)).toBe(me);
    h.input(me, { type: "answer", turn: old, text: open(h) });
    h.input(me, { type: "giveup", turn: old });
    expect(as(h, "turn").named).toHaveLength(2);
    expect(player(h, me).lives).toBe(2);
    expect(say(h, "  ?! ").ok).toBe(false);
    expect(h.input(me, { type: "pass", turn: 1 }).ok).toBe(false);
  });

  it("Zeit um → Leben weg; kurz danach abgeschickt zählt noch (Netz-Kulanz)", () => {
    const h = toTurn(setup(2));
    const me = cur(h);
    h.advance(TURN_MS + TIMING.graceMs - 1);
    expect(phase(h)).toBe("turn");
    correct(h);
    expect(player(h, me).lives).toBe(2);
    const other = cur(h);
    h.advance(TURN_MS + TIMING.graceMs);
    expect(as(h, "beat").event).toMatchObject({ kind: "timeout", playerId: other, out: false });
    expect(player(h, other).lives).toBe(1);
  });

  it("die Zeit wird je Umlauf kürzer", () => {
    const h = toTurn(withLongList(2));
    const durations: number[] = [];
    for (let i = 0; i < 6; i++) {
      durations.push(as(h, "turn").durationMs);
      correct(h);
    }
    expect(durations).toEqual([20_000, 20_000, 19_000, 19_000, 18_000, 18_000]);
  });
});

/** Spiel, dessen erste Kategorie genug Einträge für lange Runden hat (noch im Intro). */
function withLongList(players: number): H {
  for (let seed = 1; ; seed++) {
    const probe = setup(players, {}, seed);
    probe.advance(TIMING.introMs);
    if (category(probe).size >= 40) return setup(players, {}, seed);
  }
}

describe("Rundenende und Punkte", () => {
  it("10 je vorher Ausgeschiedenem, 20 fürs Sitzenbleiben", () => {
    const h = toTurn(setup(4));
    const order = knockOut(h);
    const e = as(h, "roundEnd");
    expect(order).toHaveLength(3);
    expect(order.map((id) => player(h, id).score)).toEqual([0, 10, 20]);
    expect(player(h, e.winners[0]!).score).toBe(50);
    expect(order.map((id) => player(h, id).roundPlace)).toEqual([4, 3, 2]);
  });

  it("Liste komplett → alle, die noch sitzen, gewinnen gemeinsam", () => {
    const h = withCategory((c) => c.size <= 10, 3);
    const lost = cur(h);
    giveup(h);
    h.advance(TIMING.beatLostMs);
    while (phase(h) === "turn") correct(h);
    const e = as(h, "roundEnd");
    expect(e.reason).toBe("complete");
    expect(e.winners).toHaveLength(3);
    expect([e.missed, e.missedCount]).toEqual([[], 0]);
    expect(player(h, lost).score).toBe(20);
  });

  it("reine Regeln: Wertung, Zugzeit, Auszeichnungen", () => {
    const r = scoreRound(["a", "b"], ["c", "d"], new Map([["a", 2]]));
    expect(r.get("a")).toEqual({ points: 20, place: 4, survived: false });
    expect(r.get("b")).toEqual({ points: 10, place: 3, survived: false });
    expect(r.get("c")).toEqual({ points: 40, place: 1, survived: true });
    expect(turnDurationMs(20_000, 99)).toBe(12_000);
    expect(turnDurationMs(10_000, 99)).toBe(8_000);
    expect(computeAwards([{ id: "a", answers: 3, counters: 0, nerves: 1 }, { id: "b", answers: 3, counters: 0, nerves: 0 }])).toEqual([
      { kind: "lexikon", count: 3, playerIds: ["a", "b"] },
      { kind: "nerven", count: 1, playerIds: ["a"] },
    ]);
  });
});

describe("Joker", () => {
  it("weitergeben: volle Zeit, nicht nochmal weitergebbar, Konter +10, danach nach der weitergebenden Person weiter", () => {
    const h = toTurn(setup(4));
    const order = ["p1", "p2", "p3", "p4"];
    const from = cur(h);
    const at = (d: number) => order[(order.indexOf(from) + d) % 4]!;
    const to = at(2);
    expect(play(h, from).targets).toHaveLength(3);
    h.advance(15_000);
    h.input(from, { type: "pass", turn: turnId(h), to });
    expect(as(h, "beat").event).toMatchObject({ kind: "pass", playerId: from, to });
    expect(as(h, "beat").next).toBe(to);
    h.advance(TIMING.beatPassMs);
    expect([cur(h), as(h, "turn").passedBy, as(h, "turn").durationMs]).toEqual([to, from, TURN_MS]);
    expect(play(h, to).targets).toEqual([]);
    h.input(to, { type: "pass", turn: turnId(h), to: from });
    expect(phase(h)).toBe("turn");
    say(h, open(h));
    expect(as(h, "beat").event).toMatchObject({ kind: "ok", counter: true });
    h.advance(TIMING.beatOkMs);
    expect(cur(h)).toBe(at(1));
    expect(player(h, from).joker).toBe(false);
    correct(h);
    correct(h);
    correct(h);
    // Zweites Mal geht nicht mehr.
    expect(cur(h)).toBe(from);
    h.input(from, { type: "pass", turn: turnId(h), to });
    expect(phase(h)).toBe("turn");
    knockOut(h);
    const place = player(h, to).roundPlace;
    expect(player(h, to).roundPoints).toBe((4 - place) * 10 + (place === 1 ? 20 : 0) + 10);
  });

  it("nicht an sich selbst, Ausgeschiedene oder Unbekannte; scheitert die Zielperson, verliert sie das Leben", () => {
    const h = toTurn(setup(3, { lives: 1 }));
    const gone = cur(h);
    giveup(h);
    h.advance(TIMING.beatLostMs);
    const me = cur(h);
    for (const to of [me, gone, "p99"]) h.input(me, { type: "pass", turn: turnId(h), to });
    expect(phase(h)).toBe("turn");
    const to = play(h, me).targets[0]!.id;
    h.input(me, { type: "pass", turn: turnId(h), to });
    h.advance(TIMING.beatPassMs);
    giveup(h);
    h.advance(TIMING.beatLostMs);
    expect(as(h, "roundEnd").winners).toEqual([me]);
  });
});

describe("Verbindung und Verlassen", () => {
  it("Verbindungsabbruch im Zug: kurze Frist; bei Rückkehr wieder die volle Zeit", () => {
    const h = toTurn(setup(2));
    const me = cur(h);
    const full = as(h, "turn").endsAt;
    h.advance(2_000);
    h.setConnected(me, false);
    expect(as(h, "turn").endsAt).toBe(h.clock.now() + TIMING.offlineTurnMs);
    h.advance(3_000);
    h.setConnected(me, true);
    expect(as(h, "turn").endsAt).toBe(full);
    h.setConnected(me, false);
    h.advance(TIMING.offlineTurnMs + TIMING.graceMs);
    expect(as(h, "beat").event?.kind).toBe("timeout");
  });

  it("Verlassen im eigenen Zug → weiter mit der nächsten Person", () => {
    const h = toTurn(setup(3));
    const me = cur(h);
    h.leave(me);
    expect(as(h, "beat").event).toMatchObject({ kind: "left", playerId: me });
    h.advance(TIMING.beatLeftMs);
    expect(cur(h)).not.toBe(me);
    knockOut(h);
    expect(player(h, me)).toMatchObject({ left: true, score: 0, roundPlace: 3 });
    h.skip();
    expect(as(h, "category").starter).not.toBe(me);
  });

  it("Zielperson des Jokers geht, bevor ihr Zug beginnt", () => {
    const h = toTurn(setup(3));
    const me = cur(h);
    const to = play(h, me).targets[1]!.id;
    h.input(me, { type: "pass", turn: turnId(h), to });
    h.leave(to);
    h.advance(TIMING.beatPassMs);
    expect([to, me]).not.toContain(cur(h));
    expect(as(h, "turn").passedBy).toBeNull();
  });

  it("nur noch eine Person da → Rundenende, dann Finale", () => {
    const h = toTurn(setup(2));
    const other = cur(h) === "p1" ? "p2" : "p1";
    h.leave(other);
    expect(as(h, "roundEnd")).toMatchObject({ winners: [other === "p1" ? "p2" : "p1"], last: true });
    h.advance(TIMING.roundEndMs);
    expect(phase(h)).toBe("final");
    h.leave(other === "p1" ? "p2" : "p1");
    h.advance(TIMING.finalMs);
    expect(h.results).not.toBeNull();
    expect(h.crash).toBeNull();
  });

  it("alle gehen während der Kategorie-Ansage", () => {
    const h = setup(2);
    h.advance(TIMING.introMs);
    h.leave("p1");
    h.leave("p2");
    h.advance(60_000);
    expect(h.crash).toBeNull();
    expect(h.results).not.toBeNull();
  });
});

describe("Geheimhaltung", () => {
  it("nicht genannte Einträge sieht vor dem Rundenende niemand; danach nur der TV", () => {
    const h = toTurn(setup(3));
    for (let i = 0; i < 4 && phase(h) === "turn"; i++) correct(h);
    const c = category(h);
    const named = new Set(as(h, "turn").named.map((n) => n.text));
    const secret = c.items.map((i) => i.name).filter((n) => !named.has(n) && !c.title.includes(n));
    const strings = (x: unknown): string[] => (typeof x === "string" ? [x] : x && typeof x === "object" ? Object.values(x).flatMap(strings) : []);
    const sent = () => new Set([...h.tvStates.flatMap(strings), ...[...h.views.values()].flat().flatMap(strings)]);
    expect(secret.filter((n) => sent().has(n))).toEqual([]);
    knockOut(h);
    const e = as(h, "roundEnd");
    expect(e.missed.length).toBeGreaterThan(0);
    expect(e.missed.every((m) => secret.includes(m))).toBe(true);
    const views = new Set([...h.views.values()].flat().flatMap(strings));
    expect(secret.filter((n) => views.has(n))).toEqual([]);
  });
});
