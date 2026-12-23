// @vitest-environment happy-dom
// Rauchtest der Views mit echten Zuständen aus der Serverlogik, inklusive Bedienung am Handy.
import type { ControllerViewApi, TvViewApi } from "@couchplay/game-sdk/client";
import { createTestHarness } from "@couchplay/game-sdk/testing";
import { beforeEach, describe, expect, it, vi } from "vitest";
import controllerView from "../src/controller/index.js";
import game from "../src/server/index.js";
import { TIMING, type ZmPlayerView, type ZmTvState } from "../src/shared.js";
import tvView, { spinIndex } from "../src/tv/index.js";

const flush = () => new Promise((r) => setTimeout(r, 30));
const harness = (hidden: string) => createTestHarness<ZmTvState, ZmPlayerView>(game, { players: 3, settings: { hidden, rounds: 3 } });
const api = (now: () => number) => ({
  gameId: "zweifelmuenze",
  settings: {},
  getPlayers: () => [],
  getGamePlayerIds: () => ["p1", "p2", "p3"],
  serverNow: now,
});
const q = (el: HTMLElement, id: string) => el.querySelector<HTMLButtonElement>(`[data-testid=${id}]`);

beforeEach(() => localStorage.clear());

it("Auslosung bleibt auf der gezogenen Person stehen", () => {
  for (let n = 2; n <= 8; n++) for (let i = 0; i < n; i++) expect(spinIndex(TIMING.drawSpinMs, n, i)).toBe(i);
});

describe("TV-View", () => {
  it("verdeckte Karte, Aufdecken, Ergebnis", () => {
    const h = harness("turn");
    const el = document.createElement("div");
    const v = tvView();
    v.mount(el, { ...api(() => 0), kind: "tv" } satisfies TvViewApi);
    v.update(h.lastTv()!);
    expect(el.textContent).toContain("Zweifelmünze");
    h.advance(TIMING.introMs);
    h.input("p1", { type: "answer", text: "Blaukraut" });
    h.input("p2", { type: "answer", text: "Hollerkoch" });
    h.input("p3", { type: "answer", text: null });
    v.update(h.lastTv()!);
    expect(q(el, "zm-draw-title")?.textContent).toContain("bleibt verdeckt");
    h.advance(TIMING.drawMs);
    h.input("p1", { type: "claim", claim: "sure" });
    v.update(h.lastTv()!);
    expect(q(el, "zm-card")?.textContent).toBe("???");
    expect(q(el, "zm-claim")?.textContent).toContain("ganz sicher");
    expect(el.textContent).toContain("Hollerkoch");
    h.input("p2", { type: "decide", doubt: true });
    h.input("p3", { type: "decide", doubt: false });
    v.update(h.lastTv()!);
    expect(q(el, "zm-card")?.textContent).toBe("Blaukraut");
    h.advance(TIMING.flipMs);
    v.update(h.lastTv()!);
    expect(q(el, "zm-card")?.textContent).toContain("FALSCH");
    expect(q(el, "zm-row-p2")?.textContent).toContain("+1");
    v.unmount();
  });
});

describe("Controller-View", () => {
  function phone(h: ReturnType<typeof harness>, id: string) {
    const el = document.createElement("div");
    document.body.appendChild(el);
    const sendInput = vi.fn((data: unknown) => void h.input(id, data));
    const v = controllerView();
    v.mount(el, { ...api(() => 0), kind: "controller", playerId: id, isHost: () => false, sendInput, vibrate: () => {} } satisfies ControllerViewApi);
    const sync = async () => {
      v.update(h.lastView(id)!);
      await flush();
    };
    return { el, sync, sendInput };
  }

  it("antworten, auswählen, bluffen, zweifeln", async () => {
    const h = harness("pick");
    const [a, b, c] = ["p1", "p2", "p3"].map((id) => phone(h, id)) as [ReturnType<typeof phone>, ReturnType<typeof phone>, ReturnType<typeof phone>];
    h.advance(TIMING.introMs);
    await a.sync();
    expect(q(a.el, "zm-submit")!.disabled).toBe(true);
    const input = a.el.querySelector<HTMLInputElement>("[data-testid=zm-input]")!;
    input.value = " Wien ";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await flush();
    q(a.el, "zm-submit")!.click();
    await a.sync();
    expect(a.sendInput).toHaveBeenLastCalledWith({ type: "answer", text: "Wien" });
    expect(q(a.el, "zm-locked")?.textContent).toContain("Wien");
    await b.sync();
    q(b.el, "zm-pass")!.click();
    h.input("p3", { type: "answer", text: "Graz" });
    await a.sync();
    q(a.el, "zm-pick-p2")!.click();
    h.advance(TIMING.drawMs);
    await b.sync();
    q(b.el, "zm-claim-sure")!.click();
    await b.sync();
    expect(q(b.el, "zm-claim-sure")!.getAttribute("aria-pressed")).toBe("true");
    await c.sync();
    expect(c.el.textContent).toContain("ganz sicher");
    q(c.el, "zm-doubt")!.click();
    await c.sync();
    expect(q(c.el, "zm-decided")).not.toBeNull();
    h.input("p1", { type: "decide", doubt: false });
    h.advance(TIMING.flipMs);
    await c.sync();
    expect(q(c.el, "zm-result")?.textContent).toContain("Gut gezweifelt");
    expect(JSON.parse(localStorage.getItem("couchplay.zweifelmuenze.seen")!)).toHaveLength(1);
  });
});
