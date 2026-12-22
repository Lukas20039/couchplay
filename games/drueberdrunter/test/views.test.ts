// @vitest-environment happy-dom
// Rauchtest der Views mit echten Zuständen aus der Serverlogik, inklusive Bedienung am Handy.
import type { ControllerViewApi, TvViewApi } from "@couchplay/game-sdk/client";
import { createTestHarness } from "@couchplay/game-sdk/testing";
import { beforeEach, describe, expect, it, vi } from "vitest";
import controllerView from "../src/controller/index.js";
import { formatValue } from "../src/format.js";
import game from "../src/server/index.js";
import { TIMING, type DdPlayerView, type DdTvState } from "../src/shared.js";
import tvView from "../src/tv/index.js";

const flush = () => new Promise((r) => setTimeout(r, 30));
const harness = (n = 3) =>
  createTestHarness<DdTvState, DdPlayerView>(game, { players: n, settings: { categories: ["oesterreich"], rounds: 1, steps: 5, answerSeconds: 10 } });
type H = ReturnType<typeof harness>;
const toTip = (h: H): H => {
  h.advance(TIMING.introMs);
  h.advance(TIMING.topicMs);
  return h;
};
const api = (now: () => number) => ({
  gameId: "drueberdrunter",
  settings: {},
  getPlayers: () => [],
  getGamePlayerIds: () => ["p1", "p2", "p3"],
  serverNow: now,
});
const q = (el: HTMLElement, id: string) => el.querySelector<HTMLButtonElement>(`[data-testid=${id}]`);

beforeEach(() => localStorage.clear());

describe("TV-View", () => {
  it("Tippen ohne Wert, Zählen, Ergebnis erst nach der Liftfahrt, Finale", () => {
    const h = harness();
    let now = 0;
    const el = document.createElement("div");
    const v = tvView();
    v.mount(el, { ...api(() => now), kind: "tv" } satisfies TvViewApi);
    v.update(h.lastTv()!);
    expect(el.textContent).toContain("Drüber oder drunter");
    h.advance(TIMING.introMs);
    v.update(h.lastTv()!);
    expect(q(el, "dd-topic")).not.toBeNull();
    h.advance(TIMING.topicMs);
    h.input("p1", { type: "tip", dir: "up", double: true });
    const s = h.lastTv()!;
    if (s.phase !== "tip") throw new Error("tip erwartet");
    now = s.endsAt - 4_000;
    v.update(s);
    expect(q(el, "dd-clock")?.textContent).toBe("4");
    expect(q(el, "dd-known-value")?.textContent).toBe(formatValue(s.known.value, s.topic.unit));
    expect(q(el, "dd-next-value")?.textContent).toBe("?");
    expect(q(el, "dd-player-p1")?.textContent).toContain("✅");
    expect(q(el, "dd-player-p1")?.textContent).not.toContain("×2");
    expect(el.textContent).toContain("1 von 3 haben getippt");

    h.input("p2", { type: "tip", dir: "down", double: false });
    h.advance(10_000);
    const r = h.lastTv()!;
    if (r.phase !== "reveal") throw new Error("reveal erwartet");
    now = r.countAt + 500;
    v.update(r);
    const final = formatValue(r.next.value, r.topic.unit);
    expect(q(el, "dd-next-value")?.textContent).not.toBe(final);
    expect(q(el, "dd-next-value")?.textContent).not.toBe("?");
    expect(q(el, "dd-question")?.textContent).toBe(r.topic.question);
    expect(q(el, "dd-player-p1")?.textContent).toContain("Drüber");
    expect(q(el, "dd-player-p3")?.textContent).toContain("kein Tipp");
    now = r.resultAt + 10;
    v.update({ ...r });
    expect(q(el, "dd-next-value")?.textContent).toBe(final);
    expect(q(el, "dd-question")?.textContent).toContain(r.answer === "up" ? "Drüber!" : "Drunter!");
    const winner = r.answer === "up" ? "p1" : "p2";
    expect(q(el, `dd-player-${winner}`)?.classList.contains("is-right")).toBe(true);
    expect(q(el, `dd-player-${winner}`)?.textContent).toContain(r.answer === "up" ? "+200" : "+100");

    for (let i = 0; i < 60 && h.lastTv()!.phase !== "final"; i++) h.skip() || h.advance(10_000);
    v.update(h.lastTv()!);
    expect(el.querySelectorAll(".dd-step")).toHaveLength(3);
    v.unmount();
  });
});

describe("Controller-View", () => {
  const mount = (h: H, now: () => number = () => 0) => {
    const sendInput = vi.fn();
    const el = document.createElement("div");
    const v = controllerView();
    v.mount(el, { ...api(now), kind: "controller", playerId: "p1", isHost: () => false, sendInput, vibrate: vi.fn() } satisfies ControllerViewApi);
    v.update(h.lastView("p1")!);
    return { el, v, sendInput };
  };

  it("meldet und merkt Themen; Verdoppeln umschalten, tippen, danach gesperrt", async () => {
    const h = harness();
    h.advance(TIMING.introMs);
    const { el, v, sendInput } = mount(h);
    await flush();
    expect(sendInput.mock.calls[0]![0]).toEqual({ type: "seen", ids: {} });
    const topic = h.lastView("p1") as Extract<DdPlayerView, { phase: "topic" }>;
    expect(JSON.parse(localStorage.getItem("couchplay.drueberdrunter.seen")!)).toEqual([topic.topicId]);

    h.advance(TIMING.topicMs);
    v.update(h.lastView("p1")!);
    await flush();
    q(el, "dc-double")!.click();
    await flush();
    expect(q(el, "dc-double")!.getAttribute("aria-pressed")).toBe("true");
    q(el, "dc-down")!.click();
    q(el, "dc-up")!.click();
    await flush();
    const tips = sendInput.mock.calls.map(([i]) => i).filter((i) => i.type === "tip");
    expect(tips).toEqual([{ type: "tip", dir: "down", double: true }]);
    expect(q(el, "dc-up")!.disabled).toBe(true);
    expect(q(el, "dc-locked")?.textContent).toContain("Dein Tipp: Drunter");
    v.unmount();
  });

  it("Ergebnis und Punktestand erst nach dem TV-Aufbau; Reconnect zeigt den eigenen Tipp", async () => {
    const h = toTip(harness());
    h.input("p1", { type: "tip", dir: "up", double: false });
    let now = 0;
    const { el, v } = mount(h, () => now);
    await flush();
    expect(q(el, "dc-up")!.classList.contains("is-chosen")).toBe(true);
    h.advance(10_000);
    const r = h.lastView("p1")!;
    if (r.phase !== "reveal") throw new Error("reveal erwartet");
    now = r.resultAt - 500;
    v.update(r);
    await flush();
    expect(q(el, "dc-result")).toBeNull();
    expect(el.textContent).toContain("Schau auf den Fernseher");
    expect(el.textContent).not.toContain(formatValue(r.next.value, r.topic.unit));
    expect(q(el, "dc-score")?.textContent).toBe("0 Punkte");
    now = r.resultAt + 10;
    v.update({ ...r });
    await flush();
    expect(q(el, "dc-result")?.textContent).toContain(r.answer === "up" ? "Richtig!" : "Leider falsch");
    expect(q(el, "dc-result")?.textContent).toContain(formatValue(r.next.value, r.topic.unit));
    v.unmount();
  });
});
