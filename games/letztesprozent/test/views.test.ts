// @vitest-environment happy-dom
// Rauchtest der Views mit echten Zuständen aus der Serverlogik, inklusive Bedienung am Handy.
import type { ControllerViewApi, TvViewApi } from "@couchplay/game-sdk/client";
import { createTestHarness } from "@couchplay/game-sdk/testing";
import { beforeEach, describe, expect, it, vi } from "vitest";
import controllerView from "../src/controller/index.js";
import { ALL_QUESTIONS } from "../src/data/index.js";
import game from "../src/server/index.js";
import { TIMING, type LpPlayerView, type LpPrompt, type LpTvState } from "../src/shared.js";
import tvView from "../src/tv/index.js";

const flush = () => new Promise((r) => setTimeout(r, 30));
const harness = () => createTestHarness<LpTvState, LpPlayerView>(game, { players: 2, settings: { ladder: "short", lives: 2 } });
type H = ReturnType<typeof harness>;
const api = (now: () => number) => ({ gameId: "letztesprozent", settings: {}, getPlayers: () => [], getGamePlayerIds: () => ["p1", "p2"], serverNow: now });
const q = (el: HTMLElement, id: string) => el.querySelector<HTMLButtonElement>(`[data-testid=${id}]`);
const prompt = (h: H): LpPrompt => (h.lastTv() as { prompt: LpPrompt }).prompt;
const solution = (h: H): string => ALL_QUESTIONS.find((x) => x.id === prompt(h).id)!.answer;

beforeEach(() => localStorage.clear());

function phone(h: H, id: string) {
  const el = document.createElement("div");
  document.body.appendChild(el);
  const sendInput = vi.fn((data: unknown) => void h.input(id, data));
  const v = controllerView();
  v.mount(el, { ...api(() => 0), kind: "controller", playerId: id, isHost: () => false, sendInput, vibrate: () => {} } satisfies ControllerViewApi);
  const sync = async () => {
    v.update(h.lastView(id)!);
    await flush();
  };
  /** Richtig antworten, je nach Rätsel antippen oder eintippen. */
  const solve = async () => {
    const p = prompt(h);
    if (p.options) q(el, `lp-choice-${p.options.indexOf(solution(h))}`)!.click();
    else {
      const input = el.querySelector<HTMLInputElement>("[data-testid=lp-input]")!;
      input.value = ` ${solution(h)} `;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      await flush();
      q(el, "lp-submit")!.click();
    }
  };
  return { el, sync, sendInput, solve };
}

describe("Views", () => {
  it("ganze Runde: lösen, Leben verlieren, Joker, Auflösung", async () => {
    const h = harness();
    const tv = document.createElement("div");
    const v = tvView();
    v.mount(tv, { ...api(() => 0), kind: "tv" } satisfies TvViewApi);
    const show = () => v.update(h.lastTv()!);
    const a = phone(h, "p1");
    const b = phone(h, "p2");
    show();
    expect(tv.textContent).toContain("Das letzte Prozent");
    await a.sync();
    expect(a.sendInput).toHaveBeenCalledWith({ type: "seen", ids: {} });

    h.advance(TIMING.introMs);
    show();
    expect(q(tv, "lp-level")?.textContent).toBe("90 %");
    h.advance(TIMING.stepMs);
    show();
    expect(q(tv, "lp-question")?.textContent).toBe(prompt(h).text);
    await a.sync();
    expect(q(a.el, "lp-joker")).toBeNull();
    await a.solve();
    await a.sync();
    expect(q(a.el, "lp-locked")?.textContent).toContain(solution(h));
    h.advance(40_000);
    show();
    expect(q(tv, "lp-solution")?.textContent).toContain(solution(h));
    expect(q(tv, "lp-verdict")?.textContent).toContain("hat es 1 von 2 geschafft");
    await a.sync();
    await b.sync();
    expect(q(a.el, "lp-delta")?.textContent).toBe("+10");
    expect(b.el.textContent).toContain("Ein Leben weg, noch 1 Leben.");

    // Bis zur 50-%-Frage, dort den Joker spielen.
    h.advance(TIMING.revealMs + TIMING.stepMs + 40_000 + TIMING.revealMs + TIMING.stepMs);
    await a.sync();
    expect(prompt(h).level).toBe(50);
    q(a.el, "lp-joker")!.click();
    await a.sync();
    expect(q(a.el, "lp-locked")?.textContent).toContain("Joker gespielt");
    h.advance(40_000);
    await a.sync();
    expect(q(a.el, "lp-result")?.textContent).toContain("Dein Joker hat dich gerettet");
    expect(JSON.parse(localStorage.getItem("couchplay.letztesprozent.seen")!).length).toBeGreaterThanOrEqual(2);
    v.unmount();
  });

  it("jedes Bild lässt sich am TV zeichnen", () => {
    const h = harness();
    h.advance(TIMING.introMs + TIMING.stepMs);
    const base = h.lastTv() as Extract<LpTvState, { phase: "question" }>;
    const el = document.createElement("div");
    const v = tvView();
    v.mount(el, { ...api(() => 0), kind: "tv" } satisfies TvViewApi);
    for (const x of ALL_QUESTIONS) {
      if (!x.visual) continue;
      v.update({ ...base, prompt: { ...base.prompt, id: x.id, visual: x.visual } });
      const box = el.querySelector(".lp-visual")!;
      expect(box.querySelectorAll("line, circle, .lp-lines > div, .lp-grid__row span").length, x.id).toBeGreaterThan(0);
    }
    v.unmount();
  });
});
