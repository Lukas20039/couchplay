// Vorschau der TV- und Controller-View mit echten Zuständen aus der Serverlogik.
// Aufruf: /?scene=<name>  – Liste siehe SCENES.
import type { ControllerViewApi, TvViewApi } from "@couchplay/game-sdk/client";
import { createTestHarness, makePlayers, type GameHarness } from "@couchplay/game-sdk/testing";
import type { AvatarId, Player } from "@couchplay/protocol";
import controllerView from "../src/controller/index.js";
import { ALL_CATEGORIES } from "../src/data/index.js";
import game from "../src/server/index.js";
import { TIMING, type EbPlayerView, type EbTvState } from "../src/shared.js";
import tvView from "../src/tv/index.js";

type H = GameHarness<EbTvState, EbPlayerView>;
const NAMES = ["Anna", "Ben", "Cleo", "Dino", "Ella", "Finn", "Greta", "Maximilian"];
const AVATARS: AvatarId[] = ["fuchs", "panda", "katze", "frosch", "eule", "tiger", "pinguin", "krake"];
const people = (n: number) => makePlayers(n).map((p, i) => ({ ...p, name: NAMES[i]!, avatar: AVATARS[i]!, color: i }));

const start = (n: number, seed = 11): H => createTestHarness<EbTvState, EbPlayerView>(game, { players: people(n), settings: { rounds: 4, lives: 2, turnSeconds: 20 }, seed });
/** Ersten Seed suchen, bei dem Runde 1 die gewünschte Kategorie hat. */
function withCategory(id: string, n: number): H {
  for (let seed = 1; seed < 3_000; seed++) {
    const h = start(n, seed);
    h.advance(TIMING.introMs);
    const s = h.lastTv()!;
    if (s.phase === "category" && s.category.id === id) return h;
  }
  throw new Error(`kein Seed für ${id}`);
}
const running = (h: H) => {
  const s = h.lastTv()!;
  return s.phase === "turn" ? s : null;
};
const say = (h: H, text: string): void => {
  const s = running(h)!;
  h.input(s.current, { type: "answer", turn: h.lastView(s.current)!.phase === "play" ? turnOf(h) : 0, text });
};
const turnOf = (h: H): number => {
  const v = h.lastView(running(h)!.current)!;
  return v.phase === "play" ? v.turn!.id : 0;
};
const items = (h: H): string[] => {
  const s = h.lastTv()!;
  return "category" in s ? ALL_CATEGORIES.find((c) => c.id === s.category.id)!.items.map((i) => i.name) : [];
};
/** `count` richtige Antworten der Reihe nach. */
function answer(h: H, count: number): H {
  if (h.lastTv()!.phase === "category") h.advance(TIMING.categoryMs);
  const list = items(h);
  for (let i = 0; i < count; i++) {
    say(h, list[i]!);
    h.advance(TIMING.beatOkMs);
  }
  return h;
}
const giveup = (h: H): void => {
  h.input(running(h)!.current, { type: "giveup", turn: turnOf(h) });
};
/** Alle geben auf, bis noch `sitting` Personen sitzen. */
function knockOut(h: H, sitting: number, stopInBeat = false): H {
  for (let i = 0; i < 99; i++) {
    giveup(h);
    const s = h.lastTv()!;
    if (s.players.filter((p) => !p.out).length <= sitting) {
      if (!stopInBeat) h.advance(TIMING.beatLostMs);
      return h;
    }
    h.advance(TIMING.beatLostMs);
  }
  return h;
}
function toFinal(n: number): H {
  const h = start(n);
  h.advance(TIMING.introMs);
  for (let i = 0; i < 4; i++) {
    answer(h, 3 + i);
    const s = running(h)!;
    const to = s.players.find((p) => p.id !== s.current && !p.out)!;
    h.input(s.current, { type: "pass", turn: turnOf(h), to: to.id });
    if (h.lastTv()!.phase === "beat") h.advance(TIMING.beatPassMs);
    say(h, items(h)[20] ?? items(h).at(-1)!);
    if (h.lastTv()!.phase === "beat") h.advance(TIMING.beatOkMs);
    knockOut(h, 1);
    h.skip();
  }
  return h;
}

type Built = { h: H; me?: string; left?: number; host?: boolean };
const cur = (h: H): string => running(h)!.current;
const LONG = "Eine wirklich sehr lange falsche Antwort mit vielen Wörtern!";

const SCENES: Record<string, { kind: "tv" | "ctl"; build: () => Built }> = {
  "tv-intro": { kind: "tv", build: () => ({ h: start(5) }) },
  "tv-intro-8": { kind: "tv", build: () => ({ h: start(8) }) },
  "tv-category": { kind: "tv", build: () => ({ h: withCategory("wel-007", 5) }) },
  "tv-turn-2": { kind: "tv", build: () => ({ h: answer(withCategory("oes-001", 2), 3), left: 14_000 }) },
  "tv-turn-5": { kind: "tv", build: () => ({ h: answer(withCategory("ess-001", 5), 14), left: 9_000 }) },
  "tv-turn-8": {
    kind: "tv",
    build() {
      const h = knockOut(answer(withCategory("wel-007", 8), 24), 5);
      say(h, "Atlantis");
      return { h, left: 4_000 };
    },
  },
  "tv-many-8": {
    kind: "tv",
    build() {
      const h = answer(withCategory("wel-008", 8), 70);
      say(h, LONG);
      return { h, left: 11_000 };
    },
  },
  "tv-ok": {
    kind: "tv",
    build() {
      const h = answer(withCategory("wel-008", 6), 6);
      say(h, "Demokratische Republik Kongo");
      return { h };
    },
  },
  "tv-out-8": { kind: "tv", build: () => ({ h: knockOut(answer(withCategory("wel-001", 8), 10), 6, true) }) },
  "tv-pass": {
    kind: "tv",
    build() {
      const h = answer(withCategory("wel-001", 4), 5);
      const s = running(h)!;
      h.input(s.current, { type: "pass", turn: turnOf(h), to: s.players.find((p) => p.id !== s.current)!.id });
      return { h };
    },
  },
  "tv-roundend": { kind: "tv", build: () => ({ h: knockOut(answer(withCategory("oes-012", 4), 5), 1) }) },
  "tv-roundend-8": { kind: "tv", build: () => ({ h: knockOut(answer(withCategory("wel-008", 8), 20), 1) }) },
  "tv-final": { kind: "tv", build: () => ({ h: toFinal(4) }) },
  "tv-final-8": { kind: "tv", build: () => ({ h: toFinal(8) }) },

  "ctl-intro": { kind: "ctl", build: () => ({ h: start(3), me: "p1" }) },
  "ctl-category": { kind: "ctl", build: () => ({ h: withCategory("wel-007", 5), me: "p1" }) },
  "ctl-mine": {
    kind: "ctl",
    build() {
      const h = answer(withCategory("wel-007", 5), 7);
      say(h, "Atlantis");
      return { h, me: cur(h), left: 9_000 };
    },
  },
  "ctl-mine-long": {
    kind: "ctl",
    build() {
      const h = answer(withCategory("wel-007", 8), 9);
      say(h, LONG);
      return { h, me: cur(h), left: 4_000 };
    },
  },
  "ctl-pass-8": { kind: "ctl", build: () => {
    const h = answer(withCategory("wel-007", 8), 9);
    return { h, me: cur(h), left: 12_000 };
  } },
  "ctl-other": {
    kind: "ctl",
    build() {
      const h = answer(withCategory("wel-007", 5), 7);
      const s = running(h)!;
      return { h, me: s.players.find((p) => p.id !== s.current && p.id !== s.next)!.id, left: 9_000 };
    },
  },
  "ctl-out": {
    kind: "ctl",
    build() {
      const h = knockOut(answer(withCategory("wel-007", 5), 7), 3);
      return { h, me: h.lastTv()!.players.find((p) => p.out)!.id, left: 9_000 };
    },
  },
  "ctl-roundend": {
    kind: "ctl",
    build() {
      const h = knockOut(answer(withCategory("wel-007", 5), 7), 1);
      return { h, me: h.lastTv()!.players.find((p) => !p.out)!.id, host: true };
    },
  },
  "ctl-final": { kind: "ctl", build: () => ({ h: toFinal(4), me: "p1", host: true }) },
};

const FRAME_TV = `
:root { --bg:#120f24; --p0:#ff5a5f; --p1:#3fa7ff; --p2:#3ddc84; --p3:#ffc93c; --p4:#b26bff; --p5:#ff8a3d; --p6:#2ee6d6; --p7:#ff5fbf; color-scheme: dark; }
html { font-size: calc(100vh / 60); }
html, body { margin: 0; height: 100%; overflow: hidden; background: var(--bg); color: #f3f7ff; font-family: Roboto, "Segoe UI", Arial, system-ui, sans-serif; }
#root { position: absolute; top: 0; left: 0; width: 100%; height: 100%; }
`;
const FRAME_CTL = `
:root { --bg:#111528; --text:#f3f7ff; --ink:#0e1224; --p0:#ff4d4d; --p1:#4da6ff; --p2:#4dff88; --p3:#ffd24d; --p4:#c34dff; --p5:#ff8a3d; --p6:#2ee6d6; --p7:#ff5fbf; color-scheme: dark; }
html, body { margin: 0; height: 100%; background: var(--bg); color: var(--text); font: 16px/1.4 ui-rounded, "SF Pro Rounded", Nunito, system-ui, sans-serif; }
#root { height: 100%; }
.screen { min-height: 100%; box-sizing: border-box; display: flex; flex-direction: column; padding: 12px 20px 0; max-width: 560px; margin: 0 auto; }
.selfbar { display: flex; align-items: center; margin: -12px -20px 0; padding: 14px 20px; color: var(--ink); border-radius: 0 0 28px 28px; font-weight: 800; font-size: 1.25rem; }
.stage { flex: 1 0 auto; display: flex; flex-direction: column; margin: 0 -20px; }
.stage__view { flex: 1; display: flex; flex-direction: column; padding: 16px; }
`;
const SKIPPABLE = new Set(["category", "roundEnd", "final"]);

function skipButton(css: string): void {
  const skip = document.createElement("div");
  skip.className = "preview-skip";
  skip.textContent = "Weiter ⏭";
  skip.setAttribute("style", css);
  document.body.appendChild(skip);
}

function main(): void {
  const name = new URLSearchParams(location.search).get("scene") ?? "tv-turn-5";
  const scene = SCENES[name];
  const root = document.getElementById("root")!;
  if (!scene) {
    root.textContent = `Unbekannte Szene. Verfügbar: ${Object.keys(SCENES).join(", ")}`;
    return;
  }
  const { h, me, left, host = false } = scene.build();
  const s = h.lastTv()!;
  const roomPlayers: Player[] = h.players.map((p, i) => ({ ...p, connected: i !== 2 || h.players.length < 5, isHost: i === 0 }));
  // Eingefrorene Uhr: Vorschau zeigt immer denselben Moment.
  const clock = s.endsAt - (left ?? Math.min(5_000, s.durationMs));
  const base = { gameId: "einerbleibt", settings: {}, getPlayers: () => roomPlayers, getGamePlayerIds: () => h.players.map((p) => p.id), serverNow: () => clock };
  const style = document.createElement("style");
  style.textContent = scene.kind === "tv" ? FRAME_TV : FRAME_CTL;
  document.head.appendChild(style);
  if (scene.kind === "tv") {
    const v = tvView();
    v.mount(root, { ...base, kind: "tv" } satisfies TvViewApi);
    v.update(s);
    // Attrappe des „Weiter ⏭“-Knopfs von tv-web in überspringbaren Phasen.
    if (SKIPPABLE.has(s.phase)) {
      skipButton("position:absolute;right:3rem;bottom:2.6rem;z-index:20;padding:0.9rem 2.2rem;font-size:1.7rem;font-weight:800;border-radius:99rem;background:rgba(44,37,84,0.92);box-shadow:0 0 0 0.3rem #ffd24d;color:#fff");
    }
    return;
  }
  const self = roomPlayers.find((p) => p.id === me)!;
  root.innerHTML = `<main class="screen"><div class="selfbar" style="background:var(--p${self.color})"></div><section class="stage"><div class="stage__view"></div></section></main>`;
  root.querySelector(".selfbar")!.textContent = self.name;
  const v = controllerView();
  v.mount(root.querySelector<HTMLElement>(".stage__view")!, {
    ...base,
    kind: "controller",
    playerId: self.id,
    isHost: () => host,
    sendInput: (input) => console.log("sendInput", input),
    vibrate: () => {},
  } satisfies ControllerViewApi);
  v.update(h.lastView(self.id)!);
  // Attrappe des schwebenden „Weiter“-Knopfs der controller-pwa (nur Host).
  if (host && SKIPPABLE.has(s.phase)) {
    skipButton("position:fixed;right:16px;bottom:16px;z-index:40;min-height:52px;line-height:52px;padding:0 22px;border-radius:999px;background:#ff4d4d;color:#0e1224;font-weight:800");
  }
}

main();
