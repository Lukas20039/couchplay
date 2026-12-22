// Vorschau der TV- und Controller-View mit echten Zuständen aus der Serverlogik.
// Aufruf: /?scene=<name>  – Liste siehe SCENES. &live=1 lässt die Uhr ab der Szene weiterlaufen (Animation ansehen).
import type { ControllerViewApi, TvViewApi } from "@couchplay/game-sdk/client";
import { createTestHarness, makePlayers, type GameHarness } from "@couchplay/game-sdk/testing";
import type { AvatarId, Player } from "@couchplay/protocol";
import controllerView from "../src/controller/index.js";
import { ALL_TOPICS } from "../src/data/index.js";
import game from "../src/server/index.js";
import { REVEAL_MS, TIMING, type DdPlayerView, type DdTvState, type Direction } from "../src/shared.js";
import tvView from "../src/tv/index.js";

type H = GameHarness<DdTvState, DdPlayerView>;
const NAMES = ["Anna", "Ben", "Cleo", "Dino", "Ella", "Finn", "Gustav-Adolf", "Maximilian der 1."];
const AVATARS: AvatarId[] = ["fuchs", "panda", "katze", "frosch", "eule", "tiger", "pinguin", "krake"];
const people = (n: number) => makePlayers(n).map((p, i) => ({ ...p, name: NAMES[i]!, avatar: AVATARS[i]!, color: i }));
const ALL = ["oesterreich", "erde", "bauwerke", "tiere", "laender", "geschichte", "kultur", "wissenschaft"];

const start = (categories: string[], n = 8, seed = 3, steps = 8): H =>
  createTestHarness<DdTvState, DdPlayerView>(game, { players: people(n), settings: { categories, rounds: 3, steps, answerSeconds: 15 }, seed });
/** Bestimmtes Thema erzwingen: alle anderen der Kategorie gelten als gesehen. */
const only = (h: H, id: string): H => {
  const nums = ALL_TOPICS.filter((x) => x.id.startsWith(id.slice(0, 3)) && x.id !== id).map((x) => Number(x.id.slice(4)));
  h.input("p1", { type: "seen", ids: { [id.slice(0, 3)]: nums } });
  return h;
};
const toTip = (h: H): H => {
  h.advance(TIMING.introMs);
  h.advance(TIMING.topicMs);
  return h;
};
const right = (h: H): Direction => {
  const s = h.lastTv() as Extract<DdTvState, { phase: "tip" }>;
  const items = ALL_TOPICS.find((x) => x.title === s.topic.title)!.items;
  return items.find((i) => i.label === s.next.label)!.value > s.known.value ? "up" : "down";
};
const flip = (d: Direction): Direction => (d === "up" ? "down" : "up");
/** Anna trifft fast immer, die anderen gemischt; Dino verdoppelt, Finn tippt nicht. */
function tipAll(h: H, salt = 0): H {
  const r = right(h);
  h.players.forEach((p, i) => {
    if (i === 5) return;
    h.input(p.id, { type: "tip", dir: i === 0 || (i + salt) % 3 !== 0 ? r : flip(r), double: i === 3 || (i === 0 && salt === 2) });
  });
  if (h.lastTv()!.phase === "tip") h.advance(15_000);
  return h;
}
const play = (h: H, n: number): H => {
  for (let i = 0; i < n; i++) {
    tipAll(h, i);
    h.advance(REVEAL_MS);
  }
  return h;
};
const until = (h: H, phase: string): H => {
  for (let i = 0; i < 400 && h.lastTv()!.phase !== phase; i++) {
    if (h.lastTv()!.phase === "tip") tipAll(h, i);
    else if (!h.skip()) h.advance(TIMING.introMs);
  }
  return h;
};

/** at: Serverzeit für die Darstellung. */
type Built = { h: H; me?: string; at?: (s: DdTvState) => number };
const inReveal = (offset: (s: Extract<DdTvState, { phase: "reveal" }>) => number) => (s: DdTvState) => (s.phase === "reveal" ? offset(s) : 0);
const COUNT = inReveal((s) => s.countAt + 1_600);
const DONE = inReveal((s) => s.resultAt + 600);

const SCENES: Record<string, { kind: "tv" | "ctl"; build: () => Built }> = {
  "tv-intro": { kind: "tv", build: () => ({ h: start(ALL) }) },
  "tv-topic": {
    kind: "tv",
    build() {
      const h = only(start(["oesterreich"]), "oes-004");
      h.advance(TIMING.introMs);
      return { h };
    },
  },
  "tv-tip": {
    kind: "tv",
    build() {
      const h = play(toTip(only(start(["oesterreich"], 5), "oes-001")), 2);
      h.input("p2", { type: "tip", dir: "up", double: false });
      h.input("p4", { type: "tip", dir: "down", double: false });
      return { h };
    },
  },
  "tv-tip-8": { kind: "tv", build: () => ({ h: toTip(only(start(["erde"]), "erd-005")) }) },
  "tv-count-8": { kind: "tv", build: () => ({ h: tipAll(play(toTip(only(start(["bauwerke"]), "bau-006")), 1), 1), at: COUNT }) },
  "tv-reveal-a-8": { kind: "tv", build: () => ({ h: tipAll(play(toTip(only(start(["bauwerke"]), "bau-006")), 2), 2), at: DONE }) },
  "tv-reveal-b-8": { kind: "tv", build: () => ({ h: tipAll(play(toTip(only(start(["bauwerke"]), "bau-006")), 3), 0), at: DONE }) },
  "tv-reveal-solo": { kind: "tv", build: () => ({ h: tipAll(toTip(only(start(["geschichte"], 1), "ges-002"))), at: DONE }) },
  "tv-standings-8": { kind: "tv", build: () => ({ h: until(start(ALL), "standings") }) },
  "tv-final-8": { kind: "tv", build: () => ({ h: until(start(ALL), "final"), at: (s) => ("endsAt" in s ? s.endsAt - 4_000 : 0) }) },
  "ctl-intro": { kind: "ctl", build: () => ({ h: start(ALL), me: "p1" }) },
  "ctl-topic": {
    kind: "ctl",
    build() {
      const h = only(start(["oesterreich"]), "oes-005");
      h.advance(TIMING.introMs);
      return { h, me: "p1" };
    },
  },
  "ctl-tip": { kind: "ctl", build: () => ({ h: toTip(only(start(["oesterreich"]), "oes-001")), me: "p1" }) },
  "ctl-tip-long": { kind: "ctl", build: () => ({ h: play(toTip(only(start(["oesterreich"]), "oes-008")), 2), me: "p1" }) },
  "ctl-tip-used": { kind: "ctl", build: () => ({ h: play(toTip(only(start(["erde"]), "erd-005")), 3), me: "p1" }) },
  "ctl-locked": {
    kind: "ctl",
    build() {
      const h = toTip(only(start(["kultur"]), "kul-005"));
      h.input("p1", { type: "tip", dir: "down", double: true });
      return { h, me: "p1" };
    },
  },
  "ctl-wait": { kind: "ctl", build: () => ({ h: tipAll(toTip(start(["erde"]))), me: "p4", at: COUNT }) },
  "ctl-right": { kind: "ctl", build: () => ({ h: tipAll(play(toTip(only(start(["oesterreich"]), "oes-008")), 2), 2), me: "p1", at: DONE }) },
  "ctl-wrong": { kind: "ctl", build: () => ({ h: tipAll(play(toTip(start(["erde"])), 1), 2), me: "p2", at: DONE }) },
  "ctl-standings": { kind: "ctl", build: () => ({ h: until(start(ALL), "standings"), me: "p1" }) },
  "ctl-final": { kind: "ctl", build: () => ({ h: until(start(ALL), "final"), me: "p1" }) },
};

const FRAME_TV = `
:root { --bg:#0e1224; --p0:#ff5a5f; --p1:#3fa7ff; --p2:#3ddc84; --p3:#ffc93c; --p4:#b26bff; --p5:#ff8a3d; --p6:#2ee6d6; --p7:#ff5fbf; color-scheme: dark; }
html { font-size: calc(100vh / 60); }
html, body { margin: 0; height: 100%; overflow: hidden; background: var(--bg); color: #f3f7ff; font-family: Roboto, "Segoe UI", Arial, system-ui, sans-serif; }
#root { position: absolute; top: 0; left: 0; width: 100%; height: 100%; }
`;
const FRAME_CTL = `
:root { --bg:#111528; --text:#f3f7ff; --ink:#0e1224; --p0:#ff4d4d; --p1:#4da6ff; --p2:#4dff88; --p3:#ffd24d; --p4:#c34dff; color-scheme: dark; }
html, body { margin: 0; height: 100%; overflow: hidden; background: var(--bg); color: var(--text); font: 16px/1.4 ui-rounded, "SF Pro Rounded", Nunito, system-ui, sans-serif; }
#root { height: 100%; }
.screen { height: 100%; box-sizing: border-box; display: flex; flex-direction: column; padding: 12px 20px 0; max-width: 560px; margin: 0 auto; }
.selfbar { display: flex; align-items: center; margin: -12px -20px 0; padding: 14px 20px; background: var(--p0); color: var(--ink); border-radius: 0 0 28px 28px; font-weight: 800; font-size: 1.25rem; }
.stage { flex: 1 0 auto; display: flex; flex-direction: column; margin: 0 -20px; }
.stage__view { flex: 1; display: flex; flex-direction: column; padding: 16px; }
`;

function main(): void {
  const params = new URLSearchParams(location.search);
  const name = params.get("scene") ?? "tv-tip";
  const scene = SCENES[name];
  const root = document.getElementById("root")!;
  if (!scene) {
    root.textContent = `Unbekannte Szene. Verfügbar: ${Object.keys(SCENES).join(", ")}`;
    return;
  }
  const { h, me, at } = scene.build();
  const roomPlayers: Player[] = h.players.map((p, i) => ({ ...p, connected: i !== 2, isHost: i === 0 }));
  const s = h.lastTv()!;
  const from = at ? at(s) : "endsAt" in s ? s.endsAt - 9_000 : 0;
  const loadedAt = Date.now();
  const live = params.get("live") === "1";
  const serverNow = (): number => (live ? from + Date.now() - loadedAt : from);
  const base = { gameId: "drueberdrunter", settings: {}, getPlayers: () => roomPlayers, getGamePlayerIds: () => h.players.map((p) => p.id), serverNow };
  const style = document.createElement("style");
  style.textContent = scene.kind === "tv" ? FRAME_TV : FRAME_CTL;
  document.head.appendChild(style);
  if (scene.kind === "tv") {
    const v = tvView();
    v.mount(root, { ...base, kind: "tv" } satisfies TvViewApi);
    v.update(s);
    return;
  }
  const id = me!;
  const self = roomPlayers.find((p) => p.id === id)!;
  root.innerHTML = `<main class="screen"><div class="selfbar" style="background:var(--p${self.color})"></div><section class="stage"><div class="stage__view"></div></section></main>`;
  root.querySelector(".selfbar")!.textContent = self.name;
  const v = controllerView();
  v.mount(root.querySelector<HTMLElement>(".stage__view")!, {
    ...base,
    kind: "controller",
    playerId: id,
    isHost: () => false,
    sendInput: (input) => console.log("sendInput", input),
    vibrate: () => {},
  } satisfies ControllerViewApi);
  v.update(h.lastView(id)!);
}

main();
