// Vorschau der TV- und Controller-View mit echten Zuständen aus der Serverlogik. Aufruf: /?scene=<name>
import type { ControllerViewApi, TvViewApi } from "@couchplay/game-sdk/client";
import { createTestHarness, makePlayers, type GameHarness } from "@couchplay/game-sdk/testing";
import type { AvatarId, Player } from "@couchplay/protocol";
import { render } from "preact";
import { buildShoe, handValue } from "../src/cards.js";
import controllerView from "../src/controller/index.js";
import game from "../src/server/index.js";
import { TIMING, type BjPlayerView, type BjTvState } from "../src/shared.js";
import tvView from "../src/tv/index.js";
import { CardFace } from "../src/ui/card.js";

type H = GameHarness<BjTvState, BjPlayerView>;
const NAMES = ["Anna", "Ben", "Cleo", "Dino", "Ella", "Finn", "Gustav-Adolf", "Maximilian der 1."];
const AVATARS: AvatarId[] = ["fuchs", "panda", "katze", "frosch", "eule", "tiger", "pinguin", "krake"];
const BETS = [160, 50, 500, 20, 100, 370, 10, 1000];
const people = (n: number) => makePlayers(n).map((p, i) => ({ ...p, name: NAMES[i]!, avatar: AVATARS[i]!, color: i }));
const start = (n: number, seed: number): H => createTestHarness<BjTvState, BjPlayerView>(game, { players: people(n), seed, settings: { rounds: 3 } });

function toPlay(n: number, seed: number): H {
  const h = start(n, seed);
  h.advance(TIMING.introMs);
  h.players.forEach((p, i) => h.input(p.id, { type: "bet", amount: BETS[i]! }));
  h.advance(TIMING.dealBaseMs + (n + 1) * 2 * TIMING.dealCardMs);
  return h;
}
/** Teilt, wo es geht, und zieht bis mindestens `until`; `rounds` begrenzt die Entscheidungen je Person. */
function play(h: H, until: number, rounds: number): H {
  for (let r = 0; r < rounds; r++) {
    for (const p of h.players) {
      const v = h.lastView(p.id)!;
      if (v.phase !== "play" || v.active < 0) continue;
      const cards = v.hands[v.active]!.cards;
      const action = v.actions.includes("split") ? "split" : handValue(cards).total < until ? "hit" : "stand";
      h.input(p.id, { type: "act", action, hand: v.active, cards: cards.length });
    }
  }
  return h;
}
const until = (h: H, phase: string): H => {
  for (let i = 0; i < 400 && h.lastTv()!.phase !== phase; i++) {
    if (h.lastTv()!.phase === "bet") h.players.forEach((p, j) => h.input(p.id, { type: "bet", amount: Math.min(BETS[j]!, Math.floor(h.lastView(p.id)!.chips / 10) * 10) }));
    play(h, 15, 1);
    h.advance(700);
  }
  return h;
};
/** Erster Seed, bei dem der Zustand passt. */
function find(build: (seed: number) => H, ok: (h: H) => boolean): H {
  for (let seed = 1; seed < 4000; seed++) {
    const h = build(seed);
    if (ok(h)) return h;
  }
  throw new Error("kein passender Seed");
}
const splits = (h: H): number => {
  const s = h.lastTv()!;
  return "seats" in s ? s.seats.filter((x) => x.hands.length > 1).length : 0;
};
const inPlay = (h: H): boolean => h.lastTv()!.phase === "play";
const outcome = (h: H, want: string): boolean => {
  const v = h.lastView("p1")!;
  return v.phase === "result" && v.hands[0]?.outcome === want;
};

const SCENES: Record<string, { me?: string; build: () => H }> = {
  "tv-intro": { build: () => start(8, 1) },
  "tv-bet": {
    build: () => {
      const h = start(8, 1);
      h.advance(TIMING.introMs);
      ["p1", "p3", "p6", "p8"].forEach((id) => h.input(id, { type: "bet", amount: BETS[Number(id[1]) - 1]! }));
      h.input("p4", { type: "bet", amount: 0 });
      return h;
    },
  },
  "tv-play-1": { build: () => find((s) => toPlay(1, s), inPlay) },
  "tv-play-3": { build: () => find((s) => play(toPlay(3, s), 14, 2), (h) => inPlay(h) && splits(h) === 1) },
  "tv-play-4": { build: () => find((s) => play(toPlay(4, s), 17, 2), (h) => inPlay(h) && splits(h) === 2) },
  "tv-play-8": { build: () => find((s) => play(toPlay(8, s), 17, 2), (h) => inPlay(h) && splits(h) === 3) },
  "tv-result-5": { build: () => find((s) => until(play(toPlay(5, s), 17, 6), "result"), (h) => splits(h) === 1) },
  "tv-result-8": { build: () => find((s) => until(play(toPlay(8, s), 17, 6), "result"), (h) => splits(h) === 2) },
  "tv-final": { build: () => until(start(8, 3), "final") },
  "ctl-bet": {
    me: "p1",
    build: () => {
      const h = until(toPlay(2, 4), "result");
      h.advance(TIMING.resultMs);
      return h;
    },
  },
  "ctl-placed": {
    me: "p1",
    build: () => {
      const h = start(2, 1);
      h.advance(TIMING.introMs);
      h.input("p1", { type: "bet", amount: 160 });
      return h;
    },
  },
  "ctl-play": { me: "p1", build: () => find((s) => toPlay(2, s), (h) => ((v) => v.phase === "play" && v.actions.includes("split"))(h.lastView("p1")!)) },
  "ctl-many": { me: "p1", build: () => find((s) => play(toPlay(2, s), 17, 6), (h) => ((v) => v.phase === "play" && v.hands[0]!.cards.length >= 5)(h.lastView("p1")!)) },
  "ctl-split": { me: "p1", build: () => find((s) => play(toPlay(2, s), 17, 2), (h) => ((v) => v.phase === "play" && v.hands.length > 1 && v.active >= 0)(h.lastView("p1")!)) },
  "ctl-win": { me: "p1", build: () => find((s) => until(play(toPlay(2, s), 17, 6), "result"), (h) => outcome(h, "blackjack")) },
  "ctl-result-split": { me: "p1", build: () => find((s) => until(play(toPlay(2, s), 17, 8), "result"), (h) => ((v) => v.phase === "result" && v.hands.length > 1)(h.lastView("p1")!)) },
  "ctl-final": { me: "p1", build: () => until(start(8, 3), "final") },
};

const FRAME_TV = `
:root { --bg:#0e1224; --p0:#ff5a5f; --p1:#3fa7ff; --p2:#3ddc84; --p3:#ffc93c; --p4:#b26bff; --p5:#ff8a3d; --p6:#2ee6d6; --p7:#ff5fbf; color-scheme: dark; }
html { font-size: calc(100vh / 60); }
html, body { margin: 0; height: 100%; overflow: hidden; background: var(--bg); color: #f3f7ff; font-family: Roboto, "Segoe UI", Arial, system-ui, sans-serif; }
#root { position: absolute; top: 0; left: 0; width: 100%; height: 100%; }
`;
const FRAME_CTL = `
:root { --bg:#111528; --text:#f3f7ff; --ink:#0e1224; --p0:#ff4d4d; color-scheme: dark; }
html, body { margin: 0; height: 100%; overflow: hidden; background: var(--bg); color: var(--text); font: 16px/1.4 ui-rounded, "SF Pro Rounded", Nunito, system-ui, sans-serif; }
#root { height: 100%; }
.screen { height: 100%; box-sizing: border-box; display: flex; flex-direction: column; padding: 12px 20px 0; max-width: 560px; margin: 0 auto; }
.selfbar { display: flex; align-items: center; margin: -12px -20px 0; padding: 14px 20px; background: var(--p0); color: var(--ink); border-radius: 0 0 28px 28px; font-weight: 800; font-size: 1.25rem; }
.stage { flex: 1 0 auto; display: flex; flex-direction: column; margin: 0 -20px; }
.stage__view { flex: 1; display: flex; flex-direction: column; padding: 16px; }
`;

function main(): void {
  const name = new URLSearchParams(location.search).get("scene") ?? "tv-play-8";
  const root = document.getElementById("root")!;
  const style = document.createElement("style");
  document.head.appendChild(style);
  if (name === "cards") {
    style.textContent = "body { margin: 20px; background: #0f6a42; font-family: Georgia, serif; } svg { width: 130px; height: 182px; margin: 5px; }";
    render([...new Set(buildShoe(1)), null].map((c) => <CardFace key={c} card={c} />), root);
    return;
  }
  const scene = SCENES[name];
  if (!scene) {
    root.textContent = `Unbekannte Szene. Verfügbar: cards, ${Object.keys(SCENES).join(", ")}`;
    return;
  }
  style.textContent = scene.me ? FRAME_CTL : FRAME_TV;
  const h = scene.build();
  const roomPlayers: Player[] = h.players.map((p, i) => ({ ...p, connected: i !== 6, isHost: i === 0 }));
  const s = h.lastTv()!;
  const from = "endsAt" in s ? s.endsAt - 9_000 : 0;
  const base = { gameId: "blackjack", settings: {}, getPlayers: () => roomPlayers, getGamePlayerIds: () => h.players.map((p) => p.id), serverNow: () => from };
  if (!scene.me) {
    const v = tvView();
    v.mount(root, { ...base, kind: "tv" } satisfies TvViewApi);
    v.update(s);
    return;
  }
  root.innerHTML = `<main class="screen"><div class="selfbar">Anna</div><section class="stage"><div class="stage__view"></div></section></main>`;
  const v = controllerView();
  v.mount(root.querySelector<HTMLElement>(".stage__view")!, {
    ...base,
    kind: "controller",
    playerId: scene.me,
    isHost: () => false,
    sendInput: (input) => console.log("sendInput", input),
    vibrate: () => {},
  } satisfies ControllerViewApi);
  v.update(h.lastView(scene.me)!);
}

main();
