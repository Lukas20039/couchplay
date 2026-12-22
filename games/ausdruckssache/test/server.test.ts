// Spielablauf über createTestHarness (fester Seed, virtuelle Uhr).
import { createTestHarness, type GameHarness } from "@couchplay/game-sdk/testing";
import type { SettingsValues } from "@couchplay/protocol";
import { describe, expect, it } from "vitest";
import game, { bonusSeconds } from "../src/server/index.js";
import { curtainOpen, FINALE, SKIPS_PER_TURN, TIMING, type AsPlayerView, type AsResultData, type AsTvState, type Kind } from "../src/shared.js";

type H = GameHarness<AsTvState, AsPlayerView>;
type Tv<P extends AsTvState["phase"]> = Extract<AsTvState, { phase: P }>;
type Performing = Extract<AsPlayerView, { phase: "play"; role: "perform" }>;

const setup = (players = 4, settings: SettingsValues = {}, seed = 7): H => createTestHarness<AsTvState, AsPlayerView>(game, { players, settings, seed });
const tv = <P extends AsTvState["phase"]>(h: H, phase: P): Tv<P> => {
  const s = h.lastTv()!;
  if (s.phase !== phase) throw new Error(`Phase ${s.phase} statt ${phase}`);
  return s as Tv<P>;
};
const performerOf = (h: H): string => (h.lastTv() as Tv<"play">).performer.id;
const pv = (h: H): Performing => h.lastView(performerOf(h)) as Performing;
const byRole = (h: H, role: string): string[] => h.players.map((p) => p.id).filter((id) => (h.lastView(id) as { role?: string }).role === role);
const teamOf = (h: H, id: string) => h.lastTv()!.players.find((p) => p.id === id)!.team;
const score = (h: H, side: string): number => h.lastTv()!.sides.find((s) => s.id === side)!.score;

/** Bis zum nächsten Auftritt vorspulen und Schwierigkeit wählen. */
function begin(h: H, level = 1): string {
  while (h.lastTv()!.phase !== "choose") {
    if (h.lastTv()!.phase === "final") throw new Error("schon final");
    h.advance(1000);
  }
  h.input(performerOf(h), { type: "level", level });
  tv(h, "ready");
  h.advance(TIMING.readyMs);
  tv(h, "play");
  return performerOf(h);
}
const solve = (h: H, by?: string) => h.input(performerOf(h), { type: "correct", n: pv(h).term.n, ...(by ? { by } : {}) });
const endTurn = (h: H) => {
  while (h.lastTv()!.phase === "play") h.advance(1000);
};

describe("Teams", () => {
  it("lost gleichmäßig aus, wechselt ab und gibt beiden Teams gleich viele Auftritte derselben Art", () => {
    for (const n of [4, 5, 6, 7, 8]) {
      const h = setup(n, { rounds: 2 }, n);
      const sizes = tv(h, "intro").sides.map((s) => s.members.length);
      expect(Math.abs(sizes[0]! - sizes[1]!)).toBeLessThanOrEqual(1);
      expect(h.lastTv()!.total).toBe(4 * Math.ceil(n / 2));
      const turns: Array<{ id: string; team: number; kind: Kind }> = [];
      h.advance(TIMING.introMs);
      while (h.lastTv()!.phase !== "final") {
        const id = begin(h);
        turns.push({ id, team: teamOf(h, id)!, kind: tv(h, "play").kind });
        endTurn(h);
        h.advance(TIMING.summaryMs);
      }
      expect(turns).toHaveLength(4 * Math.ceil(n / 2));
      for (let i = 0; i < turns.length; i += 2) {
        expect(turns[i]!.team).not.toBe(turns[i + 1]!.team);
        expect(turns[i]!.kind).toBe(turns[i + 1]!.kind);
      }
      // Jede Person ist mindestens `rounds` Mal dran.
      for (const p of h.players) expect(turns.filter((x) => x.id === p.id).length).toBeGreaterThanOrEqual(2);
      // Arten ausgewogen.
      const counts = ["explain", "draw", "mime"].map((k) => turns.filter((x) => x.kind === k).length);
      expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(2);
      expect(h.crash).toBeNull();
    }
  });

  it("Schwierigkeit = Punkte je Begriff; der laufende Begriff steht nie am TV oder auf fremden Handys", () => {
    const h = setup(4, { kinds: ["mime"] });
    h.advance(TIMING.introMs);
    const me = begin(h, 3);
    const side = `team${teamOf(h, me)}`;
    const words: string[] = [];
    for (let i = 0; i < 4; i++) {
      const { word } = pv(h).term;
      expect(JSON.stringify(h.lastTv())).not.toContain(`"${word}"`);
      for (const p of h.players) if (p.id !== me) expect(JSON.stringify(h.lastView(p.id))).not.toContain(`"${word}"`);
      words.unshift(word);
      solve(h);
    }
    expect(tv(h, "play").solved.map((s) => s.word)).toEqual(words);
    expect(score(h, side)).toBe(12);
    expect(new Set(words).size).toBe(4);
    endTurn(h);
    const sum = tv(h, "summary");
    expect(sum.gained).toBe(12);
    expect(sum.entries.at(-1)!.status).toBe("open");
  });

  it("„Weiter“ ist begrenzt, Doppeltipps und fremde Eingaben zählen nicht", () => {
    const h = setup(4, { kinds: ["mime"] });
    h.advance(TIMING.introMs);
    const me = begin(h, 1);
    const n = pv(h).term.n;
    h.input(me, { type: "correct", n });
    h.input(me, { type: "correct", n });
    h.input(h.players.find((p) => p.id !== me)!.id, { type: "correct", n: n + 1 });
    expect(tv(h, "play").solved).toHaveLength(1);
    for (let i = 0; i < SKIPS_PER_TURN + 2; i++) h.input(me, { type: "skip", n: pv(h).term.n });
    expect(pv(h).term.n).toBe(n + 1 + SKIPS_PER_TURN);
    expect(tv(h, "play").skipsLeft).toBe(0);
  });

  it("Zeitablauf bei der Schwierigkeit: es wird leicht", () => {
    const h = setup(4);
    h.advance(TIMING.introMs + TIMING.chooseMs);
    expect(tv(h, "ready").level).toBe(1);
  });
});

describe("Aufpasser", () => {
  it("genau ein Gegner sieht Begriff und verbotene Wörter und kann Verstöße melden, auch kurz danach noch", () => {
    const h = setup(6, { kinds: ["explain"] });
    h.advance(TIMING.introMs);
    const me = begin(h, 2);
    const side = `team${teamOf(h, me)}`;
    const dogs = byRole(h, "watchdog");
    expect(dogs).toHaveLength(1);
    expect(teamOf(h, dogs[0]!)).not.toBe(teamOf(h, me));
    expect(tv(h, "play").watchdog!.id).toBe(dogs[0]);
    const dv = h.lastView(dogs[0]!) as Extract<AsPlayerView, { role: "watchdog"; phase: "play" }>;
    expect(dv.term).toEqual(pv(h).term);
    expect(dv.term.forbidden).toHaveLength(3);

    // Laufenden Begriff melden: weg, ohne Punkte und ohne „Weiter“ zu verbrauchen.
    const n = pv(h).term.n;
    h.input(byRole(h, "guess")[0]!, { type: "report", n });
    expect(pv(h).term.n).toBe(n);
    h.input(dogs[0]!, { type: "report", n });
    expect(pv(h).term.n).toBe(n + 1);
    expect(tv(h, "play")).toMatchObject({ violations: 1, skipsLeft: SKIPS_PER_TURN });
    expect(score(h, side)).toBe(0);

    // Eben gewerteten Begriff nachträglich beanstanden.
    solve(h);
    expect(score(h, side)).toBe(2);
    h.input(dogs[0]!, { type: "report", n: n + 1 });
    expect(score(h, side)).toBe(0);
    expect(tv(h, "play").solved).toEqual([]);
    // Nach Ablauf der Frist nicht mehr.
    solve(h);
    h.advance(TIMING.reportWindowMs);
    h.input(dogs[0]!, { type: "report", n: n + 2 });
    expect(score(h, side)).toBe(2);
  });

  it("fällt der Aufpasser aus, übernimmt jemand anderer aus seinem Team", () => {
    const h = setup(4, { kinds: ["explain"] });
    h.advance(TIMING.introMs);
    begin(h);
    const [dog] = byRole(h, "watchdog");
    h.setConnected(dog!, false);
    const next = tv(h, "play").watchdog!.id;
    expect(next).not.toBe(dog);
    expect(teamOf(h, next)).toBe(teamOf(h, dog!));
    h.setConnected(next, false);
    expect(tv(h, "play").watchdog).toBeNull();
    h.setConnected(dog!, true);
    expect(tv(h, "play").watchdog!.id).toBe(dog);
  });

  it("Zeichnen und Vorspielen brauchen keinen Aufpasser", () => {
    const h = setup(4, { kinds: ["draw"] });
    h.advance(TIMING.introMs);
    begin(h);
    expect(tv(h, "play").watchdog).toBeNull();
    expect(pv(h).term.forbidden).toEqual([]);
  });
});

describe("Zeichnen", () => {
  it("Striche gehen gedrosselt an den TV, nach jedem Begriff ist das Blatt leer, alte Striche verfallen", () => {
    const h = setup(4, { kinds: ["draw"] });
    h.advance(TIMING.introMs);
    const me = begin(h);
    const n = pv(h).term.n;
    const stroke = (id: number, no = n) => ({ type: "stroke", n: no, id, color: 0, size: 1, points: [10, 10, 500, 500] });
    h.input(me, stroke(1));
    h.input(me, { type: "fill", n, id: 2, color: 3, x: 900, y: 100 });
    h.advance(200);
    expect(tv(h, "play").strokes).toHaveLength(2);
    h.input(me, { type: "undo", n });
    h.advance(200);
    expect(tv(h, "play").strokes).toHaveLength(1);
    // Reconnect: Der Zeichner bekommt sein Blatt wieder.
    h.setConnected(me, false);
    h.setConnected(me, true);
    expect(pv(h).strokes).toHaveLength(1);
    const rev = tv(h, "play").rev;
    solve(h);
    expect(tv(h, "play").strokes).toEqual([]);
    expect(tv(h, "play").rev).toBeGreaterThan(rev);
    h.input(me, stroke(5));
    h.advance(200);
    expect(tv(h, "play").strokes).toEqual([]);
    h.input(byRole(h, "guess")[0]!, stroke(6, n + 1));
    h.advance(200);
    expect(tv(h, "play").strokes).toEqual([]);
  });
});

describe("Finale", () => {
  it("wer führt, beginnt; Rückstand bringt Zeit; Punkte zählen doppelt; die Letzten können noch gewinnen", () => {
    const h = setup(4, { rounds: 1, kinds: ["mime"] });
    h.advance(TIMING.introMs);
    const leader = `team${teamOf(h, begin(h, 3))}`;
    for (let i = 0; i < 5; i++) solve(h);
    endTurn(h);
    begin(h);
    expect(tv(h, "play").finale).toBe(false);
    endTurn(h);

    begin(h, 1);
    let s = tv(h, "play");
    expect(s).toMatchObject({ finale: true, factor: FINALE.factor, bonusSeconds: 0, sideId: leader, durationMs: 60_000 });
    solve(h);
    expect(score(h, leader)).toBe(17);
    endTurn(h);

    begin(h, 3);
    s = tv(h, "play");
    expect(s.sideId).not.toBe(leader);
    expect(s).toMatchObject({ bonusSeconds: 17, durationMs: 77_000 });
    for (let i = 0; i < 3; i++) solve(h);
    expect(score(h, s.sideId)).toBe(18);
    endTurn(h);
    h.advance(TIMING.summaryMs + TIMING.finalMs);

    const { ranking, data } = h.results!;
    const winners = (data as AsResultData).players.filter((p) => `team${p.team}` === s.sideId).map((p) => p.id);
    // Teammitglieder teilen sich Rang und Punkte.
    for (const r of ranking) expect(r).toMatchObject(winners.includes(r.playerId) ? { rank: 1, score: 18 } : { rank: 2, score: 17 });
  });

  it("Aufholzeit ist gedeckelt, der Vorhang öffnet sich stetig", () => {
    expect([-3, 0, 5, 50].map(bonusSeconds)).toEqual([0, 0, 5, FINALE.maxBonusSeconds]);
    expect(curtainOpen(0, 40)).toBe(0);
    expect(curtainOpen(10, 40)).toBeLessThan(curtainOpen(20, 40));
    expect(curtainOpen(500, 40)).toBeLessThanOrEqual(1);
  });

  it("Gleichstand: alle auf Platz 1", () => {
    const h = setup(4, { rounds: 1 });
    while (!h.results) h.advance(1000);
    expect(h.results.ranking.map((r) => r.rank)).toEqual([1, 1, 1, 1]);
  });
});

describe("Jeder gegen jeden", () => {
  it("gilt bei 3 Personen immer; Darsteller und Ratende bekommen Punkte", () => {
    const h = setup(3, { mode: "teams", kinds: ["explain"], rounds: 1 });
    expect(h.lastTv()!.mode).toBe("solo");
    expect(h.lastTv()!.total).toBe(3);
    h.advance(TIMING.introMs);
    const me = begin(h, 2);
    const other = h.players.find((p) => p.id !== me)!.id;
    expect(pv(h).guessers!.map((g) => g.id)).not.toContain(me);
    expect(byRole(h, "watchdog")).toEqual([]);
    solve(h); // ohne Angabe, wer es war: zählt nicht
    solve(h, me);
    solve(h, "px");
    expect(tv(h, "play").solved).toEqual([]);
    solve(h, other);
    expect(score(h, me)).toBe(2);
    expect(score(h, other)).toBe(2);
    expect(tv(h, "play").solved[0]!.by!.id).toBe(other);
  });

  it("per Einstellung auch mit mehr Leuten; in der letzten Runde kommt der Letzte zum Schluss und alles zählt doppelt", () => {
    const h = setup(5, { mode: "solo", rounds: 2, kinds: ["mime"] });
    expect(h.lastTv()!.total).toBe(10);
    h.advance(TIMING.introMs);
    const first: string[] = [];
    for (let i = 0; i < 5; i++) {
      const me = begin(h, 1);
      expect(tv(h, "play").factor).toBe(1);
      first.push(me);
      for (let k = 0; k < i; k++) solve(h, first[0] === me ? undefined : first[0]);
      endTurn(h);
    }
    expect(new Set(first).size).toBe(5);
    let prev = Infinity;
    const second: string[] = [];
    for (let i = 0; i < 5; i++) {
      const me = begin(h, 1);
      expect(tv(h, "play")).toMatchObject({ finale: true, factor: 2 });
      expect(score(h, me)).toBeLessThanOrEqual(prev);
      prev = score(h, me);
      second.push(me);
      endTurn(h);
    }
    expect(new Set(second).size).toBe(5);
    h.advance(TIMING.summaryMs);
    tv(h, "final");
  });
});

describe("Verlassen und Verbindungsabbruch", () => {
  it("Darsteller geht während des Auftritts: Auftritt endet, Punkte bleiben", () => {
    const h = setup(6, { kinds: ["mime"] });
    h.advance(TIMING.introMs);
    const me = begin(h, 2);
    const side = `team${teamOf(h, me)}`;
    solve(h);
    h.leave(me);
    expect(tv(h, "summary")).toMatchObject({ reason: "left", gained: 2 });
    h.advance(TIMING.summaryMs);
    expect(performerOf(h)).not.toBe(me);
    expect(score(h, side)).toBe(2);
  });

  it("Darsteller geht vor dem Auftritt: jemand anderer aus dem Team springt ein", () => {
    const h = setup(6);
    h.advance(TIMING.introMs);
    const me = performerOf(h);
    const team = teamOf(h, me);
    h.leave(me);
    expect(tv(h, "choose").turn).toBe(0);
    expect(performerOf(h)).not.toBe(me);
    expect(teamOf(h, performerOf(h))).toBe(team);
  });

  it("Darsteller ist offline und wählt nicht: Teamkollege übernimmt", () => {
    const h = setup(4);
    h.advance(TIMING.introMs);
    const me = performerOf(h);
    const team = teamOf(h, me);
    h.setConnected(me, false);
    h.advance(TIMING.chooseMs);
    expect(tv(h, "choose").turn).toBe(0);
    expect(performerOf(h)).not.toBe(me);
    expect(teamOf(h, performerOf(h))).toBe(team);
  });

  it("Team mit nur einer Person bekommt Verstärkung aus dem größeren Team", () => {
    const h = setup(5);
    const small = tv(h, "intro").sides.find((s) => s.members.length === 2)!;
    h.leave(small.members[0]!);
    h.advance(TIMING.introMs);
    const s = tv(h, "choose");
    expect(s.change).toMatchObject({ type: "moved", team: small.team });
    expect(s.sides.map((x) => x.members.filter((id) => !s.players.find((p) => p.id === id)!.left).length)).toEqual([2, 2]);
  });

  it("zu dritt übrig: jeder gegen jeden mit dem bisherigen Punktestand und einer Finalrunde", () => {
    const h = setup(4, { kinds: ["mime"] });
    h.advance(TIMING.introMs);
    const me = begin(h, 3);
    const team = teamOf(h, me);
    solve(h);
    h.leave(h.players.find((p) => teamOf(h, p.id) !== team)!.id);
    expect(tv(h, "play").mode).toBe("teams");
    endTurn(h);
    h.advance(TIMING.summaryMs);
    const s = tv(h, "choose");
    expect(s).toMatchObject({ mode: "solo", change: { type: "solo" }, finale: true, factor: 2 });
    expect(s.total - s.turn).toBe(3);
    expect(score(h, me)).toBe(3);
    while (!h.results) h.advance(1000);
    expect(h.results.ranking).toHaveLength(4);
    expect(h.crash).toBeNull();
  });

  it("weniger als drei Personen: Finale und Ergebnis", () => {
    const h = setup(3);
    h.advance(TIMING.introMs);
    begin(h);
    h.leave(h.players[0]!.id);
    tv(h, "final");
    h.leave(h.players[1]!.id);
    h.advance(TIMING.finalMs);
    expect(h.results!.ranking).toHaveLength(3);
  });

  it("übersteht zufälliges Kommen und Gehen in jeder Phase", () => {
    for (let seed = 1; seed <= 150; seed++) {
      const n = 3 + (seed % 6);
      const h = setup(n, { mode: seed % 3 === 0 ? "solo" : "teams", rounds: 1 + (seed % 2), turnSeconds: 45 }, seed);
      // Kleiner eigener Zufall, damit der Test reproduzierbar bleibt.
      let x = seed * 7919;
      const rnd = (k: number): number => (x = (x * 48271) % 2147483647) % k;
      for (let step = 0; step < 3000 && !h.results; step++) {
        const p = h.players[rnd(n)]!.id;
        const s = h.lastTv()!;
        const roll = rnd(60);
        if (roll === 0) h.leave(p);
        else if (roll < 4) h.setConnected(p, rnd(2) === 0);
        else if (roll < 14 && s.phase === "choose") h.input(s.performer.id, { type: "level", level: 1 + rnd(3) });
        else if (roll < 30 && s.phase === "play") {
          const v = h.lastView(s.performer.id) as Performing;
          if (v.phase === "play") h.input(s.performer.id, { type: "correct", n: v.term.n, by: p });
        } else if (roll < 34 && s.phase === "play" && s.watchdog) h.input(s.watchdog.id, { type: "report", n: s.solved[0]?.n ?? 1 });
        else h.advance(1500);
        if (h.crash) throw h.crash;
      }
      expect(h.results, `Seed ${seed}`).not.toBeNull();
      for (const r of h.results!.ranking) expect(r.score).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("Gedächtnis", () => {
  it("bevorzugt Begriffe, die niemand kennt", () => {
    const h = setup(4, { kinds: ["mime"] });
    const all: string[] = [];
    h.advance(TIMING.introMs);
    begin(h);
    for (let i = 0; i < 20; i++) {
      all.push(pv(h).term.id);
      solve(h);
    }
    // Gleicher Seed, aber ein Handy kennt diese Begriffe schon.
    const h2 = setup(4, { kinds: ["mime"] });
    const ids: Record<string, number[]> = {};
    for (const id of all) (ids[id.slice(0, 3)] ??= []).push(Number(id.slice(4)));
    expect(h2.input("p1", { type: "seen", ids }).ok).toBe(true);
    h2.advance(TIMING.introMs);
    begin(h2);
    for (let i = 0; i < 20; i++) {
      expect(all).not.toContain(pv(h2).term.id);
      solve(h2);
    }
  });
});
