// @vitest-environment happy-dom
// Rauchtest der Views mit echten Zuständen aus der Serverlogik, inklusive Bedienung am Handy.
import type { ControllerViewApi, TvViewApi } from "@couchplay/game-sdk/client";
import { createTestHarness } from "@couchplay/game-sdk/testing";
import { h as el, render } from "preact";
import { describe, expect, it, vi } from "vitest";
import { buildShoe } from "../src/cards.js";
import controllerView from "../src/controller/index.js";
import game from "../src/server/index.js";
import { TIMING, type BjPlayerView, type BjTvState } from "../src/shared.js";
import tvView from "../src/tv/index.js";
import { CardFace, cardLabel } from "../src/ui/card.js";
import { chipsFor } from "../src/ui/chip.js";

const flush = () => new Promise((r) => setTimeout(r, 30));
const q = (root: HTMLElement, id: string) => root.querySelector<HTMLButtonElement>(`[data-testid=${id}]`);

describe("Grafik", () => {
  it("zeichnet alle 52 Karten und die Rückseite", () => {
    const root = document.createElement("div");
    for (const c of [...new Set(buildShoe(1)), null]) {
      render(el(CardFace, { card: c }), root);
      expect(root.querySelectorAll("path").length, cardLabel(c)).toBeGreaterThan(1);
    }
    expect(cardLabel("QH")).toBe("Herz Dame");
    expect(cardLabel(null)).toBe("Verdeckte Karte");
  });
  it("zerlegt Beträge in Jetons", () => {
    expect(chipsFor(670)).toEqual([500, 100, 50, 10, 10]);
    expect(chipsFor(99_990)).toHaveLength(7);
    expect(chipsFor(0)).toEqual([]);
  });
});

describe("Views", () => {
  it("ganze Runde: Chips legen, halten, Ergebnis", async () => {
    // Seed mit offener Entscheidung für beide.
    let h = createTestHarness<BjTvState, BjPlayerView>(game, { players: 2, seed: 1 });
    for (let seed = 1; seed < 200; seed++) {
      const probe = createTestHarness<BjTvState, BjPlayerView>(game, { players: 2, seed });
      probe.advance(TIMING.introMs);
      for (const id of ["p1", "p2"]) probe.input(id, { type: "bet", amount: 160 });
      probe.advance(5_000);
      const ok = ["p1", "p2"].every((id) => ((v) => v.phase === "play" && v.active === 0)(probe.lastView(id)!));
      if (!ok) continue;
      h = createTestHarness<BjTvState, BjPlayerView>(game, { players: 2, seed });
      break;
    }
    const now = () => h.clock.now();
    const base = { gameId: "blackjack", settings: {}, getPlayers: () => [], getGamePlayerIds: () => ["p1", "p2"], serverNow: now };
    const tv = document.createElement("div");
    const tvv = tvView();
    tvv.mount(tv, { ...base, kind: "tv" } satisfies TvViewApi);
    const phone = document.createElement("div");
    const ctl = controllerView();
    const sendInput = vi.fn((data: unknown) => void h.input("p1", data));
    ctl.mount(phone, { ...base, kind: "controller", playerId: "p1", isHost: () => false, sendInput, vibrate: () => {} } satisfies ControllerViewApi);
    const sync = async () => {
      tvv.update(h.lastTv()!);
      ctl.update(h.lastView("p1")!);
      await flush();
    };
    await sync();
    expect(tv.textContent).toContain("Alle gemeinsam gegen den Dealer");

    h.advance(TIMING.introMs);
    await sync();
    expect(q(phone, "bj-place")!.disabled).toBe(true);
    for (const c of [100, 50, 10]) {
      q(phone, `bj-chip-${c}`)!.click();
      await flush();
    }
    q(phone, "bj-place")!.click();
    expect(sendInput).toHaveBeenLastCalledWith({ type: "bet", amount: 160 });
    await sync();
    expect(q(phone, "bj-placed")!.textContent).toContain("160 Chips gesetzt");
    expect(q(tv, "bj-seat-p1")!.textContent).toContain("160");

    h.input("p2", { type: "bet", amount: 160 });
    await sync();
    expect(tv.querySelectorAll("[aria-label='Verdeckte Karte']")).toHaveLength(1);
    h.advance(5_000);
    await sync();
    q(phone, "bj-stand")!.click();
    await sync();
    expect(q(phone, "bj-done")!.textContent).toContain("Du hältst bei");
    h.advance(31_000);
    await sync();
    expect(tv.querySelectorAll("[aria-label='Verdeckte Karte']")).toHaveLength(0);
    for (let i = 0; i < 20 && h.lastTv()!.phase !== "result"; i++) h.advance(700);
    await sync();
    expect(q(phone, "bj-delta")).not.toBeNull();
    expect(tv.querySelectorAll(".bj-ribbon")).toHaveLength(2);
    tvv.unmount();
    ctl.unmount();
  });
});
