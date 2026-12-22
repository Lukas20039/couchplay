// @vitest-environment happy-dom
// Rauchtest der Views mit echten Zuständen aus der Serverlogik.
import type { ControllerViewApi, TvViewApi } from "@couchplay/game-sdk/client";
import { createTestHarness } from "@couchplay/game-sdk/testing";
import { describe, expect, it, vi } from "vitest";
import controllerView from "../src/controller/index.js";
import game from "../src/server/index.js";
import { TIMING, type KpPlayerView, type KpTvState } from "../src/shared.js";
import tvView from "../src/tv/index.js";

const flush = (ms = 30) => new Promise((r) => setTimeout(r, ms));
const harness = () => createTestHarness<KpTvState, KpPlayerView>(game, { players: 3 });
type H = ReturnType<typeof harness>;
const base = { gameId: "kritzelpost", settings: {}, getPlayers: () => [], getGamePlayerIds: () => ["p1", "p2", "p3"] };
const one = <T extends HTMLElement>(el: HTMLElement, id: string) => el.querySelector<T>(`[data-testid=${id}]`);

function phone(h: H, playerId: string) {
  const sendInput = vi.fn((data: unknown) => void h.input(playerId, data));
  const el = document.createElement("div");
  document.body.appendChild(el);
  const v = controllerView();
  v.mount(el, { ...base, serverNow: () => h.clock.now(), kind: "controller", playerId, isHost: () => false, sendInput, vibrate: vi.fn() } satisfies ControllerViewApi);
  const sync = async () => {
    v.update(h.lastView(playerId)!);
    await flush();
  };
  return { el, v, sendInput, sync };
}

describe("Views", () => {
  it("Handy: Idee holen, einwerfen, zeichnen, beschreiben, stempeln; TV zeigt Aufgabe, Karten, Stempel, Finale", async () => {
    const h = harness();
    const tvEl = document.createElement("div");
    const tv = tvView();
    tv.mount(tvEl, { ...base, serverNow: () => h.clock.now(), kind: "tv" } satisfies TvViewApi);
    tv.update(h.lastTv()!);
    expect(tvEl.textContent).toContain("Stille Post mit Stift");
    h.advance(TIMING.introMs);
    tv.update(h.lastTv()!);
    expect(one(tvEl, "kp-task")?.textContent).toBe("Schreibt einen Satz!");

    const p = phone(h, "p1");
    await p.sync();
    expect(one<HTMLButtonElement>(p.el, "kp-send")!.disabled).toBe(true);
    one(p.el, "kp-idea")!.click();
    await flush();
    expect(one<HTMLTextAreaElement>(p.el, "kp-text")!.value).not.toBe("");
    one(p.el, "kp-send")!.click();
    await p.sync();
    expect(one(p.el, "kp-sent")).not.toBeNull();
    for (const id of ["p2", "p3"]) h.input(id, { type: "text", text: `Satz ${id}` });

    await p.sync();
    expect(one(p.el, "kp-order")?.textContent).toMatch(/Satz p[23]/);
    expect(one<HTMLButtonElement>(p.el, "kp-done")!.disabled).toBe(true);
    for (const id of ["p1", "p2", "p3"]) {
      h.input(id, { type: "stroke", id: 1, color: 2, size: 1, points: [1, 1, 900, 900] });
      h.input(id, { type: "done" });
    }
    await p.sync();
    expect(one(p.el, "kp-look")).not.toBeNull();
    for (const id of ["p1", "p2", "p3"]) h.input(id, { type: "text", text: `Bild ${id}` });

    while (h.lastTv()!.phase === "deliver") {
      tv.update(h.lastTv()!);
      h.skip();
    }
    tv.update(h.lastTv()!);
    expect(one(tvEl, "kp-cards")?.children).toHaveLength(3);
    await p.sync();
    const button = p.el.querySelector<HTMLButtonElement>("[data-testid^=kp-vote-]")!;
    const step = button.dataset.testid!.slice(-1);
    button.click();
    await p.sync();
    expect(one(p.el, "kp-voted")).not.toBeNull();
    h.advance(TIMING.voteMs);
    tv.update(h.lastTv()!);
    expect(one(tvEl, `kp-stamp-${step}`)?.textContent).toBe("1 Stempel");
    while (h.lastTv()!.phase !== "final") h.skip() || h.advance(TIMING.voteMs);
    tv.update(h.lastTv()!);
    expect(one(tvEl, "kp-final")?.children).toHaveLength(3);
    tv.unmount();
    p.v.unmount();
  });

  it("Zeit um: Entwurf wird automatisch eingeworfen", async () => {
    const h = harness();
    h.advance(TIMING.introMs);
    const p = phone(h, "p2");
    await p.sync();
    const area = one<HTMLTextAreaElement>(p.el, "kp-text")!;
    area.value = "halb fertig";
    area.dispatchEvent(new Event("input", { bubbles: true }));
    h.advance(45_100);
    await flush(400);
    expect(p.sendInput).toHaveBeenCalledWith({ type: "text", text: "halb fertig" });
    p.v.unmount();
  });
});
