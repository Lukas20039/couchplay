// Vorschau der TV- und Controller-View mit echten Zuständen aus der Serverlogik.
// Aufruf: /?scene=<name>&n=<3…8>&mode=<teams|solo>  – Liste siehe SCENES.
import type { ControllerViewApi, TvViewApi } from "@couchplay/game-sdk/client";
import { createTestHarness, makePlayers, type GameHarness } from "@couchplay/game-sdk/testing";
import type { AvatarId, Player } from "@couchplay/protocol";
import controllerView from "../src/controller/index.js";
import game from "../src/server/index.js";
import { TIMING, type AsPlayerView, type AsTvState, type Kind } from "../src/shared.js";
import tvView from "../src/tv/index.js";

type H = GameHarness<AsTvState, AsPlayerView>;
type Role = "perform" | "watchdog" | "guess" | "watch";
const params = new URLSearchParams(location.search);
const NAMES = ["Anna", "Ben", "Cleo", "Dino", "Ella", "Finn", "Gustav-Adolf", "Hanna"];
const AVATARS: AvatarId[] = ["fuchs", "panda", "katze", "frosch", "eule", "tiger", "pinguin", "krake"];
const count = Math.min(8, Math.max(3, Number(params.get("n") ?? 6)));
const players = makePlayers(count).map((p, i) => ({ ...p, name: NAMES[i]!, avatar: AVATARS[i]!, color: i }));

const newGame = (kinds: Kind[]): H =>
  createTestHarness<AsTvState, AsPlayerView>(game, { players, settings: { mode: params.get("mode") ?? "teams", kinds, rounds: 1 }, seed: 5 });
const performerOf = (h: H): string => (h.lastTv() as { performer: { id: string } }).performer.id;
const byRole = (h: H, role: Role): string => h.players.find((p) => (h.lastView(p.id) as { role?: Role }).role === role)?.id ?? performerOf(h);

function toChoose(h: H): H {
  while (h.lastTv()!.phase !== "choose") h.advance(500);
  return h;
}
function toPlay(h: H, level = 2): H {
  toChoose(h);
  h.input(performerOf(h), { type: "level", level });
  h.advance(TIMING.readyMs);
  return h;
}
function correct(h: H, times: number): void {
  const me = performerOf(h);
  const others = h.players.map((p) => p.id).filter((id) => id !== me);
  for (let i = 0; i < times; i++) {
    const v = h.lastView(me) as { term: { n: number } };
    h.input(me, { type: "correct", n: v.term.n, by: others[(i * 3) % others.length] });
  }
}
/** Einige fertige Auftritte, damit es Punkte gibt. */
function warmUp(h: H, turns: number): H {
  for (let i = 0; i < turns; i++) {
    toPlay(h, 1 + (i % 3));
    correct(h, 3 + ((i * 2) % 5));
    while (h.lastTv()!.phase === "play") h.advance(1000);
  }
  return h;
}
/** Beispielzeichnung: Haus mit Sonne. */
function sketch(h: H): void {
  const d = performerOf(h);
  const { n } = (h.lastView(d) as { term: { n: number } }).term;
  let id = 1;
  const line = (color: number, size: number, points: number[]) => h.input(d, { type: "stroke", n, id: id++, color, size, points });
  line(0, 2, [220, 820, 220, 520, 560, 520, 560, 820, 220, 820]);
  line(2, 2, [190, 540, 390, 330, 590, 540, 190, 540]);
  line(8, 2, [350, 820, 350, 680, 430, 680, 430, 820]);
  line(4, 3, Array.from({ length: 41 }, (_, i) => [Math.round(800 + 70 * Math.cos((i / 40) * Math.PI * 2)), Math.round(180 + 70 * Math.sin((i / 40) * Math.PI * 2))]).flat());
  h.input(d, { type: "fill", n, id: id++, color: 24, x: 100, y: 100 });
  h.input(d, { type: "fill", n, id: id++, color: 2, x: 390, y: 460 });
  h.advance(300);
  h.setConnected(d, false);
  h.setConnected(d, true);
}

const playing = (kind: Kind, solved: number): H => {
  const h = toPlay(warmUp(newGame([kind]), 2));
  correct(h, solved);
  if (kind === "draw") sketch(h);
  return h;
};
const lastTurn = (): H => {
  const h = newGame(["mime"]);
  warmUp(h, (h.lastTv()!.total ?? 1) - 1);
  return h;
};

const SCENES: Record<string, { kind: "tv" | "ctl"; build: () => H; me?: Role; left?: number }> = {
  "tv-intro": { kind: "tv", build: () => newGame(["mime"]) },
  "tv-choose": { kind: "tv", build: () => toChoose(warmUp(newGame(["mime"]), 1)) },
  "tv-ready": {
    kind: "tv",
    build() {
      const h = toChoose(newGame(["explain"]));
      h.input(performerOf(h), { type: "level", level: 3 });
      return h;
    },
  },
  "tv-explain": { kind: "tv", build: () => playing("explain", 9), left: 25_000 },
  "tv-violation": {
    kind: "tv",
    build() {
      const h = playing("explain", 4);
      const dog = byRole(h, "watchdog");
      h.input(dog, { type: "report", n: (h.lastView(performerOf(h)) as { term: { n: number } }).term.n });
      return h;
    },
    left: 25_000,
  },
  "tv-draw": { kind: "tv", build: () => playing("draw", 5), left: 25_000 },
  "tv-finale": {
    kind: "tv",
    build() {
      const h = toPlay(lastTurn());
      correct(h, 1);
      return h;
    },
    left: 9_000,
  },
  "tv-summary": { kind: "tv", build: () => warmUp(newGame(["explain"]), 3) },
  "tv-change": {
    kind: "tv",
    build() {
      const h = newGame(["mime"]);
      for (const p of h.players.slice(3)) h.leave(p.id);
      return toChoose(h);
    },
  },
  "tv-final": {
    kind: "tv",
    build() {
      const h = warmUp(lastTurn(), 1);
      while (h.lastTv()!.phase !== "final") h.advance(500);
      return h;
    },
  },
  "ctl-intro": { kind: "ctl", build: () => newGame(["mime"]) },
  "ctl-choose": { kind: "ctl", build: () => toChoose(newGame(["explain"])), me: "perform" },
  "ctl-explain": { kind: "ctl", build: () => playing("explain", 3), me: "perform", left: 40_000 },
  "ctl-watchdog": { kind: "ctl", build: () => playing("explain", 3), me: "watchdog", left: 58_000 },
  "ctl-draw": { kind: "ctl", build: () => playing("draw", 2), me: "perform", left: 40_000 },
  "ctl-guess": { kind: "ctl", build: () => playing("mime", 2), me: "guess", left: 40_000 },
  "ctl-summary": { kind: "ctl", build: () => warmUp(newGame(["explain"]), 3), me: "guess" },
};

const COLORS = "--p0:#ff4d4d; --p1:#4da6ff; --p2:#4dff88; --p3:#ffd24d; --p4:#c34dff; --p5:#ff9f4d; --p6:#4dfff0; --p7:#ff4dc4; color-scheme: dark;";
const FRAME_TV = `
:root { --bg:#120f24; ${COLORS} }
html { font-size: calc(100vh / 60); }
html, body { margin: 0; height: 100%; overflow: hidden; background: var(--bg); color: #f8f4ff; font-family: Roboto, "Segoe UI", Arial, system-ui, sans-serif; }
#root { position: absolute; top: 0; left: 0; width: 100%; height: 100%; }
`;
const FRAME_CTL = `
:root { --bg:#0f0e17; --surface:#1a1826; --raised:#25223a; --line:#34304d; --text:#f5f3ff; --ink:#0f0e17; ${COLORS} }
html, body { margin: 0; height: 100%; overflow: hidden; background: var(--bg); color: var(--text); font: 16px/1.4 ui-rounded, "SF Pro Rounded", Nunito, system-ui, sans-serif; }
#root { height: 100%; }
.screen { min-height: 100%; display: flex; flex-direction: column; padding: 12px 20px 0; max-width: 560px; margin: 0 auto; box-sizing: border-box; }
.selfbar { display: flex; align-items: center; margin: -12px -20px 0; padding: 14px 20px; color: var(--ink); border-radius: 0 0 28px 28px; font-weight: 800; font-size: 1.25rem; }
.stage { flex: 1 0 auto; display: flex; flex-direction: column; margin: 0 -20px; }
.stage__view { flex: 1; display: flex; flex-direction: column; padding: 16px; }
`;

function main(): void {
  const scene = SCENES[params.get("scene") ?? "tv-explain"];
  const root = document.getElementById("root")!;
  if (!scene) {
    root.textContent = `Unbekannte Szene. Verfügbar: ${Object.keys(SCENES).join(", ")}`;
    return;
  }
  const h = scene.build();
  const roomPlayers: Player[] = h.players.map((p, i) => ({ ...p, connected: true, isHost: i === 0 }));
  const s = h.lastTv()!;
  const clock = s.endsAt - (scene.left ?? 4_000);
  const base = { gameId: "ausdruckssache", settings: {}, getPlayers: () => roomPlayers, getGamePlayerIds: () => h.players.map((p) => p.id), serverNow: () => clock };
  const style = document.createElement("style");
  style.textContent = scene.kind === "tv" ? FRAME_TV : FRAME_CTL;
  document.head.appendChild(style);
  if (scene.kind === "tv") {
    const v = tvView();
    v.mount(root, { ...base, kind: "tv" } satisfies TvViewApi);
    v.update(s);
    return;
  }
  const id = scene.me ? byRole(h, scene.me) : h.players[0]!.id;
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
