// @vitest-environment happy-dom
// Rauchtest der Views mit echten Zuständen aus der Serverlogik.
import type { ControllerViewApi, TvViewApi } from "@couchplay/game-sdk/client";
import { createTestHarness, type GameHarness } from "@couchplay/game-sdk/testing";
import { describe, expect, it, vi } from "vitest";
import type { KindId } from "../src/constants.js";
import controllerView from "../src/controller/index.js";
import game from "../src/server/index.js";
import type { RfPlayerView, RfTvState } from "../src/shared.js";
import tvView from "../src/tv/index.js";
import { solve, trap } from "./solver.js";

type H = GameHarness<RfTvState, RfPlayerView>;
const flush = () => new Promise((r) => setTimeout(r, 30));
const harness = (players = 3): H => createTestHarness<RfTvState, RfPlayerView>(game, { players, settings: { tasks: 30 } });
const api = (h: H) => ({
  gameId: "reingefallen",
  settings: {},
  getPlayers: () => h.players.map((p, i) => ({ ...p, connected: true, isHost: i === 0 })),
  getGamePlayerIds: () => h.players.map((p) => p.id),
  serverNow: () => h.clock.now(),
});
function toPlay(h: H, kind?: KindId): void {
  for (let i = 0; i < 20_000; i++) {
    const s = h.lastTv()!;
    if (s.phase === "play" && (!kind || s.kind === kind)) return;
    if (s.phase === "final") throw new Error(`${kind} kam nicht vor`);
    if (!h.skip()) h.advance(100);
  }
}
function mountTv(h: H) {
  const el = document.createElement("div");
  const v = tvView();
  v.mount(el, { ...api(h), kind: "tv" } satisfies TvViewApi);
  return { el, v, q: (id: string) => el.querySelector(`[data-testid=${id}]`) };
}
function mountPhone(h: H, playerId = "p1") {
  const sent = vi.fn();
  const el = document.createElement("div");
  const v = controllerView();
  v.mount(el, { ...api(h), kind: "controller", playerId, isHost: () => false, sendInput: sent, vibrate: vi.fn() } satisfies ControllerViewApi);
  const q = (id: string) => el.querySelector<HTMLButtonElement>(`[data-testid=${id}]`);
  return { el, v, q, sent, inputs: () => sent.mock.calls.map(([i]) => i as { type: string }).filter((i) => i.type !== "seen") };
}

describe("TV-View", () => {
  it("zeigt jeden Zustand einer ganzen Partie ohne Fehler und mit Inhalt", () => {
    const h = harness(3);
    const { el, v } = mountTv(h);
    const phases = new Set<string>();
    for (let i = 0; i < 20_000 && !h.results; i++) {
      const s = h.lastTv()!;
      phases.add(s.phase);
      v.update(s);
      expect(el.querySelector("[data-testid=rf-tv]")?.getAttribute("data-phase")).toBe(s.phase);
      expect(el.textContent!.length).toBeGreaterThan(10);
      expect(el.textContent).not.toMatch(/undefined|NaN|\[object/);
      if (!h.skip()) h.advance(500);
    }
    expect([...phases].sort()).toEqual(["final", "intro", "play", "ready", "reveal", "standings", "watch"]);
    v.unmount();
  });

  it("Aufgabe mit Fertig-Häkchen, Auflösung mit Lösung und Fangeisen nur bei Reingefallenen", () => {
    const h = harness(3);
    toPlay(h, "farbe");
    solve(h, "p1");
    const { el, v, q } = mountTv(h);
    v.update(h.lastTv()!);
    expect(q("rf-player-p1")?.getAttribute("data-done")).toBe("1");
    expect(q("rf-player-p2")?.getAttribute("data-done")).toBe("0");
    expect(el.textContent).toContain("1 von 3 fertig");
    // Farbe nie allein: Form am Wort und auf jedem Knopf.
    expect(el.querySelector(".rf-word__shape")?.textContent).toBeTruthy();
    expect(el.querySelectorAll(".rf-tile__shape")).toHaveLength(4);
    expect(el.querySelector(".is-right")).toBeNull();
    trap(h, "p2");
    solve(h, "p3");
    const r = h.lastTv()!;
    if (r.phase !== "reveal") throw new Error("reveal erwartet");
    v.update(r);
    expect(q("rf-answer")?.textContent).toBe(r.answer);
    expect(q("rf-result-p2")?.getAttribute("data-outcome")).toBe("trap");
    expect(q("rf-result-p2")?.querySelector(".rf-jaws")).toBeTruthy();
    expect(q("rf-result-p1")?.querySelector(".rf-jaws")).toBeNull();
    expect(el.querySelectorAll(".rf-tile.is-right")).toHaveLength(1);
    v.unmount();
  });
});

describe("Controller-View", () => {
  it("Auswahl: ein Tipp, dann gesperrt; Fangfrage wird gemerkt", async () => {
    const h = harness(2);
    toPlay(h, "fangfrage");
    const p = mountPhone(h);
    const view = h.lastView("p1")!;
    if (view.phase !== "play") throw new Error("play erwartet");
    p.v.update(view);
    await flush();
    expect(p.q("rf-instruction")?.textContent).toBe(view.instruction);
    p.q("rf-tile-1")!.click();
    await flush();
    expect(p.inputs()).toEqual([{ type: "tap", n: view.index, id: 1 }]);
    expect(p.q("rf-locked")?.textContent).toContain("Abgegeben!");
    expect(p.q("rf-tile-1")).toBeNull();
    expect(p.sent.mock.calls[0]![0]).toEqual({ type: "seen", ids: {} });
    expect(JSON.parse(localStorage.getItem("couchplay.reingefallen.seen")!)).toContain(view.questionId);
    p.v.onError?.("INVALID_INPUT", "");
    await flush();
    expect(p.q("rf-tile-1")).toBeTruthy();
    p.v.unmount();
  });

  it("Reihe: getippte Knöpfe werden sofort gesperrt", async () => {
    const h = harness(2);
    toPlay(h, "reihe");
    const p = mountPhone(h);
    p.v.update(h.lastView("p1")!);
    p.q("rf-tile-2")!.click();
    await flush();
    p.q("rf-tile-2")!.click();
    expect(p.q("rf-tile-2")!.disabled).toBe(true);
    expect(p.inputs()).toHaveLength(1);
    p.v.unmount();
  });

  it("Genau n-mal: jeder Tipp geht zum Server, Fertig und Zurücksetzen", async () => {
    const h = harness(2);
    toPlay(h, "tippen");
    const p = mountPhone(h);
    p.v.update(h.lastView("p1")!);
    await flush();
    for (let i = 0; i < 3; i++) p.q("rf-tile-0")!.click();
    p.q("rf-reset")!.click();
    p.q("rf-tile-0")!.click();
    p.q("rf-done")!.click();
    expect(p.inputs().map((i) => i.type)).toEqual(["tap", "tap", "tap", "reset", "tap", "done"]);
    p.v.unmount();
  });

  it("Auflösung am Handy: Reingefallen mit Fangeisen, Lösung und Erklärung", async () => {
    const h = harness(1);
    toPlay(h, "farbe");
    trap(h, "p1");
    const p = mountPhone(h);
    const view = h.lastView("p1")!;
    if (view.phase !== "reveal") throw new Error("reveal erwartet");
    p.v.update(view);
    await flush();
    const res = p.q("rf-result")!;
    expect(res.getAttribute("data-outcome")).toBe("trap");
    expect(res.textContent).toContain("Reingefallen!");
    expect(res.textContent).toContain(view.why);
    expect(res.querySelector(".rf-jaws")).toBeTruthy();
    p.v.unmount();
  });
});
