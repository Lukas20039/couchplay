// Aufgaben-Generatoren und Datenbestand: Jede erzeugte Aufgabe wird vom Solver unabhängig nachgerechnet.
import { createRng } from "@couchplay/game-sdk";
import { describe, expect, it } from "vitest";
import { KIND_IDS, QUESTION_PREFIXES } from "../src/constants.js";
import { QUESTIONS } from "../src/data/index.js";
import { CLAIMS, COUNTABLES, GROUPS, OPPOSITES, SENTENCES, TAP_WORDS } from "../src/data/pools.js";
import { questionProblems } from "../src/data/schema.js";
import { colorName } from "../src/i18n/de.js";
import { speedBonus, taskDuration } from "../src/server/scoring.js";
import { GENERATED_KINDS, createPlan, createTask, questionTask, type GeneratedKind, type Task } from "../src/server/tasks.js";
import { planFor } from "./solver.js";

const many = (kind: GeneratedKind, n = 400): Task[] => Array.from({ length: n }, (_, i) => createTask(kind, createRng(i * 7919 + 13)));
const labels = (t: Task): string[] => t.pad.tiles.map((x) => x.text ?? x.icon ?? "");

describe("Fangfragen", () => {
  const q = (id: string) => QUESTIONS.find((x) => x.id === id)!;

  it("mindestens 200, alle gültig aufgebaut, ohne doppelte IDs oder Texte", () => {
    expect(QUESTIONS.length).toBeGreaterThanOrEqual(200);
    expect(QUESTIONS.flatMap((x) => questionProblems(x).map((p) => `${x.id}: ${p}`))).toEqual([]);
    expect(new Set(QUESTIONS.map((x) => x.id)).size).toBe(QUESTIONS.length);
    expect(new Set(QUESTIONS.map((x) => x.text)).size).toBe(QUESTIONS.length);
    for (const p of QUESTION_PREFIXES) expect(QUESTIONS.filter((x) => x.id.startsWith(p)).length).toBeGreaterThan(30);
  });

  it("keine Begriffe, die nur in Deutschland üblich sind", () => {
    const all = JSON.stringify([QUESTIONS, GROUPS, SENTENCES, COUNTABLES, CLAIMS, TAP_WORDS]);
    expect(all.match(/Quark|Brötchen|Januar|Aprikose|Sahne|Tüte|Stuhl|Stühle|Tomaten|Blumenkohl|Pflaume|Treppe|Schrank|Mütze|lecker/g) ?? []).toEqual([]);
  });

  it("Behauptungen über Buchstaben nachgerechnet", () => {
    const rev = (w: string): string => [...w.toLowerCase()].reverse().join("");
    const options = (id: string): string[] => [q(id).right, ...q(id).wrong];
    const byLength = (id: string): string[] => options(id).sort((a, b) => a.length - b.length);
    expect(rev("Nebel")).toBe(q("wor-014").right.toLowerCase());
    expect(rev("Regal")).toBe(q("wor-015").right.toLowerCase());
    expect(rev("Gras")).toBe(q("wor-016").right.toLowerCase());
    expect("länger".length).toBe("kürzer".length);
    expect("fünf".length).toBe(Number(q("wor-031").right));
    expect(q("wor-003").text.split(" ").length).toBe(Number(q("wor-003").right));
    expect(byLength("wor-026")[0]).toBe(q("wor-026").right);
    expect(byLength("wor-027").at(-1)).toBe(q("wor-027").right);
    expect(byLength("log-040").at(-1)).toBe(q("log-040").right);
    expect(byLength("log-041")[0]).toBe(q("log-041").right);
    expect(options("wor-017").filter((w) => !/e/i.test(w))).toEqual([q("wor-017").right]);
    expect(options("wor-018").filter((w) => /(.)\1/i.test(w))).toEqual([q("wor-018").right]);
    expect(options("wor-042").filter((w) => w.length === 5)).toEqual([q("wor-042").right]);
    expect(options("wor-046").filter((w) => w.includes("ast"))).toEqual([q("wor-046").right]);
    expect(options("wor-013").filter((w) => rev(w) === w.toLowerCase())).toEqual([q("wor-013").right]);
    expect(options("wor-028").sort((a, b) => a.localeCompare(b, "de")).at(-1)).toBe(q("wor-028").right);
    expect(options("wor-029").sort((a, b) => a.localeCompare(b, "de"))[0]).toBe(q("wor-029").right);
  });

  it("wird gemischt gestellt, Lösung zeigt auf die richtige Antwort", () => {
    const rng = createRng(3);
    const positions = new Set<number>();
    for (const x of QUESTIONS) {
      const task = questionTask(x, rng);
      expect(labels(task)[task.solution[0]!]).toBe(x.right);
      expect(labels(task).sort()).toEqual([x.right, ...x.wrong].sort());
      positions.add(task.solution[0]!);
    }
    expect(positions.size).toBe(4);
  });
});

describe("Wortlisten", () => {
  it("Gruppen ≥ 6 Wörter ohne Überschneidung, Gegensätze ohne Doppelte, Sätze zählbar", () => {
    const words = GROUPS.flatMap((g) => g.words);
    expect(new Set(words).size).toBe(words.length);
    for (const g of GROUPS) expect(g.words.length).toBeGreaterThanOrEqual(6);
    const opposites = OPPOSITES.flat();
    expect(new Set(opposites).size).toBe(opposites.length);
    for (const s of SENTENCES) expect(["E", "N", "R", "I", "T", "L"].some((l) => s.toUpperCase().split(l).length > 2)).toBe(true);
  });
});

describe("Generatoren", () => {
  it.each([...GENERATED_KINDS])("%s: eindeutig lösbar, Solver kommt auf dieselbe Lösung", (kind) => {
    const list = many(kind);
    for (const t of list) {
      expect(t.instruction.length).toBeGreaterThan(10);
      expect(t.instruction.length).toBeLessThan(130);
      expect(t.why.length).toBeGreaterThan(5);
      expect(t.pad.tiles.map((x) => x.id)).toEqual(t.pad.tiles.map((_, i) => i));
      if (kind !== "einzel") expect(new Set(labels(t)).size).toBe(t.pad.tiles.length);
      const plan = planFor(t);
      if (t.rule.type === "oneOf") {
        expect(t.solution).toEqual(t.rule.ids);
        // Bei „verboten“ sind mehrere Knöpfe richtig, sonst genau einer.
        if (kind === "verboten") expect("ids" in plan && t.solution.includes(plan.ids[0]!)).toBe(true);
        else expect(plan).toEqual({ ids: t.solution });
      } else if (t.rule.type === "order") expect(plan).toEqual({ ids: t.rule.ids });
      else if (t.rule.type === "count") expect(plan).toEqual({ taps: t.rule.n });
      else if (t.rule.type === "light") expect(plan).toEqual({ waitForGreen: true });
      else expect(plan).toEqual({ press: t.rule.type === "press" });
    }
    if (kind !== "licht") expect(new Set(list.map((t) => JSON.stringify([t.instruction, t.stage, t.pad, t.items]))).size).toBeGreaterThan(20);
  });

  it("farbe: Wort und Schriftfarbe verschieden, jede Taste mit Name", () => {
    for (const t of many("farbe")) {
      if (t.stage.type !== "word") throw new Error("word erwartet");
      expect(colorName(t.stage.ink).toUpperCase()).not.toBe(t.stage.text);
      expect(t.pad.tiles.every((x) => x.color && x.text)).toBe(true);
    }
  });

  it("verboten: verbotene Farben sind genau die in der Anweisung genannten", () => {
    for (const t of many("verboten")) {
      for (const tile of t.pad.tiles) {
        expect(t.solution.includes(tile.id)).toBe(!t.instruction.toLowerCase().includes(colorName(tile.color!).toLowerCase()));
      }
      expect(t.solution.length).toBeGreaterThan(1);
    }
  });

  it("zaehlen: höchstens 15 Dinge (Platz am TV)", () => {
    for (const t of many("zaehlen")) expect(t.items!.length).toBeLessThanOrEqual(15);
  });

  it("bedingung: Drücken und Nichtstun kommen beide oft vor", () => {
    const press = many("bedingung").filter((t) => t.rule.type === "press").length;
    expect(press).toBeGreaterThan(120);
    expect(press).toBeLessThan(260);
  });
});

describe("Ablaufplan und Zeiten", () => {
  it("rund ein Drittel Fangfragen, viele verschiedene Typen, nie zweimal derselbe hintereinander", () => {
    for (let seed = 1; seed < 60; seed++) {
      for (const total of [10, 15, 20, 25, 30]) {
        const plan = createPlan(total, createRng(seed));
        expect(plan).toHaveLength(total);
        const share = plan.filter((k) => k === "fangfrage").length / total;
        expect(share).toBeGreaterThan(0.25);
        expect(share).toBeLessThan(0.45);
        expect(plan.every((k, i) => k !== plan[i - 1])).toBe(true);
        if (total === 30) expect(new Set(plan).size).toBe(KIND_IDS.length);
      }
    }
  });

  it("Zeit wird knapper, Tempo wirkt, Bonus fällt mit der Zeit", () => {
    expect(taskDuration(10_000, 0, 15, "normal")).toBe(10_000);
    expect(taskDuration(10_000, 14, 15, "normal")).toBe(6_800);
    expect(taskDuration(10_000, 0, 15, "gemuetlich")).toBeGreaterThan(taskDuration(10_000, 0, 15, "flott"));
    expect(speedBonus(0, 10_000)).toBe(50);
    expect(speedBonus(2_300, 10_000)).toBe(50);
    expect(speedBonus(6_000, 10_000)).toBeLessThan(35);
    expect(speedBonus(10_400, 10_000)).toBe(0);
  });
});
