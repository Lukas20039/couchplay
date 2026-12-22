// Vorschau der TV- und Controller-View mit echten Zuständen aus der Serverlogik.
// Aufruf: /?scene=tv-play-farbe&n=8 – Szenen siehe build(); `kind` ist einer der Aufgabentypen.
import type { ControllerViewApi, TvViewApi } from "@couchplay/game-sdk/client";
import { createTestHarness, makePlayers, type GameHarness } from "@couchplay/game-sdk/testing";
import type { AvatarId, Player } from "@couchplay/protocol";
import type { KindId } from "../src/constants.js";
import controllerView from "../src/controller/index.js";
import game from "../src/server/index.js";
import type { RfPlayerView, RfTvState } from "../src/shared.js";
import { solve, trap } from "../test/solver.js";
import tvView from "../src/tv/index.js";

type H = GameHarness<RfTvState, RfPlayerView>;
const NAMES = ["Anna", "Ben", "Cleo", "Maximilian", "Ella", "Finn", "Greta", "Anna-Lena"];
const AVATARS: AvatarId[] = ["fuchs", "panda", "katze", "frosch", "eule", "tiger", "pinguin", "einhorn"];

const start = (n: number, seed: number): H =>
  createTestHarness<RfTvState, RfPlayerView>(game, {
    players: makePlayers(n).map((p, i) => ({ ...p, name: NAMES[i]!, avatar: AVATARS[i]!, color: i })),
    settings: { tasks: 30 },
    seed,
  });

/** p1, p3 … richtig, p2, p5 … falsch (wo möglich), der letzte tut nichts. */
function act(h: H): void {
  const s = h.lastTv()!;
  if (s.phase !== "play") return;
  h.players.forEach((p, i) => {
    if (i === h.players.length - 1 && i > 0) return;
    if (i % 3 !== 1) solve(h, p.id);
    else if (s.pad.mode === "single" || s.pad.mode === "sequence") trap(h, p.id);
    else {
      h.input(p.id, { type: "tap", n: s.index, id: 0 });
      h.input(p.id, { type: "done", n: s.index });
    }
  });
}
function run(h: H, stop: (s: RfTvState) => boolean, play: boolean): H {
  for (let i = 0, last = -1; i < 20_000 && !stop(h.lastTv()!); i++) {
    const s = h.lastTv()!;
    if (play && s.phase === "play" && s.index !== last) {
      last = s.index;
      act(h);
    }
    if (!h.skip()) h.advance(100);
  }
  return h;
}

/** <tv|ctl>-<phase>[-<kind>]; Phasen: intro, ready, watch, play, done, reveal, standings, final. */
function build(scene: string, n: number, seed: number): H {
  const [, phase, kind] = scene.split("-") as [string, string, KindId?];
  const h = start(n, seed);
  if (phase !== "play" && phase !== "done" && phase !== "reveal") return run(h, (s) => s.phase === phase, true);
  run(h, (s) => s.phase === "play" && (!kind || s.kind === kind), true);
  if (phase === "done") solve(h, "p1");
  if (phase === "reveal") {
    act(h);
    run(h, (s) => s.phase === "reveal", false);
  }
  return h;
}

const FRAME_TV = `
:root { --bg:#110c22; --p0:#ff5a5f; --p1:#3fa7ff; --p2:#3ddc84; --p3:#ffc93c; --p4:#b26bff; --p5:#ff8a3d; --p6:#2ee6d6; --p7:#ff5fbf; color-scheme: dark; }
html { font-size: calc(100vh / 60); }
html, body { margin: 0; height: 100%; overflow: hidden; background: var(--bg); color: #f3f7ff; font-family: Roboto, "Segoe UI", Arial, system-ui, sans-serif; }
#root { position: absolute; top: 0; left: 0; width: 100%; height: 100%; }
`;
const FRAME_CTL = `
:root { --bg:#0f0e17; --text:#f5f3ff; --ink:#0f0e17; --p0:#ff4d4d; --p1:#4da6ff; --p2:#4dff88; --p3:#ffd24d; --p4:#c34dff; --p5:#ff9f4d; --p6:#4dfff0; --p7:#ff4dc4; color-scheme: dark; }
html, body { margin: 0; height: 100%; overflow: hidden; background: var(--bg); color: var(--text); font: 16px/1.4 ui-rounded, "SF Pro Rounded", Nunito, system-ui, sans-serif; }
#root { height: 100%; }
.screen { height: 100%; box-sizing: border-box; display: flex; flex-direction: column; padding: 12px 20px 0; max-width: 560px; margin: 0 auto; }
.selfbar { display: flex; align-items: center; margin: -12px -20px 0; padding: 14px 20px; color: var(--ink); border-radius: 0 0 28px 28px; font-weight: 800; font-size: 1.25rem; }
.stage { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; margin: 0 -20px; }
.stage__view { flex: 1; min-height: 0; display: flex; flex-direction: column; padding: 16px; }
`;

function main(): void {
  const params = new URLSearchParams(location.search);
  const scene = params.get("scene") ?? "tv-reveal-farbe";
  const root = document.getElementById("root")!;
  const h = build(scene, Number(params.get("n") ?? 3), Number(params.get("seed") ?? 11));
  const tv = scene.startsWith("tv");
  const s = h.lastTv()!;
  const clock = "endsAt" in s ? Math.max(h.clock.now(), s.endsAt - 5_000) : h.clock.now();
  const roomPlayers: Player[] = h.players.map((p, i) => ({ ...p, connected: i !== 5, isHost: i === 0 }));
  const base = { gameId: "reingefallen", settings: {}, getPlayers: () => roomPlayers, getGamePlayerIds: () => h.players.map((p) => p.id), serverNow: () => clock };
  const style = document.createElement("style");
  style.textContent = tv ? FRAME_TV : FRAME_CTL;
  document.head.appendChild(style);
  if (tv) {
    const v = tvView();
    v.mount(root, { ...base, kind: "tv" } satisfies TvViewApi);
    v.update(s);
    return;
  }
  const me = params.get("me") ?? "p1";
  const self = roomPlayers.find((p) => p.id === me)!;
  root.innerHTML = `<main class="screen"><div class="selfbar" style="background:var(--p${self.color})"></div><section class="stage"><div class="stage__view"></div></section></main>`;
  root.querySelector(".selfbar")!.textContent = self.name;
  const v = controllerView();
  v.mount(root.querySelector<HTMLElement>(".stage__view")!, {
    ...base,
    kind: "controller",
    playerId: me,
    isHost: () => false,
    sendInput: (input) => console.log("sendInput", input),
    vibrate: () => {},
  } satisfies ControllerViewApi);
  v.update(h.lastView(me)!);
}

main();
