// Erzeugt Aufgaben. Alles Zufällige kommt aus dem übergebenen Rng (ctx.rng) – gleicher Seed, gleiche Aufgaben.
// Ein Task besteht aus dem öffentlichen Teil (instruction, stage, pad) und dem geheimen (rule, solution, answer, why),
// der erst bei der Auflösung verschickt wird.
import type { Rng } from "@couchplay/game-sdk";
import { BASE_MS, COLOR_IDS, KIND_IDS, type ColorId, type KindId } from "../constants.js";
import type { Question } from "../data/index.js";
import { CLAIMS, COUNTABLES, GROUPS, ICONS, OPPOSITES, SENTENCES, TAP_WORDS } from "../data/pools.js";
import { colorName, tasks as text, type Direction, type Neighbour } from "../i18n/de.js";
import type { LightId, Pad, Stage, Tile } from "../shared.js";

export type Rule =
  | { type: "oneOf"; ids: number[] }
  | { type: "order"; ids: number[] }
  | { type: "count"; n: number }
  | { type: "press" }
  | { type: "nothing" }
  /** steps: Lichtwechsel als Anteil (0–1) der Zeit bis Grün. */
  | { type: "light"; steps: LightId[]; greenShare: number };

export interface Task {
  kind: KindId;
  instruction: string;
  stage: Stage;
  pad: Pad;
  /** Vorher kurz am TV zu sehen (nur „zaehlen“). */
  items: string[] | null;
  baseMs: number;
  questionId: string | null;
  rule: Rule;
  solution: number[];
  answer: string;
  why: string;
}

export type GeneratedKind = Exclude<KindId, "fangfrage">;
export const GENERATED_KINDS: readonly GeneratedKind[] = KIND_IDS.filter((k): k is GeneratedKind => k !== "fangfrage");

const NONE: Stage = { type: "none" };
const single = (cols: Pad["cols"], tiles: Tile[]): Pad => ({ mode: "single", cols, tiles });
const num = (n: number): string => String(n).replace("-", "−");
const colorTile = (c: ColorId, id: number): Tile => ({ id, color: c, text: colorName(c) });

/** Beschriftung eines Knopfs für Auflösung und „Du: …“. */
export const tileLabel = (tile: Tile | undefined): string => tile?.text ?? tile?.icon ?? "";

type Core = Omit<Task, "kind" | "baseMs" | "questionId" | "items"> & { items?: string[] };

/** Aufgabe mit genau einem richtigen Knopf. */
const pickOne = (instruction: string, stage: Stage, pad: Pad, right: number, why: string): Core => ({
  instruction,
  stage,
  pad,
  rule: { type: "oneOf", ids: [right] },
  solution: [right],
  answer: tileLabel(pad.tiles[right]),
  why,
});

/** Vier verschiedene Zahlen ≥ 0: die richtige, die naheliegenden Fallen, aufgefüllt mit Nachbarn; gemischt. */
export function numberOptions(rng: Rng, right: number, traps: readonly number[]): number[] {
  const set = new Set([right]);
  for (const n of traps) if (n >= 0 && set.size < 4) set.add(n);
  for (const d of [...rng.shuffle([1, -1, 2, -2]), 3, 4, 5]) if (right + d >= 0 && set.size < 4) set.add(right + d);
  return rng.shuffle([...set]);
}
const numberPad = (options: readonly number[]): Pad => single(2, options.map((n, id) => ({ id, text: num(n) })));

/** n verschiedene ganze Zahlen aus [min, max]. */
function distinct(rng: Rng, n: number, min: number, max: number): number[] {
  const set = new Set<number>();
  while (set.size < n) set.add(rng.int(min, max));
  return [...set];
}

const GENERATORS: Record<GeneratedKind, (rng: Rng) => Core> = {
  farbe(rng) {
    const colors = rng.shuffle(COLOR_IDS).slice(0, 4);
    const [word, ink] = rng.shuffle(colors) as [ColorId, ColorId];
    const askInk = rng.chance(0.6);
    return pickOne(
      askInk ? text.farbe.ink : text.farbe.word,
      { type: "word", text: colorName(word).toUpperCase(), ink },
      single(2, colors.map(colorTile)),
      colors.indexOf(askInk ? ink : word),
      text.farbe.why(word, ink),
    );
  },

  verboten(rng) {
    const colors = rng.shuffle(COLOR_IDS).slice(0, 4);
    const [a, b] = rng.shuffle(colors) as [ColorId, ColorId];
    const variant = rng.pick(["one", "two", "only"] as const);
    const banned = variant === "one" ? [a] : [a, b];
    const ok = colors.filter((c) => !banned.includes(c));
    const ids = ok.map((c) => colors.indexOf(c));
    return {
      instruction: variant === "one" ? text.verboten.one(a) : text.verboten[variant](a, b),
      stage: NONE,
      pad: single(2, colors.map(colorTile)),
      rule: { type: "oneOf", ids },
      solution: ids,
      answer: text.verboten.answer(ok),
      why: text.verboten.why,
    };
  },

  zahl(rng) {
    const variant = rng.pick(["max", "min", "second", "minEven", "maxOdd"] as const);
    // Je drei gerade und ungerade Zahlen, damit jede Variante lösbar ist.
    const low = variant === "min" ? -15 : 5;
    const evens = distinct(rng, 3, Math.ceil(low / 2), 49).map((n) => n * 2);
    const odds = distinct(rng, 3, Math.ceil(low / 2), 48).map((n) => n * 2 + 1);
    const sorted = [...evens, ...odds].sort((x, y) => x - y);
    const right =
      variant === "max"
        ? sorted[5]!
        : variant === "min"
          ? sorted[0]!
          : variant === "second"
            ? sorted[4]!
            : variant === "minEven"
              ? Math.min(...evens)
              : Math.max(...odds);
    // Köder: Der gesuchte Wert ist klein gedruckt, einer der anderen groß.
    const bait = rng.pick(sorted.filter((n) => n !== right));
    const values = rng.shuffle(sorted);
    const tiles = values.map((n, id): Tile => ({ id, text: num(n), size: n === right ? "s" : n === bait ? "l" : rng.pick(["s", "m", "l"] as const) }));
    const why = variant === "max" || variant === "min" ? text.zahl.why : text.zahl.whyOrder(sorted.map(num));
    return pickOne(text.zahl[variant], NONE, single(2, tiles), values.indexOf(right), why);
  },

  reihe(rng) {
    const letters = rng.chance(0.35);
    const down = rng.chance(0.4);
    const sorted = letters
      ? distinct(rng, 5, 0, 25).sort((a, b) => a - b).map((n) => String.fromCharCode(65 + n))
      : distinct(rng, 6, 1, 60).sort((a, b) => a - b).map(num);
    if (down) sorted.reverse();
    const shown = rng.shuffle(sorted);
    const ids = sorted.map((v) => shown.indexOf(v));
    return {
      instruction: letters ? (down ? text.reihe.zyx : text.reihe.abc) : down ? text.reihe.desc : text.reihe.asc,
      stage: NONE,
      pad: { mode: "sequence", cols: 3, tiles: shown.map((v, id) => ({ id, text: v })) },
      rule: { type: "order", ids },
      solution: ids,
      answer: text.reihe.answer(sorted),
      why: text.reihe.why,
    };
  },

  aussenseiter(rng) {
    const [main, other] = rng.shuffle(GROUPS) as [(typeof GROUPS)[number], (typeof GROUPS)[number]];
    const odd = rng.pick(other.words);
    const words = rng.shuffle([...rng.shuffle(main.words).slice(0, 5), odd]);
    return pickOne(
      text.aussenseiter.ask,
      NONE,
      single(2, words.map((w, id) => ({ id, text: w }))),
      words.indexOf(odd),
      text.aussenseiter.why(odd, other.label, main.label),
    );
  },

  zaehlen(rng) {
    const things = rng.shuffle(rng.pick(COUNTABLES));
    const counts = [rng.int(3, 6), rng.int(2, 5), rng.int(1, 4)] as const;
    const items = rng.shuffle(things.flatMap((thing, i) => Array.from({ length: counts[i]! }, () => thing.icon)));
    const sum = items.length;
    const variant = rng.pick(["one", "one", "all", "not"] as const);
    const asked = things[0]!;
    const right = variant === "one" ? counts[0] : variant === "all" ? sum : sum - counts[0];
    const options = numberOptions(rng, right, variant === "not" ? [counts[0]] : []);
    return {
      ...pickOne(
        variant === "one" ? text.zaehlen.one(asked.plural) : variant === "all" ? text.zaehlen.all : text.zaehlen.not(asked.plural),
        NONE,
        numberPad(options),
        options.indexOf(right),
        text.zaehlen.why(things.map((thing, i) => ({ icon: thing.icon, n: counts[i]! }))),
      ),
      items,
    };
  },

  licht(rng) {
    const decoys = rng.shuffle<LightId>(["gelb", "blau"]).slice(0, rng.int(0, 2));
    return {
      instruction: text.licht.ask,
      stage: { type: "light", light: "rot" },
      pad: { mode: "button", cols: 1, tiles: [{ id: 0, text: text.licht.button }] },
      rule: { type: "light", steps: ["rot", ...decoys], greenShare: 0.35 + 0.65 * rng.next() },
      solution: [0],
      answer: text.licht.answer,
      why: text.licht.why,
    };
  },

  tippen(rng) {
    const variant = rng.pick(["exact", "word", "less", "twice"] as const);
    const word = rng.pick(TAP_WORDS);
    const shown = variant === "twice" ? rng.int(2, 5) : rng.int(4, 9);
    const n = variant === "word" ? word.length : variant === "less" ? shown - 1 : variant === "twice" ? shown * 2 : shown;
    return {
      instruction: variant === "word" ? text.tippen.word(word) : text.tippen[variant](shown),
      stage: NONE,
      pad: { mode: "count", cols: 1, tiles: [{ id: 0, text: text.tippen.button }] },
      rule: { type: "count", n },
      solution: [],
      answer: text.tippen.answer(n),
      why: variant === "word" ? text.tippen.whyWord(word) : text.tippen.why,
    };
  },

  gegenteil(rng) {
    if (rng.chance(0.5)) {
      const opposite: Record<Direction, Direction> = { links: "rechts", rechts: "links", oben: "unten", unten: "oben" };
      const arrow: Record<Direction, string> = { links: "←", rechts: "→", oben: "↑", unten: "↓" };
      const dirs = rng.shuffle<Direction>(["links", "rechts", "oben", "unten"]);
      const said = rng.pick(dirs);
      const tiles = dirs.map((d, id): Tile => ({ id, text: `${arrow[d]} ${d.toUpperCase()}` }));
      return pickOne(text.gegenteil.direction(said), NONE, single(2, tiles), dirs.indexOf(opposite[said]), text.gegenteil.whyDirection(said, opposite[said]));
    }
    const [pair, ...rest] = rng.shuffle(OPPOSITES);
    const [said, right] = rng.chance(0.5) ? pair! : [pair![1], pair![0]];
    // Das Wort selbst steht als Köder dabei.
    const words = rng.shuffle([said, right, rng.pick(rest[0]!), rng.pick(rest[1]!)]);
    return pickOne(
      text.gegenteil.word(said),
      NONE,
      single(2, words.map((w, id) => ({ id, text: w }))),
      words.indexOf(right),
      text.gegenteil.whyWord(said, right),
    );
  },

  rechnung(rng) {
    const variant = rng.pick(["point", "left", "zero", "self"] as const);
    let formula: string;
    let right: number;
    let traps: number[];
    let why: string;
    if (variant === "point") {
      const [a, b, c] = [rng.int(2, 9), rng.int(2, 6), rng.int(2, 5)];
      formula = `${a} + ${b} × ${c}`;
      right = a + b * c;
      traps = [(a + b) * c, a + b + c];
      why = text.rechnung.whyPointFirst;
    } else if (variant === "left") {
      const [b, c] = [rng.int(3, 8), rng.int(2, 6)];
      const a = b + c + rng.int(2, 9);
      formula = `${a} − ${b} + ${c}`;
      right = a - b + c;
      traps = [a - (b + c), a + b + c];
      why = text.rechnung.whyLeft;
    } else if (variant === "zero") {
      const [a, b] = [rng.int(3, 12), rng.int(2, 9)];
      formula = `${a} × 0 + ${b}`;
      right = b;
      traps = [0, a + b, a * b];
      why = text.rechnung.whyZero;
    } else {
      const a = rng.int(3, 12);
      formula = `${a} + ${a} : ${a}`;
      right = a + 1;
      traps = [2, a, 2 * a];
      why = text.rechnung.whyPointFirst;
    }
    const options = numberOptions(rng, right, traps);
    return pickOne(text.rechnung.ask, { type: "text", text: `${formula} = ?` }, numberPad(options), options.indexOf(right), why);
  },

  buchstaben(rng) {
    const sentence = rng.pick(SENTENCES);
    const count = (l: string): number => [...sentence.toUpperCase()].filter((c) => c === l).length;
    const letter = rng.pick(["E", "N", "R", "I", "T", "L"].filter((l) => count(l) >= 2));
    const right = count(letter);
    // Häufigster Fehler: den Großbuchstaben oder den letzten übersehen.
    const options = numberOptions(rng, right, [right - 1]);
    const marked = [...sentence].map((c) => (c.toUpperCase() === letter ? `[${c}]` : c)).join("");
    return pickOne(text.buchstaben.ask(letter), { type: "text", text: sentence }, numberPad(options), options.indexOf(right), text.buchstaben.why(marked));
  },

  bedingung(rng) {
    const press = rng.chance(0.45);
    let instruction: string;
    let why: string;
    let label: string = text.bedingung.buttonNeutral;
    if (rng.chance(0.35)) {
      instruction = press ? text.bedingung.labelOn : text.bedingung.labelOff;
      label = press ? text.bedingung.buttonScare : text.bedingung.buttonLure;
      why = text.bedingung.whyLabel;
    } else {
      const askFalse = rng.chance(0.35);
      const isTrue = press !== askFalse;
      let claim: string;
      if (rng.chance(0.4)) {
        const [a, b] = [rng.int(3, 9), rng.int(3, 9)];
        claim = `${a} × ${b} = ${isTrue ? a * b : a * b + rng.pick([-2, -1, 1, 2])}`;
      } else claim = rng.pick(CLAIMS.filter(([, ok]) => ok === isTrue))[0];
      instruction = askFalse ? text.bedingung.unless(claim) : text.bedingung.claim(claim);
      why = isTrue ? text.bedingung.isTrue : text.bedingung.isFalse;
    }
    return {
      instruction,
      stage: NONE,
      pad: { mode: "button", cols: 1, tiles: [{ id: 0, text: label }] },
      rule: { type: press ? "press" : "nothing" },
      solution: press ? [0] : [],
      answer: press ? text.bedingung.press : text.bedingung.nothing,
      why,
    };
  },

  nachbar(rng) {
    const icons = rng.shuffle(ICONS).slice(0, 9);
    const move: Record<Neighbour, readonly [number, number]> = { rechts: [1, 0], links: [-1, 0], ueber: [0, -1], unter: [0, 1] };
    const dirs = Object.keys(move) as Neighbour[];
    const step = (pos: number, dir: Neighbour): number | null => {
      const x = (pos % 3) + move[dir][0];
      const y = Math.floor(pos / 3) + move[dir][1];
      return x < 0 || x > 2 || y < 0 || y > 2 ? null : y * 3 + x;
    };
    const from = rng.int(0, 8);
    const first = rng.pick(dirs.filter((d) => step(from, d) !== null));
    const mid = step(from, first)!;
    // Zweiter Schritt führt nie zum Ausgangsfeld zurück.
    const second = rng.chance(0.4) ? rng.pick(dirs.filter((d) => step(mid, d) !== null && step(mid, d) !== from)) : null;
    const right = second ? step(mid, second)! : mid;
    const instruction = second ? text.nachbar.two(second, first, icons[from]!) : text.nachbar.one(first, icons[from]!);
    return pickOne(instruction, NONE, single(3, icons.map((icon, id) => ({ id, icon }))), right, text.nachbar.why);
  },

  einzel(rng) {
    const [lone, ...pairs] = rng.shuffle(ICONS).slice(0, 5);
    const icons = rng.shuffle([lone!, ...pairs, ...pairs]);
    return pickOne(text.einzel.ask, NONE, single(3, icons.map((icon, id) => ({ id, icon }))), icons.indexOf(lone!), text.einzel.why);
  },
};

export function createTask(kind: GeneratedKind, rng: Rng): Task {
  return { items: null, ...GENERATORS[kind](rng), kind, baseMs: BASE_MS[kind], questionId: null };
}

export function questionTask(q: Question, rng: Rng): Task {
  const options = rng.shuffle([q.right, ...q.wrong]);
  const chars = q.text.length + options.join("").length;
  return {
    ...pickOne(q.text, NONE, single(1, options.map((o, id) => ({ id, text: o }))), options.indexOf(q.right), q.why),
    kind: "fangfrage",
    items: null,
    // Lesezeit nach Textlänge plus Zeit zum Nachdenken.
    baseMs: 9_000 + chars * 70,
    questionId: q.id,
  };
}

/** Abfolge der Typen: rund ein Drittel Fangfragen gleichmäßig verteilt, der Rest reihum aus einem gemischten Stapel. */
export function createPlan(total: number, rng: Rng): KindId[] {
  const questions = Math.round(total * 0.35);
  const plan: Array<KindId | null> = Array.from({ length: total }, () => null);
  const slot = total / questions;
  for (let i = 0; i < questions; i++) plan[Math.floor((i + 0.5) * slot)] = "fangfrage";
  let bag: GeneratedKind[] = [];
  let last: KindId | null = null;
  return plan.map((k) => {
    if (k) return k;
    if (bag.length === 0) {
      bag = rng.shuffle(GENERATED_KINDS);
      if (bag[0] === last) bag.push(bag.shift()!);
    }
    last = bag.shift()!;
    return last;
  });
}
