// Vorschau der TV- und Controller-View mit echten Zuständen aus der Serverlogik.
// Aufruf: /?scene=<name>&n=<Spieler>  – Liste siehe SCENES.
import type { ControllerViewApi, TvViewApi } from "@couchplay/game-sdk/client";
import { createTestHarness, makePlayers, type GameHarness } from "@couchplay/game-sdk/testing";
import type { AvatarId, Player } from "@couchplay/protocol";
import controllerView from "../src/controller/index.js";
import game from "../src/server/index.js";
import { TIMING, type KpPlayerView, type KpTvState } from "../src/shared.js";
import tvView from "../src/tv/index.js";

type H = GameHarness<KpTvState, KpPlayerView>;
const NAMES = ["Anna", "Ben", "Cleo", "Dino", "Ella", "Finn", "Gustav-Adolf", "Hanna"];
const AVATARS: AvatarId[] = ["fuchs", "panda", "katze", "frosch", "eule", "tiger", "pinguin", "krake"];
const query = new URLSearchParams(location.search);
const count = Math.min(8, Math.max(3, Number(query.get("n") ?? 6)));
const players = makePlayers(count).map((p, i) => ({ ...p, name: NAMES[i]!, avatar: AVATARS[i]!, color: i }));

const TEXTS = [
  "Eine Schnecke fährt mit dem Schlitten den Berg hinunter",
  "Ein Haus hat Sonnenbrand",
  "Mein Nachbar grillt bei Regen unter einem riesengroßen Sonnenschirm und ist trotzdem",
];

function sketch(h: H, id: string, k: number): void {
  let n = 1;
  const line = (color: number, size: number, points: number[]) => h.input(id, { type: "stroke", id: n++, color, size, points });
  const circle = (cx: number, cy: number, r: number) =>
    Array.from({ length: 41 }, (_, i) => [Math.round(cx + r * Math.cos((i / 40) * Math.PI * 2)), Math.round(cy + r * Math.sin((i / 40) * Math.PI * 2))]).flat();
  line(0, 2, [220, 820, 220, 520, 560, 520, 560, 820, 220, 820]);
  line(2, 2, [190, 540, 390, 330, 590, 540]);
  line(4 + (k % 3), 3, circle(800, 180, 80));
  line(5, 2, [40, 860, 300, 870, 520, 855, 760, 870, 960, 860]);
  h.input(id, { type: "fill", id: n++, color: 24, x: 100, y: 100 });
}

/** Spielt bis zur gewünschten Phase; in Arbeitsphasen bleibt `open` unerledigt. */
function until(stop: (s: KpTvState) => boolean): H {
  const h = createTestHarness<KpTvState, KpPlayerView>(game, { players, settings: { stations: 8 }, seed: 4 });
  for (let guard = 0; guard < 400 && !stop(h.lastTv()!); guard++) {
    const s = h.lastTv()!;
    if (s.phase === "work") {
      h.players.forEach((p, i) => {
        if (s.task === "draw") {
          sketch(h, p.id, i);
          h.input(p.id, { type: "done" });
        } else h.input(p.id, { type: "text", text: TEXTS[(i + s.step) % 3]!.slice(0, 80) });
      });
    } else if (s.phase === "vote") {
      for (const p of h.players) {
        const v = h.lastView(p.id)!;
        if (v.phase === "vote") h.input(p.id, { type: "vote", step: v.options[Math.min(1, v.options.length - 1)]!.step });
      }
    } else h.skip();
  }
  return h;
}

const working = (task: string) => (s: KpTvState) => s.phase === "work" && s.task === task;
const phase = (p: string) => (s: KpTvState) => s.phase === p;
const SCENES: Record<string, () => { h: H; me?: string }> = {
  "tv-intro": () => ({ h: until(phase("intro")) }),
  "tv-work": () => {
    const h = until(working("draw"));
    sketch(h, "p2", 0);
    h.input("p2", { type: "done" });
    return { h };
  },
  "tv-vote": () => ({ h: until(phase("vote")) }),
  "tv-stamps": () => ({ h: until(phase("stamps")) }),
  "tv-final": () => ({ h: until(phase("final")) }),
  "ctl-write": () => ({ h: until(working("write")), me: "p1" }),
  "ctl-draw": () => {
    const h = until(working("draw"));
    sketch(h, "p1", 1);
    h.advance(TIMING.drawerBackupMs);
    return { h, me: "p1" };
  },
  "ctl-describe": () => ({ h: until(working("describe")), me: "p1" }),
  "ctl-vote": () => ({ h: until(phase("vote")), me: "p1" }),
  "ctl-stamps": () => ({ h: until(phase("stamps")), me: "p1" }),
};

const FRAME_TV = `
:root { --bg:#120f24; --p0:#ff4d4d; --p1:#4da6ff; --p2:#4dff88; --p3:#ffd24d; --p4:#c34dff; --p5:#ff9f4d; --p6:#4dfff0; --p7:#ff4dc4; color-scheme: dark; }
html { font-size: calc(100vh / 60); }
html, body { margin: 0; height: 100%; overflow: hidden; background: var(--bg); color: #f8f4ff; font-family: Roboto, "Segoe UI", Arial, system-ui, sans-serif; line-height: 1.35; }
#root { position: absolute; top: 0; left: 0; width: 100%; height: 100%; }
`;
const FRAME_CTL = `
:root { --bg:#0f0e17; --surface:#1a1826; --raised:#25223a; --line:#34304d; --text:#f5f3ff; --ink:#0f0e17; --p0:#ff4d4d; color-scheme: dark; }
html, body { margin: 0; height: 100%; overflow: hidden; background: var(--bg); color: var(--text); font: 16px/1.4 ui-rounded, "SF Pro Rounded", Nunito, system-ui, sans-serif; }
#root { height: 100%; }
.screen { height: 100%; display: flex; flex-direction: column; box-sizing: border-box; }
.selfbar { padding: 14px 20px; background: var(--p0); color: var(--ink); border-radius: 0 0 28px 28px; font-weight: 800; font-size: 1.25rem; }
.stage__view { flex: 1; min-height: 0; display: flex; flex-direction: column; padding: 16px; }
`;

function main(): void {
  const name = query.get("scene") ?? "tv-vote";
  const root = document.getElementById("root")!;
  const build = SCENES[name];
  if (!build) {
    root.textContent = `Unbekannte Szene. Verfügbar: ${Object.keys(SCENES).join(", ")}`;
    return;
  }
  const { h, me } = build();
  const roomPlayers: Player[] = h.players.map((p, i) => ({ ...p, connected: true, isHost: i === 0 }));
  const clock = h.clock.now() + 4_000;
  const base = { gameId: "kritzelpost", settings: {}, getPlayers: () => roomPlayers, getGamePlayerIds: () => h.players.map((p) => p.id), serverNow: () => clock };
  const style = document.createElement("style");
  style.textContent = me ? FRAME_CTL : FRAME_TV;
  document.head.appendChild(style);
  if (!me) {
    const v = tvView();
    v.mount(root, { ...base, kind: "tv" } satisfies TvViewApi);
    v.update(h.lastTv()!);
    return;
  }
  root.innerHTML = `<main class="screen"><div class="selfbar">Anna</div><div class="stage__view"></div></main>`;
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
