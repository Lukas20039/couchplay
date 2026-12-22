// Löst die laufende Aufgabe für Tests und Preview – wie ein Mensch nur aus dem öffentlichen Zustand,
// also zugleich eine unabhängige Gegenprobe zur Lösung des Servers.
import type { GameHarness } from "@couchplay/game-sdk/testing";
import { QUESTIONS } from "../src/data/index.js";
import { CLAIMS, COUNTABLES, GROUPS, OPPOSITES } from "../src/data/pools.js";
import { colorName } from "../src/i18n/de.js";
import type { RfPlayerView, RfTvState } from "../src/shared.js";

type H = GameHarness<RfTvState, RfPlayerView>;
type Play = Extract<RfTvState, { phase: "play" }>;
export type Plan = { ids: number[] } | { taps: number } | { press: boolean } | { waitForGreen: true };
export type Puzzle = Pick<Play, "kind" | "instruction" | "stage" | "pad"> & { items?: string[] | null };

const toNum = (s: string): number => Number(s.replace("−", "-"));
const STEP: Record<string, number> = { RECHTS: 1, LINKS: -1, ÜBER: -3, UNTER: 3 };
const TURN: Record<string, string> = { LINKS: "RECHTS", RECHTS: "LINKS", OBEN: "UNTEN", UNTEN: "OBEN" };

/** Richtige Handlung für eine Aufgabe. */
export function planFor(s: Puzzle): Plan {
  const text = s.instruction;
  const labels = s.pad.tiles.map((x) => x.text ?? x.icon ?? "");
  const nums = labels.map(toNum);
  const one = (i: number): Plan => ({ ids: [i] });
  const stageText = s.stage.type === "text" ? s.stage.text : "";
  switch (s.kind) {
    case "fangfrage":
      return one(labels.indexOf(QUESTIONS.find((q) => q.text === text)!.right));
    case "farbe": {
      if (s.stage.type !== "word") throw new Error("word erwartet");
      const want = text.includes("SCHRIFT") ? colorName(s.stage.ink).toUpperCase() : s.stage.text;
      return one(labels.findIndex((l) => l.toUpperCase() === want));
    }
    case "verboten":
      return one(labels.findIndex((l) => !text.toLowerCase().includes(l.toLowerCase())));
    case "zahl": {
      const sorted = [...nums].sort((a, b) => a - b);
      const want = text.includes("GRÖSSTEN")
        ? sorted.at(-1)
        : text.includes("KLEINSTEN")
          ? sorted[0]
          : text.includes("ZWEIT")
            ? sorted.at(-2)
            : text.includes("UNGERADE")
              ? sorted.filter((n) => n % 2 !== 0).at(-1)
              : sorted.find((n) => n % 2 === 0);
      return one(nums.indexOf(want!));
    }
    case "reihe": {
      const letters = /[A-Z]/.test(labels[0]!);
      const ids = labels.map((_, i) => i).sort((a, b) => (letters ? (labels[a]! < labels[b]! ? -1 : 1) : nums[a]! - nums[b]!));
      return { ids: /GRÖSSTE|VERKEHRT/.test(text) ? ids.reverse() : ids };
    }
    case "aussenseiter": {
      const groups = labels.map((l) => GROUPS.find((g) => g.words.includes(l))!.label);
      return one(groups.findIndex((g) => groups.filter((x) => x === g).length === 1));
    }
    case "zaehlen": {
      const items = s.items!;
      const asked = COUNTABLES.flat().find((c) => text.includes(c.plural));
      const hits = asked ? items.filter((i) => i === asked.icon).length : items.length;
      return one(nums.indexOf(text.includes("KEINE") ? items.length - hits : hits));
    }
    case "licht":
      return { waitForGreen: true };
    case "tippen": {
      const word = /„(.+)“/.exec(text)?.[1];
      const n = Number(/(\d+)\sMal/.exec(text)?.[1]);
      return { taps: word ? word.length : text.includes("WENIGER") ? n - 1 : text.includes("DOPPELT") ? n * 2 : n };
    }
    case "gegenteil": {
      const dir = /Drück (\S+)!“/.exec(text)?.[1];
      if (dir) return one(labels.findIndex((l) => l.includes(TURN[dir]!)));
      const word = /„(.+)“/.exec(text)![1]!;
      const pair = OPPOSITES.find((p) => p.includes(word))!;
      return one(labels.indexOf(pair[0] === word ? pair[1] : pair[0]));
    }
    case "rechnung": {
      const m = /^(\d+) (.) (\d+) (.) (\d+) = \?$/.exec(stageText)!;
      const [a, b, c] = [Number(m[1]), Number(m[3]), Number(m[5])];
      return one(nums.indexOf(m[4] === "×" ? a + b * c : m[4] === ":" ? a + b / c : m[2] === "×" ? a * b + c : a - b + c));
    }
    case "buchstaben":
      return one(nums.indexOf(stageText.toUpperCase().split(/Buchstabe (.) im/.exec(text)![1]!).length - 1));
    case "bedingung": {
      if (text.includes("FINGER WEG")) return { press: false };
      if (text.includes("DRÜCK IHN")) return { press: true };
      const m = /(\d+) × (\d+) = (\d+)/.exec(text);
      const isTrue = m ? Number(m[1]) * Number(m[2]) === Number(m[3]) : CLAIMS.find(([c]) => text.endsWith(c))![1];
      return { press: text.includes("FALSCH") ? !isTrue : isTrue };
    }
    case "nachbar": {
      const from = labels.findIndex((l) => text.includes(l));
      return one([...text.matchAll(/RECHTS|LINKS|ÜBER|UNTER/g)].reduce((pos, m) => pos + STEP[m[0]]!, from));
    }
    case "einzel":
      return one(labels.findIndex((l) => labels.indexOf(l) === labels.lastIndexOf(l)));
  }
}

function current(h: H): { s: Play; plan: Plan } {
  const s = h.lastTv()!;
  if (s.phase !== "play") throw new Error(`play erwartet, war ${s.phase}`);
  const watch = h.tvStates.filter((x) => x.phase === "watch").at(-1);
  return { s, plan: planFor({ ...s, items: watch?.phase === "watch" ? watch.items : null }) };
}

/** Löst richtig (wartet nötigenfalls auf Grün). Liefert die getippten Knöpfe. */
export function solve(h: H, id: string, opts: { finish?: boolean } = {}): number[] {
  const { s, plan } = current(h);
  const n = s.index;
  const tap = (tile: number) => h.input(id, { type: "tap", n, id: tile });
  if ("waitForGreen" in plan) {
    for (let i = 0; i < 1_000; i++) {
      const cur = h.lastTv()!;
      if (cur.phase !== "play" || (cur.stage.type === "light" && cur.stage.light === "gruen")) break;
      h.advance(50);
    }
    tap(0);
    return [0];
  }
  if ("press" in plan) {
    if (plan.press) tap(0);
    return [];
  }
  if ("taps" in plan) {
    for (let i = 0; i < plan.taps; i++) tap(0);
    if (opts.finish !== false) h.input(id, { type: "done", n });
    return [];
  }
  plan.ids.forEach(tap);
  return plan.ids;
}

/** Tappt in die Falle (nur Aufgaben mit Auswahl oder Reihenfolge). */
export function trap(h: H, id: string): void {
  const { s, plan } = current(h);
  if (!("ids" in plan)) throw new Error(`trap: ${s.kind} nicht unterstützt`);
  const wrong = s.pad.tiles.find((x) =>
    s.kind === "verboten" ? s.instruction.toLowerCase().includes(x.text!.toLowerCase()) : x.id !== plan.ids[0],
  )!;
  h.input(id, { type: "tap", n: s.index, id: wrong.id });
}
