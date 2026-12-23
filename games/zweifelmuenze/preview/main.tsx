// Vorschau der TV- und Controller-View mit echten Zuständen aus der Serverlogik. Aufruf: /?scene=<name>
import type { ControllerViewApi, TvViewApi } from "@couchplay/game-sdk/client";
import { createTestHarness, makePlayers, type GameHarness } from "@couchplay/game-sdk/testing";
import type { AvatarId, Player } from "@couchplay/protocol";
import controllerView from "../src/controller/index.js";
import { ALL_QUESTIONS } from "../src/data/index.js";
import game from "../src/server/index.js";
import { TIMING, type ZmPlayerView, type ZmTvState } from "../src/shared.js";
import tvView from "../src/tv/index.js";

type H = GameHarness<ZmTvState, ZmPlayerView>;
const NAMES = ["Anna", "Ben", "Cleo", "Dino", "Ella", "Finn", "Gustav-Adolf", "Maximilian der 1."];
const AVATARS: AvatarId[] = ["fuchs", "panda", "katze", "frosch", "eule", "tiger", "pinguin", "krake"];
const people = (n: number) => makePlayers(n).map((p, i) => ({ ...p, name: NAMES[i]!, avatar: AVATARS[i]!, color: i }));
const WRONG = ["Klagenfurt", "Keine Ahnung, vielleicht Pi", "Schnitzel", "Ein ziemlich langer Text mit 40 Zeichen!!"];

const start = (n = 8, hidden = "turn"): H => createTestHarness<ZmTvState, ZmPlayerView>(game, { players: people(n), settings: { hidden, rounds: 3 }, seed: 5 });
/** p1 (verdeckt) weiß es, wenn `known`; sonst jede zweite Person richtig, eine passt. */
function answerAll(h: H, known: boolean): H {
  const text = (h.lastTv() as { text: string }).text;
  const sol = ALL_QUESTIONS.find((q) => q.text === text)!.answers[0]!;
  h.players.forEach((p, i) => h.input(p.id, { type: "answer", text: i === 0 ? (known ? sol : WRONG[3]!) : i === 4 ? null : i % 2 === 1 ? sol : WRONG[i % 4]! }));
  return h;
}
const toAnswer = (h: H): H => (h.advance(TIMING.introMs), h);
const toDraw = (h: H, known = false): H => answerAll(toAnswer(h), known);
const toDoubt = (h: H, known = false): H => (toDraw(h, known).advance(TIMING.drawMs), h.input("p1", { type: "claim", claim: "sure" }), h);
const decideAll = (h: H): H => {
  h.players.forEach((p, i) => h.input(p.id, { type: "decide", doubt: i % 2 === 1 }));
  return h;
};
const toResult = (h: H, known = false): H => (decideAll(toDoubt(h, known)).advance(TIMING.flipMs), h);
const toFinal = (h: H): H => {
  for (let i = 0; i < 400 && h.lastTv()!.phase !== "final"; i++) {
    const s = h.lastTv()!;
    if (s.phase === "answer" && s.done.length === 0) answerAll(h, i % 2 === 0);
    else if (s.phase === "doubt" && s.decided.length === 0) decideAll(h);
    else if (!h.skip()) h.advance(1000);
  }
  return h;
};

/** at: Serverzeit für die Darstellung. */
type Built = { h: H; me?: string; at?: (s: ZmTvState) => number };
const tv = (h: () => H, at?: Built["at"]) => ({ kind: "tv" as const, build: (): Built => ({ h: h(), ...(at ? { at } : {}) }) });
const ctl = (me: string, h: () => H) => ({ kind: "ctl" as const, build: (): Built => ({ h: h(), me }) });
const some = (h: H): H => (["p2", "p3", "p6"].forEach((id) => h.input(id, { type: "decide", doubt: id !== "p3" })), h);

const SCENES: Record<string, { kind: "tv" | "ctl"; build: () => Built }> = {
  "tv-intro": tv(() => start()),
  "tv-answer": tv(() => {
    const h = toAnswer(start());
    ["p1", "p3", "p4"].forEach((id) => h.input(id, { type: "answer", text: "x" }));
    return h;
  }),
  "tv-pick": tv(() => toDraw(start(8, "pick"))),
  "tv-spin": tv(() => toDraw(start(8, "random")), (s) => (s.phase === "draw" ? s.startedAt + 900 : 0)),
  "tv-draw": tv(() => toDraw(start(8, "random"))),
  "tv-doubt-8": tv(() => some(toDoubt(start()))),
  "tv-doubt-3": tv(() => toDoubt(start(3))),
  "tv-flip": tv(() => decideAll(toDoubt(start()))),
  "tv-wrong-8": tv(() => toResult(start())),
  "tv-right-4": tv(() => toResult(start(4), true)),
  "tv-notarget": tv(() => {
    const h = toAnswer(start());
    h.advance(40_000);
    return h;
  }),
  "tv-final": tv(() => toFinal(start())),
  "ctl-answer": ctl("p1", () => toAnswer(start())),
  "ctl-pick": ctl("p1", () => toDraw(start(8, "pick"))),
  "ctl-bluff": ctl("p1", () => toDoubt(start())),
  "ctl-doubt": ctl("p2", () => toDoubt(start())),
  "ctl-decided": ctl("p2", () => some(toDoubt(start()))),
  "ctl-result-self": ctl("p1", () => toResult(start())),
  "ctl-result": ctl("p2", () => toResult(start(), true)),
  "ctl-final": ctl("p1", () => toFinal(start())),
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
  const name = params.get("scene") ?? "tv-doubt-8";
  const scene = SCENES[name];
  const root = document.getElementById("root")!;
  if (!scene) {
    root.textContent = `Unbekannte Szene. Verfügbar: ${Object.keys(SCENES).join(", ")}`;
    return;
  }
  const { h, me, at } = scene.build();
  const roomPlayers: Player[] = h.players.map((p, i) => ({ ...p, connected: i !== 2, isHost: i === 0 }));
  const s = h.lastTv()!;
  const from = at ? at(s) : "endsAt" in s ? s.endsAt - 9_000 : s.phase === "draw" ? s.startedAt + 9_000 : 0;
  const loadedAt = Date.now();
  const live = params.get("live") === "1";
  const serverNow = (): number => (live ? from + Date.now() - loadedAt : from);
  const base = { gameId: "zweifelmuenze", settings: {}, getPlayers: () => roomPlayers, getGamePlayerIds: () => h.players.map((p) => p.id), serverNow };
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
