// @vitest-environment happy-dom
// Rauchtest der Views mit echten Zuständen aus der Serverlogik.
import type { ControllerViewApi, TvViewApi } from "@couchplay/game-sdk/client";
import { createTestHarness, type GameHarness } from "@couchplay/game-sdk/testing";
import type { SettingsValues } from "@couchplay/protocol";
import { describe, expect, it, vi } from "vitest";
import controllerView from "../src/controller/index.js";
import { SEEN_STORAGE_KEY } from "../src/seen.js";
import game from "../src/server/index.js";
import { TIMING, type AsPlayerView, type AsTvState } from "../src/shared.js";
import tvView from "../src/tv/index.js";

type H = GameHarness<AsTvState, AsPlayerView>;
const flush = (ms = 30) => new Promise((r) => setTimeout(r, ms));
const harness = (players: number, settings: SettingsValues): H => createTestHarness<AsTvState, AsPlayerView>(game, { players, settings });
const base = (h: H) => ({
  gameId: "ausdruckssache",
  settings: {},
  getPlayers: () => [],
  getGamePlayerIds: () => h.players.map((p) => p.id),
  serverNow: () => h.clock.now(),
});
const performerOf = (h: H): string => (h.lastTv() as { performer: { id: string } }).performer.id;
const q = <T extends HTMLElement = HTMLElement>(el: HTMLElement, id: string) => el.querySelector<T>(`[data-testid=${id}]`);

function mountTv(h: H) {
  const el = document.createElement("div");
  const v = tvView();
  v.mount(el, { ...base(h), kind: "tv" } satisfies TvViewApi);
  v.update(h.lastTv()!);
  return { el, v, sync: () => v.update(h.lastTv()!) };
}

/** Controller, dessen Eingaben direkt an die Serverlogik gehen. */
function mountController(h: H, playerId: string) {
  const el = document.createElement("div");
  document.body.appendChild(el);
  const v = controllerView();
  const sendInput = vi.fn((input: unknown) => {
    expect(h.input(playerId, input).ok).toBe(true);
  });
  v.mount(el, { ...base(h), kind: "controller", playerId, isHost: () => false, sendInput, vibrate: vi.fn() } satisfies ControllerViewApi);
  v.update(h.lastView(playerId)!);
  const sync = async () => {
    v.update(h.lastView(playerId)!);
    await flush();
  };
  return { el, v, sendInput, sync };
}

describe("TV", () => {
  it("Teams im Intro, Ansage, Auftritt mit erratenen Begriffen, Zusammenfassung, Finale", () => {
    const h = harness(5, { kinds: ["mime"], rounds: 1 });
    const { el, sync } = mountTv(h);
    expect(q(el, "as-teams")!.textContent).toContain("Team Loge");
    expect(el.querySelectorAll(".as-team li")).toHaveLength(5);
    h.advance(TIMING.introMs);
    sync();
    const me = performerOf(h);
    expect(q(el, "as-performer")!.textContent).toContain("nächsten Auftritt");
    h.input(me, { type: "level", level: 2 });
    h.advance(TIMING.readyMs);
    sync();
    const { term } = h.lastView(me) as { term: { n: number; word: string } };
    expect(q(el, "as-solved")!.textContent).not.toContain(term.word);
    h.input(me, { type: "correct", n: term.n });
    sync();
    expect(q(el, "as-solved")!.textContent).toContain(term.word);
    expect(q(el, `as-score-${(h.lastTv() as { sideId: string }).sideId}`)!.textContent).toBe("2");
    h.advance(60_000);
    sync();
    expect(q(el, "as-entries")!.querySelectorAll("li")).toHaveLength(2);
    while (h.lastTv()!.phase !== "final") h.advance(1000);
    sync();
    expect(q(el, "as-winner")!.textContent).toMatch(/Team (Loge|Balkon) gewinnt!/);
  });
});

describe("Controller", () => {
  it("Darsteller: Schwierigkeit, „Erraten!“, „Weiter“; danach merkt sich das Handy die Begriffe", async () => {
    const h = harness(4, { kinds: ["explain"] });
    h.advance(TIMING.introMs);
    const me = performerOf(h);
    const { el, v, sendInput, sync } = mountController(h, me);
    await flush();
    q(el, "as-level-3")!.click();
    h.advance(TIMING.readyMs);
    await sync();
    const word = q(el, "as-word")!.textContent;
    expect(q(el, "as-forbidden")!.querySelectorAll("li")).toHaveLength(3);
    q(el, "as-correct")!.click();
    await flush();
    // Zweiter Tipp vor der Antwort des Servers geht nicht raus.
    q(el, "as-correct")!.click();
    await sync();
    expect(q(el, "as-word")!.textContent).not.toBe(word);
    q(el, "as-skip")!.click();
    await sync();
    expect(sendInput.mock.calls.map(([i]) => (i as { type: string }).type)).toEqual(["seen", "level", "correct", "skip"]);
    expect(q(el, "as-skip")!.textContent).toContain("noch 2×");
    h.advance(60_000);
    await sync();
    expect(q(el, "as-summary")!.textContent).toContain(word);
    expect(JSON.parse(localStorage.getItem(SEEN_STORAGE_KEY)!)).toHaveLength(3);
    v.unmount();
  });

  it("Aufpasser meldet einen Verstoß, der Darsteller sieht es", async () => {
    const h = harness(4, { kinds: ["explain"] });
    h.advance(TIMING.introMs);
    const me = performerOf(h);
    h.input(me, { type: "level", level: 1 });
    h.advance(TIMING.readyMs);
    const dog = (h.lastTv() as { watchdog: { id: string } }).watchdog.id;
    const a = mountController(h, dog);
    const b = mountController(h, me);
    await flush();
    expect(q(a.el, "as-word")!.textContent).toBe(q(b.el, "as-word")!.textContent);
    q(a.el, "as-report")!.click();
    await b.sync();
    expect(q(b.el, "as-flash")).not.toBeNull();
    h.input(me, { type: "correct", n: (h.lastView(me) as { term: { n: number } }).term.n });
    await a.sync();
    q(a.el, "as-report-last")!.click();
    expect(h.lastTv()).toMatchObject({ violations: 2, solved: [] });
    a.v.unmount();
    b.v.unmount();
  });

  it("jeder gegen jeden: nach „Erraten!“ die Person antippen", async () => {
    const h = harness(3, { kinds: ["mime"] });
    h.advance(TIMING.introMs);
    const me = performerOf(h);
    const { el, v, sync } = mountController(h, me);
    await flush();
    q(el, "as-level-1")!.click();
    h.advance(TIMING.readyMs);
    await sync();
    q(el, "as-correct")!.click();
    await flush();
    expect(el.querySelectorAll(".as-person")).toHaveLength(2);
    const other = h.players.find((p) => p.id !== me)!.id;
    q(el, `as-by-${other}`)!.click();
    await sync();
    expect(q(el, "as-ask")).toBeNull();
    expect(q(el, "as-myscore")!.textContent).toBe("1 Punkt");
    v.unmount();
  });

  it("Zeichnen: Striche gehen mit Blattnummer raus, nach „Erraten!“ ist das Blatt neu und das Werkzeug bleibt", async () => {
    const h = harness(4, { kinds: ["draw"] });
    h.advance(TIMING.introMs);
    const me = performerOf(h);
    h.input(me, { type: "level", level: 1 });
    h.advance(TIMING.readyMs);
    const { el, v, sync } = mountController(h, me);
    await flush();
    const fire = (type: string, x: number, y: number) =>
      q(el, "as-pad")!.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 1, isPrimary: true, bubbles: true }));
    q(el, "as-quick-2")!.click();
    q(el, "as-tool-rect")!.click();
    await flush();
    fire("pointerdown", 0.1, 0.1);
    fire("pointermove", 0.5, 0.5);
    fire("pointerup", 0.9, 0.8);
    await flush(200);
    h.advance(200);
    expect((h.lastTv() as { strokes: unknown[] }).strokes).toMatchObject([{ color: 2 }]);
    q(el, "as-correct")!.click();
    await sync();
    expect(h.lastTv()).toMatchObject({ strokes: [] });
    expect(q(el, "as-tool-rect")!.getAttribute("aria-pressed")).toBe("true");
    expect(q(el, "as-quick-2")!.getAttribute("aria-pressed")).toBe("true");
    v.unmount();
  });
});
