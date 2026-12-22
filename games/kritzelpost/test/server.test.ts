// Spielablauf über createTestHarness (fester Seed, virtuelle Uhr).
import { createTestHarness, type GameHarness } from "@couchplay/game-sdk/testing";
import type { SettingsValues } from "@couchplay/protocol";
import { describe, expect, it } from "vitest";
import { DRAW_LIMITS, TEXT_MAX } from "../src/constants.js";
import { IDEAS } from "../src/server/ideas.js";
import game from "../src/server/index.js";
import { Sheet } from "../src/server/sheet.js";
import { TIMING, type KpPlayerView, type KpTvState } from "../src/shared.js";

type H = GameHarness<KpTvState, KpPlayerView>;
const setup = (players = 4, settings: SettingsValues = {}): H => createTestHarness<KpTvState, KpPlayerView>(game, { players, settings, seed: 3 });
const tv = (h: H) => h.lastTv()!;
const ids = (h: H) => h.players.map((p) => p.id);
const work = (h: H, id: string) => {
  const v = h.lastView(id)!;
  if (v.phase !== "work") throw new Error(`Phase ${v.phase}`);
  return v;
};
const stroke = (id: number, points = [10, 10, 500, 500]) => ({ type: "stroke", id, color: 0, size: 1, points });
/** Alle erledigen die laufende Station; Texte „<id>@<station>“. */
const station = (h: H, who = ids(h)): void => {
  const s = tv(h);
  if (s.phase !== "work") throw new Error(`Phase ${s.phase}`);
  for (const id of who) {
    if (s.task === "draw") {
      h.input(id, stroke(1));
      h.input(id, { type: "done" });
    } else h.input(id, { type: "text", text: `${id}@${s.step}` });
  }
};
const toDelivery = (h: H): void => {
  h.advance(TIMING.introMs);
  while (tv(h).phase === "work") station(h);
};
const toVote = (h: H): void => {
  while (tv(h).phase === "deliver") h.skip();
};
const vote = (h: H, id: string, step: number) => h.input(id, { type: "vote", step });

describe("Weiterreichen", () => {
  it("jeder bekommt in jeder Station einen anderen fremden Brief und sieht nur die vorige Station", () => {
    const h = setup(5);
    h.advance(TIMING.introMs);
    expect(ids(h).every((id) => work(h, id).task === "write")).toBe(true);
    station(h);
    const texts = ids(h).map((id) => {
      const v = work(h, id);
      return v.task === "draw" ? v.text : "";
    });
    expect(new Set(texts).size).toBe(5);
    ids(h).forEach((id, i) => expect(texts[i]).not.toBe(`${id}@0`));
    station(h);
    for (const id of ids(h)) {
      const v = work(h, id);
      expect(v.task === "describe" && v.strokes.length).toBe(1);
      expect(JSON.stringify(v)).not.toContain("@0");
    }
    expect(JSON.stringify(tv(h))).not.toContain("@");
  });

  it("kompletter Brief: Autoren sind alle verschieden, abwechselnd Text und Zeichnung", () => {
    const h = setup(6);
    toDelivery(h);
    toVote(h);
    const s = tv(h);
    if (s.phase !== "vote") throw new Error(s.phase);
    expect(s.entries.map((e) => e.kind)).toEqual(["text", "drawing", "text", "drawing", "text", "drawing"]);
    expect(new Set(s.entries.map((e) => e.author.id)).size).toBe(6);
    expect(s.entries[0]!.author.id).toBe(s.owner.id);
  });

  it("Stationen: höchstens so viele wie Mitspieler, sonst wie eingestellt", () => {
    for (const [players, stations, expected] of [[3, 6, 3], [8, 4, 4], [8, 8, 8]] as const) {
      const h = setup(players, { stations });
      h.advance(TIMING.introMs);
      const s = tv(h);
      expect(s.phase === "work" && s.steps).toBe(expected);
    }
  });
});

describe("Zeit und Ausfälle", () => {
  it("angezeigtes Ende liegt vor dem Nachlauf; Entwürfe im Nachlauf zählen noch", () => {
    const h = setup(3);
    h.advance(TIMING.introMs);
    h.advance(45_000 + 500);
    expect(work(h, "p1").step).toBe(0);
    h.input("p1", { type: "text", text: "gerade noch" });
    h.advance(TIMING.graceMs);
    expect(tv(h).phase === "work" && work(h, "p1").step).toBe(1);
    const texts = ids(h).map((id) => {
      const v = work(h, id);
      return v.task === "draw" ? v.text : "";
    });
    expect(texts).toContain("gerade noch");
    // Die anderen beiden haben nichts geschrieben → Satz vom Postamt.
    expect(texts.filter((x) => IDEAS.includes(x))).toHaveLength(2);
  });

  it("nicht eingeworfene Zeichnung zählt trotzdem; leere Beiträge kann man nicht stempeln", () => {
    const h = setup(3);
    h.advance(TIMING.introMs);
    station(h);
    h.input("p1", stroke(1));
    h.advance(80_000 + TIMING.graceMs);
    station(h);
    const missing: boolean[] = [];
    for (let i = 0; i < 3; i++) {
      toVote(h);
      const s = tv(h);
      if (s.phase !== "vote") throw new Error(s.phase);
      const drawing = s.entries[1]!;
      missing.push(drawing.missing);
      expect(drawing.missing).toBe(drawing.author.id !== "p1");
      for (const id of ids(h)) {
        const v = h.lastView(id)!;
        if (v.phase !== "vote") throw new Error(v.phase);
        expect(v.options.some((o) => o.step === 1)).toBe(!drawing.missing && id !== "p1");
      }
      h.advance(TIMING.voteMs + TIMING.stampsMs);
    }
    expect(missing.filter((m) => !m)).toHaveLength(1);
  });

  it("wer geht, blockiert nicht; mit nur einer Person ist Schluss", () => {
    const h = setup(3);
    h.advance(TIMING.introMs);
    station(h, ["p1", "p2"]);
    expect(work(h, "p1").step).toBe(0);
    h.leave("p3");
    expect(work(h, "p1").step).toBe(1);
    h.leave("p2");
    expect(tv(h).phase).toBe("final");
    h.advance(TIMING.finalMs);
    expect(h.results?.ranking).toHaveLength(3);
    expect(h.crash).toBeNull();
  });

  it("getrennte Handys halten die Runde nicht auf und bekommen ihren Stand zurück", () => {
    const h = setup(3);
    h.advance(TIMING.introMs);
    station(h);
    h.input("p3", stroke(7));
    h.setConnected("p3", false);
    h.setConnected("p3", true);
    const v = work(h, "p3");
    expect(v.task === "draw" && [v.strokes.length, v.nextStrokeId]).toEqual([1, 8]);
    h.setConnected("p3", false);
    station(h, ["p1", "p2"]);
    expect(work(h, "p1").step).toBe(2);
  });

  it("alle getrennt: Zeit läuft weiter, nichts wird übersprungen", () => {
    const h = setup(3);
    h.advance(TIMING.introMs);
    for (const id of ids(h)) h.setConnected(id, false);
    const s = tv(h);
    expect(s.phase === "work" && s.step).toBe(0);
  });
});

describe("Stempel", () => {
  it("ein Stempel je Brief, nur für Fremdes; Punkte erst nach der Auszählung sichtbar", () => {
    const h = setup(4);
    toDelivery(h);
    toVote(h);
    const s = tv(h);
    if (s.phase !== "vote") throw new Error(s.phase);
    const author = s.entries[2]!.author.id;
    const others = ids(h).filter((id) => id !== author);
    vote(h, author, 2);
    expect(h.lastView(author)).toMatchObject({ picked: null });
    vote(h, others[0]!, 2);
    vote(h, others[0]!, 1);
    expect(h.lastView(others[0]!)).toMatchObject({ picked: 2 });
    const mid = tv(h);
    expect(mid.phase === "vote" && mid.entries.every((e) => e.stamps === 0)).toBe(true);
    vote(h, others[1]!, 2);
    vote(h, others[2]!, 2);
    expect(tv(h).phase).toBe("vote");
    vote(h, author, author === s.entries[0]!.author.id ? 1 : 0);
    const done = tv(h);
    expect(done.phase === "stamps" && done.entries[2]!.stamps).toBe(3);
    expect(done.players[0]).toMatchObject({ id: author, score: 3, rank: 1 });
    expect(h.lastView(author)).toMatchObject({ phase: "stamps", gained: 3 });
  });

  it("spielt alle Briefe durch und liefert ein Ergebnis", () => {
    const h = setup(8);
    toDelivery(h);
    let letters = 0;
    while (tv(h).phase !== "final") {
      if (tv(h).phase === "vote") {
        letters++;
        h.advance(TIMING.voteMs);
      } else h.skip();
    }
    expect(letters).toBe(8);
    h.advance(TIMING.finalMs);
    expect(h.results?.ranking).toHaveLength(8);
    expect(h.results?.data).toMatchObject({ letters: 8, steps: 6 });
  });
});

describe("Eingaben", () => {
  it("weist Unfug ab und ignoriert Unpassendes", () => {
    const h = setup(3);
    h.advance(TIMING.introMs);
    expect(h.input("p1", { type: "text", text: "x".repeat(TEXT_MAX + 1) }).ok).toBe(false);
    expect(h.input("p1", { type: "stroke", id: 1, color: 99, size: 0, points: [0, 0] }).ok).toBe(false);
    expect(h.input("p1", { type: "stroke", id: 1, color: 0, size: 0, points: [0, 0, 1] }).ok).toBe(false);
    h.input("p1", { type: "text", text: " \n " });
    h.input("p1", { type: "done" });
    vote(h, "p1", 0);
    expect(work(h, "p1").done).toBe(false);
  });

  it("Blatt: Rückgängig, Löschen, Grenzen", () => {
    const s = new Sheet();
    s.apply({ type: "stroke", id: 1, color: 0, size: 0, points: [0, 0] });
    s.apply({ type: "stroke", id: 1, color: 0, size: 0, points: [5, 5] });
    expect(s.strokes).toHaveLength(1);
    s.apply({ type: "undo" });
    s.apply({ type: "stroke", id: 1, color: 0, size: 0, points: [9, 9] });
    expect(s.strokes).toHaveLength(0);
    const chunk = Array.from({ length: DRAW_LIMITS.chunkPoints * 2 }, () => 1);
    for (let i = 0; i < 40; i++) s.apply({ type: "stroke", id: 2, color: 0, size: 0, points: chunk });
    expect(s.strokes[0]!.points.length / 2).toBe(DRAW_LIMITS.drawingPoints);
    s.apply({ type: "clear" });
    for (let i = 0; i < 40; i++) s.apply({ type: "fill", id: 10 + i, color: 1, x: 1, y: 1 });
    expect(s.strokes).toHaveLength(DRAW_LIMITS.fills);
  });

  it("Ideen: eindeutig und kurz genug", () => {
    expect(new Set(IDEAS).size).toBe(IDEAS.length);
    expect(IDEAS.every((i) => i.length <= TEXT_MAX)).toBe(true);
    expect(IDEAS.length).toBeGreaterThanOrEqual(8 * 6);
  });
});
