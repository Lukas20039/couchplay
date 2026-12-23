// Vorschau der TV- und Controller-View mit echten Zuständen aus der Serverlogik.
// Aufruf: /?scene=<name>, ein bestimmtes Rätsel mit /?scene=tv-question&id=lp-058
import type { ControllerViewApi, TvViewApi } from "@couchplay/game-sdk/client";
import { createTestHarness, makePlayers, type GameHarness } from "@couchplay/game-sdk/testing";
import type { AvatarId, Player } from "@couchplay/protocol";
import controllerView from "../src/controller/index.js";
import { ALL_QUESTIONS, type Question } from "../src/data/index.js";
import game from "../src/server/index.js";
import { TIMING, type LpPlayerView, type LpPrompt, type LpTvState } from "../src/shared.js";
import tvView from "../src/tv/index.js";

type H = GameHarness<LpTvState, LpPlayerView>;
const NAMES = ["Anna", "Ben", "Cleo", "Dino", "Ella", "Finn", "Gustav-Adolf", "Maximilian der 1."];
const AVATARS: AvatarId[] = ["fuchs", "panda", "katze", "frosch", "eule", "tiger", "pinguin", "krake"];
const people = (n: number) => makePlayers(n).map((p, i) => ({ ...p, name: NAMES[i]!, avatar: AVATARS[i]!, color: i }));
const start = (n = 8): H => createTestHarness<LpTvState, LpPlayerView>(game, { players: people(n), settings: { ladder: "long", lives: 2 }, seed: 5 });

const questionOf = (h: H): Question => ALL_QUESTIONS.find((q) => q.id === (h.lastTv() as { prompt: LpPrompt }).prompt.id)!;
function answer(h: H, id: string, right: boolean): void {
  const { prompt } = h.lastTv() as { prompt: LpPrompt };
  const q = questionOf(h);
  if (prompt.options) h.input(id, { type: "choice", index: prompt.options.findIndex((o) => (o === q.answer) === right) });
  else h.input(id, { type: "text", text: right ? q.answer : "Keine Ahnung, vielleicht 42" });
}
/** Bis zur Frage der Stufe `step`; davor antwortet Person i nur richtig, wenn die Stufe leicht genug für sie ist. */
function toQuestion(h: H, step: number): H {
  h.advance(TIMING.introMs + TIMING.stepMs);
  while (h.lastTv()!.step < step) {
    answerAll(h);
    h.advance(TIMING.revealMs + TIMING.stepMs);
  }
  return h;
}
const answerAll = (h: H): H => (h.players.forEach((p, i) => answer(h, p.id, h.lastTv()!.step < 15 - i * 2)), h);
const toStep = (h: H, step: number): H => (answerAll(toQuestion(h, step - 1)).advance(TIMING.revealMs), h);

const SCENES: Record<string, { me?: string; build: () => H }> = {
  "tv-intro": { build: () => start() },
  "tv-step-50": { build: () => toStep(start(), 4) },
  "tv-step-1": { build: () => toStep(start(), 14) },
  "tv-question": {
    build: () => {
      const h = toQuestion(start(), 8);
      ["p1", "p3", "p8"].forEach((id) => answer(h, id, true));
      return h;
    },
  },
  "tv-reveal": { build: () => answerAll(toQuestion(start(), 8)) },
  "tv-jackpot": { build: () => answerAll(toQuestion(start(), 14)) },
  "tv-final": { build: () => h0() },
  "ctl-step": { me: "p8", build: () => toStep(start(), 4) },
  "ctl-question": { me: "p1", build: () => toQuestion(start(), 8) },
  "ctl-locked": { me: "p1", build: () => (((h) => (answer(h, "p1", true), h)))(toQuestion(start(), 8)) },
  "ctl-reveal": { me: "p1", build: () => answerAll(toQuestion(start(), 8)) },
  "ctl-reveal-wrong": { me: "p7", build: () => answerAll(toQuestion(start(), 3)) },
  "ctl-jackpot": { me: "p1", build: () => answerAll(toQuestion(start(), 14)) },
  "ctl-final": { me: "p1", build: () => h0() },
};
function h0(): H {
  const h = answerAll(toQuestion(start(), 14));
  h.advance(TIMING.revealMs);
  return h;
}

const FRAME_TV = `
:root { --bg:#0e1224; --p0:#ff5a5f; --p1:#3fa7ff; --p2:#3ddc84; --p3:#ffc93c; --p4:#b26bff; --p5:#ff8a3d; --p6:#2ee6d6; --p7:#ff5fbf; color-scheme: dark; }
html { font-size: calc(100vh / 60); }
html, body { margin: 0; height: 100%; overflow: hidden; background: var(--bg); color: #f3f7ff; font-family: Roboto, "Segoe UI", Arial, system-ui, sans-serif; }
#root { position: absolute; top: 0; left: 0; width: 100%; height: 100%; }
`;
const FRAME_CTL = `
:root { --bg:#111528; --text:#f3f7ff; --ink:#0e1224; --p0:#ff4d4d; --p1:#4da6ff; --p2:#4dff88; --p3:#ffd24d; --p4:#c34dff; --p6:#4dfff0; --p7:#ff4dc4; color-scheme: dark; }
html, body { margin: 0; height: 100%; overflow: hidden; background: var(--bg); color: var(--text); font: 16px/1.4 ui-rounded, "SF Pro Rounded", Nunito, system-ui, sans-serif; }
#root { height: 100%; }
.screen { height: 100%; box-sizing: border-box; display: flex; flex-direction: column; padding: 12px 20px 0; max-width: 560px; margin: 0 auto; }
.selfbar { display: flex; align-items: center; margin: -12px -20px 0; padding: 14px 20px; background: var(--p0); color: var(--ink); border-radius: 0 0 28px 28px; font-weight: 800; font-size: 1.25rem; }
.stage { flex: 1 0 auto; display: flex; flex-direction: column; margin: 0 -20px; }
.stage__view { flex: 1; display: flex; flex-direction: column; padding: 16px; }
`;

/** Setzt ein anderes Rätsel in einen Zustand ein (Frage oder Auflösung). */
function withQuestion<T extends LpTvState | LpPlayerView>(s: T, q: Question): T {
  const options = q.wrong ? [q.answer, ...q.wrong] : null;
  const prompt: LpPrompt = { id: q.id, level: q.level, text: q.text, visual: q.visual, options, numeric: options === null && /^\d+$/.test(q.answer) };
  return { ...s, ...("prompt" in s ? { prompt } : {}), ...("solution" in s ? { solution: { answer: q.answer, explanation: q.explanation } } : {}) };
}

function main(): void {
  const params = new URLSearchParams(location.search);
  const scene = SCENES[params.get("scene") ?? "tv-question"];
  const root = document.getElementById("root")!;
  if (!scene) {
    root.textContent = `Unbekannte Szene. Verfügbar: ${Object.keys(SCENES).join(", ")}`;
    return;
  }
  const h = scene.build();
  const roomPlayers: Player[] = h.players.map((p, i) => ({ ...p, connected: i !== 2, isHost: i === 0 }));
  const s = h.lastTv()!;
  const from = "endsAt" in s ? s.endsAt - 9_000 : 0;
  const base = { gameId: "letztesprozent", settings: {}, getPlayers: () => roomPlayers, getGamePlayerIds: () => h.players.map((p) => p.id), serverNow: () => from };
  const style = document.createElement("style");
  style.textContent = scene.me ? FRAME_CTL : FRAME_TV;
  document.head.appendChild(style);

  let show: (q: Question | null) => void;
  if (!scene.me) {
    const v = tvView();
    v.mount(root, { ...base, kind: "tv" } satisfies TvViewApi);
    show = (q) => v.update(q ? withQuestion(s, q) : s);
  } else {
    const id = scene.me;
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
    const own = h.lastView(id)!;
    show = (q) => v.update(q ? withQuestion(own, q) : own);
  }
  // Für shots.mjs: alle Rätsel der Reihe nach in denselben Aufbau setzen.
  Object.assign(window, { lpIds: ALL_QUESTIONS.map((q) => q.id), lpShow: (id: string) => show(ALL_QUESTIONS.find((q) => q.id === id)!) });
  show(ALL_QUESTIONS.find((q) => q.id === params.get("id")) ?? null);
}

main();
