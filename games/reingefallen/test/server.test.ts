import { createTestHarness, type GameHarness } from "@couchplay/game-sdk/testing";
import type { SettingsValues } from "@couchplay/protocol";
import { describe, expect, it } from "vitest";
import type { KindId } from "../src/constants.js";
import { packSeen, unpackSeen } from "../src/seen.js";
import game, { parseRfSettings } from "../src/server/index.js";
import { RfInputSchema } from "../src/server/input.js";
import { TIMING, type RfPlayerView, type RfResultData, type RfTvState } from "../src/shared.js";
import { solve, trap } from "./solver.js";

type H = GameHarness<RfTvState, RfPlayerView>;
type Play = Extract<RfTvState, { phase: "play" }>;
type Reveal = Extract<RfTvState, { phase: "reveal" }>;

const start = (players = 3, settings: SettingsValues = {}, seed = 42, previous?: { questionIds: string[] }): H =>
  createTestHarness<RfTvState, RfPlayerView>(game, {
    players,
    settings: { tasks: 30, ...settings },
    seed,
    previous: previous ? { gameId: "reingefallen", ranking: [], data: previous } : null,
  });

/** Bis zur nächsten Aufgabe (des gesuchten Typs) vorspulen; andere Aufgaben laufen ungespielt ab. */
function toPlay(h: H, kind?: KindId): Play {
  for (let i = 0; i < 20_000; i++) {
    const s = h.lastTv()!;
    if (s.phase === "final") throw new Error(`${kind} kam nicht vor`);
    if (s.phase === "play" && (!kind || s.kind === kind)) return s;
    if (!h.skip()) h.advance(100);
  }
  throw new Error("hängt");
}
/** Ohne Eingaben bis zum Ergebnis laufen lassen. */
function runOut(h: H): RfResultData {
  for (let i = 0; i < 20_000 && !h.results; i++) if (!h.skip()) h.advance(100);
  return h.results!.data as RfResultData;
}
const reveal = (h: H): Reveal => {
  const s = h.lastTv()!;
  if (s.phase !== "reveal") throw new Error(`reveal erwartet, war ${s.phase}`);
  return s;
};
const result = (h: H, id: string) => reveal(h).results.find((r) => r.playerId === id)!;
const timeUp = (h: H, s: Play) => h.advance(s.endsAt + TIMING.graceMs - h.clock.now());

describe("Ablauf", () => {
  it("ganze Partie: alle Typen, alles richtig gelöst, Zwischenstände, Finale, Ergebnis", () => {
    const h = start(2);
    const kinds = new Set<string>();
    let standings = 0;
    for (let i = 0; i < 20_000 && !h.results; i++) {
      const s = h.lastTv()!;
      if (s.phase === "play") {
        kinds.add(s.kind);
        solve(h, "p1");
        timeUp(h, s);
        expect(result(h, "p1"), `${s.kind} #${s.index}`).toMatchObject({ outcome: "ok" });
        expect(result(h, "p1").points).toBeGreaterThanOrEqual(100);
        expect(result(h, "p2").outcome).not.toBe("trap");
      }
      if (s.phase === "standings") standings++;
      if (!h.skip()) h.advance(100);
    }
    expect(h.crash).toBeNull();
    expect(kinds.size).toBe(15);
    expect(standings).toBe(5);
    expect(h.results!.ranking[0]).toMatchObject({ playerId: "p1", rank: 1 });
    const data = h.results!.data as RfResultData;
    expect(data.total).toBe(30);
    expect(data.questionIds.length).toBeGreaterThan(8);
    expect(data.players[0]).toMatchObject({ id: "p1", right: 30, traps: 0, misses: 0 });
    expect(data.awards.find((a) => a.id === "serie")).toMatchObject({ playerIds: ["p1"], value: 30 });
    expect(data.awards.some((a) => a.id === "falle")).toBe(false);
  });

  it("vor der Auflösung verlässt keine Lösung den Server", () => {
    const h = start(2, {}, 9);
    runOut(h);
    const secret = /"(solution|answer|why|outcome|results|rule|correct|greenAt|steps)"/;
    const open = [...h.tvStates, ...h.views.get("p1")!].filter((s) => s.phase !== "reveal" && s.phase !== "final");
    expect(open.length).toBeGreaterThan(100);
    expect(open.filter((s) => secret.test(JSON.stringify(s)))).toEqual([]);
    // Was gezählt werden soll, ist in der Antwortphase weg.
    const counting = h.tvStates.filter((s) => s.phase === "play" && s.kind === "zaehlen");
    expect(counting.length).toBeGreaterThan(0);
    expect(counting.some((s) => "items" in s)).toBe(false);
  });

  it("die Zeit wird im Lauf des Spiels knapper", () => {
    const h = start(1);
    runOut(h);
    // Fangfragen hängen von der Textlänge ab, alle anderen Typen haben eine feste Grundzeit.
    const plays = h.tvStates.filter((s): s is Play => s.phase === "play" && s.kind !== "fangfrage" && s.kind !== "licht");
    let compared = 0;
    for (const later of plays) {
      const earlier = plays.find((s) => s.kind === later.kind && s.index < later.index);
      if (!earlier) continue;
      compared++;
      expect(later.durationMs).toBeLessThan(earlier.durationMs);
    }
    expect(compared).toBeGreaterThan(2);
  });

  it("gleicher Seed, gleiche Aufgaben; Fangfragen aus Vorrunde und Gedächtnis werden gemieden", () => {
    const run = (previous?: { questionIds: string[] }, seen: string[] = []): string[] => {
      const h = start(1, {}, 5, previous);
      h.input("p1", { type: "seen", ids: packSeen(seen) });
      return runOut(h).questionIds;
    };
    const a = run();
    expect(run()).toEqual(a);
    expect(run({ questionIds: a }).filter((id) => a.includes(id))).toEqual([]);
    expect(run(undefined, a).filter((id) => a.includes(id))).toEqual([]);
    expect(unpackSeen(packSeen(a)).sort()).toEqual([...a].sort());
  });
});

describe("Wertung", () => {
  it("richtig schnell > richtig langsam > nichts; falsch kostet 25, nie unter 0", () => {
    const h = start(4);
    let s = toPlay(h, "farbe");
    trap(h, "p4");
    solve(h, "p1");
    h.advance(s.durationMs * 0.8);
    solve(h, "p2");
    timeUp(h, s);
    expect(result(h, "p1")).toMatchObject({ outcome: "ok", points: 150 });
    expect(result(h, "p2").points).toBeGreaterThanOrEqual(100);
    expect(result(h, "p2").points).toBeLessThan(120);
    expect(result(h, "p3")).toMatchObject({ outcome: "miss", points: 0 });
    expect(result(h, "p4")).toMatchObject({ outcome: "trap", points: 0 });
    h.skip();
    s = toPlay(h, "fangfrage");
    trap(h, "p1");
    timeUp(h, s);
    expect(result(h, "p1").points).toBe(-25);
  });

  it("ohne Abzug bleibt der Punktestand", () => {
    const h = start(1, { penalty: "aus" });
    toPlay(h, "farbe");
    solve(h, "p1");
    h.skip();
    toPlay(h, "fangfrage");
    trap(h, "p1");
    expect(result(h, "p1")).toMatchObject({ outcome: "trap", points: 0 });
  });

  it("Tipp ist fix; veraltete Aufgabennummer und unbekannte Knöpfe zählen nicht", () => {
    const h = start(2);
    const s = toPlay(h, "verboten");
    if (s.index > 0) h.input("p1", { type: "tap", n: s.index - 1, id: 0 });
    h.input("p1", { type: "tap", n: s.index, id: 17 });
    expect(h.lastView("p1")).toMatchObject({ phase: "play", done: false });
    trap(h, "p1");
    solve(h, "p1");
    timeUp(h, s);
    expect(result(h, "p1").outcome).toBe("trap");
  });

  it("Kulanz: Kurz nach dem angezeigten Ende zählt ein Tipp noch", () => {
    const h = start(2);
    const s = toPlay(h, "farbe");
    h.advance(s.durationMs + 300);
    solve(h, "p1");
    timeUp(h, s);
    expect(result(h, "p1")).toMatchObject({ outcome: "ok", points: 100 });
  });

  it("Reihe: falscher Tipp ist sofort fix, Doppeltipp auf denselben Knopf harmlos; unfertig = zu spät", () => {
    const h = start(3);
    const s = toPlay(h, "reihe");
    trap(h, "p1");
    expect(h.lastView("p1")).toMatchObject({ done: true });
    const order = solve(h, "p2");
    expect(order).toHaveLength(s.pad.tiles.length);
    h.input("p3", { type: "tap", n: s.index, id: order[0]! });
    h.input("p3", { type: "tap", n: s.index, id: order[0]! });
    expect(h.lastView("p3")).toMatchObject({ done: false, progress: [order[0]] });
    timeUp(h, s);
    expect(reveal(h).results.map((r) => r.outcome)).toEqual(["trap", "ok", "miss"]);
  });

  it("Genau n-mal: von vorne zählen möglich, ohne Fertig zählt der Stand am Ende ohne Bonus", () => {
    const h = start(4);
    const s = toPlay(h, "tippen");
    for (let i = 0; i < 3; i++) h.input("p1", { type: "tap", n: s.index, id: 0 });
    h.input("p1", { type: "reset", n: s.index });
    solve(h, "p1");
    solve(h, "p2", { finish: false });
    h.input("p3", { type: "done", n: s.index }); // ohne Tippen wirkungslos
    expect(h.lastView("p3")).toMatchObject({ done: false });
    solve(h, "p4", { finish: false });
    h.input("p4", { type: "tap", n: s.index, id: 0 });
    timeUp(h, s);
    expect(result(h, "p1")).toMatchObject({ outcome: "ok", points: 150 });
    expect(result(h, "p2")).toMatchObject({ outcome: "ok", points: 100 });
    expect(result(h, "p3").outcome).toBe("miss");
    expect(result(h, "p4").outcome).toBe("trap");
  });
});

describe("Warte auf Grün", () => {
  it("vor Grün = reingefallen, bei Grün richtig; kein Licht wechselt schneller als 0,6 s", () => {
    for (let seed = 1; seed <= 12; seed++) {
      const h = start(2, { tempo: "flott" }, seed);
      const s = toPlay(h, "licht");
      const changes: number[] = [h.clock.now()];
      let light = "rot";
      h.input("p1", { type: "tap", n: s.index, id: 0 });
      while (light !== "gruen") {
        h.advance(50);
        const cur = h.lastTv()!;
        if (cur.phase !== "play" || cur.stage.type !== "light") throw new Error("vor Grün beendet");
        if (cur.stage.light !== light) {
          changes.push(h.clock.now());
          light = cur.stage.light;
        }
      }
      changes.slice(1).forEach((c, i) => expect(c - changes[i]!).toBeGreaterThanOrEqual(600));
      expect(s.endsAt - h.clock.now()).toBeGreaterThan(2_800);
      h.advance(400);
      h.input("p2", { type: "tap", n: s.index, id: 0 });
      expect(result(h, "p1").outcome).toBe("trap");
      expect(result(h, "p2")).toMatchObject({ outcome: "ok", points: 150 });
    }
  });
});

describe("Drücken oder nicht?", () => {
  /** Sucht eine Partie, in der Nichtstun richtig (bzw. falsch) ist. */
  const find = (nothing: boolean): { h: H; s: Play } => {
    for (let seed = 1; seed < 40; seed++) {
      const probe = start(1, {}, seed);
      timeUp(probe, toPlay(probe, "bedingung"));
      if ((reveal(probe).solution.length === 0) !== nothing) continue;
      const h = start(3, {}, seed);
      return { h, s: toPlay(h, "bedingung") };
    }
    throw new Error("nicht gefunden");
  };

  it("läuft auch dann bis zum Ende, wenn alle gedrückt haben, und der TV verrät nichts", () => {
    for (const nothing of [true, false]) {
      const { h, s } = find(nothing);
      const before = h.tvStates.length;
      for (const p of ["p1", "p2", "p3"]) h.input(p, { type: "tap", n: s.index, id: 0 });
      h.advance(s.durationMs - 100);
      expect(h.lastTv()).toMatchObject({ phase: "play", quiet: true, done: [] });
      expect(h.tvStates.length).toBe(before);
      timeUp(h, s);
      expect(reveal(h).results.every((r) => r.outcome === (nothing ? "trap" : "ok"))).toBe(true);
    }
  });

  it("Nichtstun richtig: 125 Punkte, Druck nach dem Ende zählt nicht, Getrennte bekommen nichts", () => {
    const { h, s } = find(true);
    h.setConnected("p3", false);
    h.advance(s.durationMs + 100);
    h.input("p2", { type: "tap", n: s.index, id: 0 });
    timeUp(h, s);
    expect(result(h, "p1")).toMatchObject({ outcome: "ok", points: 125 });
    expect(result(h, "p2").outcome).toBe("ok");
    expect(result(h, "p3")).toMatchObject({ outcome: "miss", points: 0 });
  });
});

describe("Verlassen und Verbindung", () => {
  it("vorzeitig weiter, sobald alle Verbundenen fertig sind – auch durch Trennen und Verlassen", () => {
    const h = start(3);
    toPlay(h, "farbe");
    solve(h, "p1");
    expect(h.lastTv()).toMatchObject({ phase: "play", done: ["p1"] });
    h.setConnected("p2", false);
    expect(h.lastTv()!.phase).toBe("play");
    h.leave("p3");
    expect(reveal(h).results.map((r) => r.playerId)).toEqual(["p1", "p2"]);
    expect(h.lastTv()!.players.find((p) => p.id === "p3")!.left).toBe(true);
  });

  it("Reconnect stellt den eigenen Stand wieder her", () => {
    const h = start(3);
    toPlay(h, "farbe");
    solve(h, "p1");
    h.setConnected("p1", false);
    const n = h.views.get("p1")!.length;
    h.setConnected("p1", true);
    expect(h.views.get("p1")!.length).toBe(n + 1);
    expect(h.lastView("p1")).toMatchObject({ phase: "play", done: true });
  });

  it("alleine geht es weiter; sind alle weg, endet das Spiel sauber", () => {
    const h = start(2);
    toPlay(h);
    h.leave("p1");
    expect(h.results).toBeNull();
    h.leave("p2");
    expect(h.results).not.toBeNull();
    expect(h.crash).toBeNull();
  });

  it("Titel für die meisten Fallen", () => {
    const h = start(3, { tasks: 10 });
    const seen = new Set<number>();
    for (let i = 0; i < 20_000 && h.lastTv()!.phase !== "final"; i++) {
      const s = h.lastTv()!;
      if (s.phase === "play" && s.pad.mode === "single" && !seen.has(s.index)) {
        seen.add(s.index);
        trap(h, "p2");
      }
      if (!h.skip()) h.advance(100);
    }
    const f = h.lastTv()!;
    if (f.phase !== "final") throw new Error("final erwartet");
    expect(f.awards.find((a) => a.id === "falle")).toMatchObject({ playerIds: ["p2"], value: seen.size });
    expect(h.lastView("p2")).toMatchObject({ phase: "final", awards: ["falle"], traps: seen.size });
  });
});

describe("Einstellungen und Eingaben", () => {
  it("Standardwerte und Grenzen", () => {
    expect(parseRfSettings({})).toEqual({ tasks: 15, tempo: "normal", penalty: true });
    expect(parseRfSettings({ tasks: 99, tempo: "warp", penalty: "aus" })).toEqual({ tasks: 30, tempo: "normal", penalty: false });
  });
  it("ungültige Eingaben werden abgewiesen", () => {
    expect(RfInputSchema.safeParse({ type: "tap", n: 0, id: 3 }).success).toBe(true);
    for (const bad of [{ type: "tap", n: 0, id: -1 }, { type: "tap", id: 1 }, { type: "nix" }, { type: "seen", ids: { "1": [1] } }]) {
      expect(RfInputSchema.safeParse(bad).success).toBe(false);
    }
  });
});
