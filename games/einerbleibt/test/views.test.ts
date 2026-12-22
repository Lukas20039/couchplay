// @vitest-environment happy-dom
// Rauchtest der Views mit echten Zuständen aus der Serverlogik.
import type { ControllerViewApi, TvViewApi } from "@couchplay/game-sdk/client";
import { createTestHarness } from "@couchplay/game-sdk/testing";
import { describe, expect, it, vi } from "vitest";
import controllerView from "../src/controller/index.js";
import { ALL_CATEGORIES } from "../src/data/index.js";
import game from "../src/server/index.js";
import { TIMING, type EbPlayerView, type EbTvState } from "../src/shared.js";
import tvView, { listLayout, seatPositions } from "../src/tv/index.js";

const flush = () => new Promise((r) => setTimeout(r, 30));
const harness = (players = 3) => {
  const h = createTestHarness<EbTvState, EbPlayerView>(game, { players, settings: { rounds: 2, lives: 2, turnSeconds: 20 } });
  return h;
};
type H = ReturnType<typeof harness>;
const api = (h: H) => ({
  gameId: "einerbleibt",
  settings: {},
  getPlayers: () => [],
  getGamePlayerIds: () => h.players.map((p) => p.id),
  serverNow: () => h.clock.now(),
});
const turn = (h: H) => {
  const s = h.lastTv()!;
  if (s.phase !== "turn") throw new Error(`turn erwartet, ist ${s.phase}`);
  const v = h.lastView(s.current)!;
  if (v.phase !== "play") throw new Error("play erwartet");
  const c = ALL_CATEGORIES.find((x) => x.id === s.category.id)!;
  const named = new Set(s.named.map((n) => n.text));
  return { current: s.current, id: v.turn!.id, open: c.items.find((i) => !i.extra && !named.has(i.name))!.name };
};
const q = <T extends Element = HTMLElement>(el: Element, id: string) => el.querySelector<HTMLElement>(`[data-testid=${id}]`) as T | null;

describe("TV-View", () => {
  it("Intro, Kategorie, Sesselkreis, Sprechblase, verschwundener Sessel, Rundenende, Finale", async () => {
    const h = harness();
    const el = document.createElement("div");
    const v = tvView();
    v.mount(el, { ...api(h), kind: "tv" } satisfies TvViewApi);
    const update = async () => {
      v.update(h.lastTv()!);
      await flush();
    };
    await update();
    expect(el.textContent).toContain("wem fällt am längsten etwas ein");
    h.advance(TIMING.introMs);
    await update();
    expect(q(el, "eb-starter")?.textContent).toContain("beginnt");
    h.advance(TIMING.categoryMs);
    await update();
    expect(el.querySelectorAll(".eb-seat")).toHaveLength(3);
    expect(q(el, "eb-seconds")?.textContent).toBe("20");

    let t = turn(h);
    h.input(t.current, { type: "answer", turn: t.id, text: "Xyzzyquark" });
    await update();
    expect(q(el, "eb-event")?.textContent).toBe("Xyzzyquarksteht nicht auf der Liste");
    h.input(t.current, { type: "answer", turn: t.id, text: t.open });
    await update();
    expect(q(el, "eb-event")?.getAttribute("data-kind")).toBe("ok");
    expect(q(el, "eb-named")?.textContent).toContain(t.open);

    h.advance(TIMING.beatOkMs);
    while (h.lastTv()!.phase === "turn") {
      t = turn(h);
      h.input(t.current, { type: "giveup", turn: t.id });
      await update();
      if (h.lastTv()!.players.find((p) => p.id === t.current)!.out) {
        expect(q(el, `eb-seat-${t.current}`)?.getAttribute("data-out")).toBe("1");
        expect(q(el, "eb-event")?.textContent).toContain("Der Sessel ist weg!");
      }
      h.advance(TIMING.beatLostMs);
    }
    await update();
    expect(el.textContent).toContain("bleibt sitzen!");
    expect(q(el, "eb-missed")?.textContent).toContain("Das wäre noch gegangen");
    for (let i = 0; i < 40 && h.lastTv()!.phase !== "final"; i++) h.skip() || h.advance(30_000);
    await update();
    expect(el.querySelectorAll(".eb-step")).toHaveLength(3);
    expect(q(el, "eb-awards")?.textContent).toContain("Wandelndes Lexikon");
    v.unmount();
  });

  it("Sesselkreis und Listendichte", () => {
    expect(seatPositions(2)).toEqual([{ x: 0, y: -16.5 }, { x: 0, y: 16.5 }]);
    expect(seatPositions(8)).toHaveLength(8);
    expect([0, 11, 12, 26, 27, 193].map((n) => listLayout(n).cols)).toEqual([1, 1, 2, 2, 3, 3]);
    expect(listLayout(193).shown).toBe(51);
  });
});

describe("Controller-View", () => {
  const mount = (h: H, id: string) => {
    const sendInput = vi.fn();
    const el = document.createElement("div");
    const v = controllerView();
    v.mount(el, { ...api(h), kind: "controller", playerId: id, isHost: () => false, sendInput, vibrate: vi.fn() } satisfies ControllerViewApi);
    v.update(h.lastView(id)!);
    const update = async () => {
      v.update(h.lastView(id)!);
      await flush();
    };
    return { el, v, sendInput, update };
  };
  const type = async (el: HTMLElement, text: string) => {
    const input = q<HTMLInputElement>(el, "eb-input")!;
    input.value = text;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await flush();
  };
  const submit = async (el: HTMLElement) => {
    q(el, "eb-form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await flush();
  };

  it("vortippen, senden nur im eigenen Zug, Rückmeldung, Feld leert sich nach Treffer; Gedächtnis", async () => {
    localStorage.clear();
    const h = harness(2);
    h.advance(TIMING.introMs + TIMING.categoryMs);
    const me = turn(h).current === "p1" ? "p2" : "p1";
    const { el, v, sendInput, update } = mount(h, me);
    await flush();
    expect(sendInput.mock.calls).toEqual([[{ type: "seen", ids: {} }]]);
    await type(el, "Xyzzyquark");
    expect(q<HTMLButtonElement>(el, "eb-send")!.disabled).toBe(true);
    await submit(el);
    expect(sendInput).toHaveBeenCalledTimes(1);

    let t = turn(h);
    h.input(t.current, { type: "answer", turn: t.id, text: t.open });
    h.advance(TIMING.beatOkMs);
    await update();
    expect(q(el, "eb-status")?.textContent).toContain("Du bist dran!");
    // Vorgetipptes bleibt stehen.
    expect(q<HTMLInputElement>(el, "eb-input")!.value).toBe("Xyzzyquark");
    t = turn(h);
    await submit(el);
    expect(sendInput.mock.calls.at(-1)![0]).toEqual({ type: "answer", turn: t.id, text: "Xyzzyquark" });
    // Doppelsendung gesperrt, bis der Server geantwortet hat.
    await submit(el);
    expect(sendInput).toHaveBeenCalledTimes(2);
    h.input(me, { type: "answer", turn: t.id, text: "Xyzzyquark" });
    await update();
    expect(q(el, "eb-feedback")?.textContent).toBe("„Xyzzyquark“ steht nicht auf der Liste");
    expect(q<HTMLButtonElement>(el, "eb-send")!.disabled).toBe(false);
    h.input(me, { type: "answer", turn: t.id, text: t.open });
    await update();
    expect(q<HTMLInputElement>(el, "eb-input")!.value).toBe("");
    expect(q(el, "eb-feedback")?.textContent).toContain("richtig!");
    expect(JSON.parse(localStorage.getItem("couchplay.einerbleibt.seen")!)).toHaveLength(1);
    v.unmount();
  });

  it("Aufgeben mit Rückfrage, Joker mit Zielauswahl, Ansicht nach dem Ausscheiden", async () => {
    const h = harness(3);
    h.advance(TIMING.introMs + TIMING.categoryMs);
    const t = turn(h);
    const { el, v, sendInput, update } = mount(h, t.current);
    await flush();
    q(el, "eb-giveup")!.click();
    await flush();
    expect(sendInput.mock.calls.filter(([i]) => i.type === "giveup")).toHaveLength(0);
    q(el, "eb-giveup-confirm")!.click();
    await flush();
    expect(sendInput.mock.calls.at(-1)![0]).toEqual({ type: "giveup", turn: t.id });
    q(el, "eb-joker")!.click();
    await flush();
    const target = h.players.find((p) => p.id !== t.current)!.id;
    q(el, `eb-target-${target}`)!.click();
    await flush();
    expect(sendInput.mock.calls.at(-1)![0]).toEqual({ type: "pass", turn: t.id, to: target });
    for (let i = 0; i < 4; i++) {
      const x = turn(h);
      h.input(x.current, { type: "giveup", turn: x.id });
      h.advance(TIMING.beatLostMs);
    }
    await update();
    expect(q(el, "eb-out")?.textContent).toContain("Platz 3 in dieser Runde");
    v.unmount();
  });
});
