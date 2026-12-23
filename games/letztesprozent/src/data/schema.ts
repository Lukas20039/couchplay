// Format der Rätsel. `n` ist die feste Nummer (ID „lp-001“): nie neu vergeben, sonst greift der
// Wiederholungsschutz der Handys falsch. `p` ist die geschätzte Schwierigkeit („schaffen etwa p von 100 Leuten“).
import { z } from "zod";
import { ANSWER_MAX, LEVELS, type Level } from "../constants.js";
import type { Figure, Visual } from "../shared.js";

export const QUESTION_MAX = 300;
export const EXPLANATION_MAX = 200;

export interface QuestionRow {
  n: number;
  p: Level;
  /** Rätseltext. */
  q: string;
  /** Lösung (Anzeigeform). */
  a: string;
  /** Falsche Antworten zum Antippen. Fehlt das Feld, wird die Antwort getippt. */
  o?: readonly string[];
  /** Weitere gültige getippte Antworten. */
  also?: readonly string[];
  /** Erklärung für die Auflösung. */
  e: string;
  v?: Visual;
}

const Num = z.number().min(0).max(200);
const ShapeSchema = z.union([
  z.tuple([z.literal("line"), Num, Num, Num, Num]),
  z.tuple([z.literal("circle"), Num, Num, Num]),
  z.tuple([z.literal("text"), Num, Num, z.string().min(1).max(4)]),
]);
const VisualSchema = z.union([
  z.strictObject({ grid: z.array(z.string().min(1)).min(1).max(5) }),
  z.strictObject({ lines: z.array(z.string().min(1).max(34)).min(1).max(5) }),
  z.strictObject({ fig: z.strictObject({ w: Num, h: Num, s: z.array(ShapeSchema).min(1) }) }),
]);
const RowSchema = z.strictObject({
  n: z.number().int().min(1).max(999),
  p: z.union(LEVELS.map((l) => z.literal(l))),
  q: z.string().min(10).max(QUESTION_MAX),
  a: z.string().min(1).max(ANSWER_MAX),
  o: z.array(z.string().min(1).max(ANSWER_MAX)).min(2).max(5).optional(),
  also: z.array(z.string().min(1).max(ANSWER_MAX)).optional(),
  e: z.string().min(10).max(EXPLANATION_MAX),
  v: VisualSchema.optional(),
});

export interface Question {
  id: string;
  level: Level;
  text: string;
  answer: string;
  also: readonly string[];
  wrong: readonly string[] | null;
  explanation: string;
  visual: Visual | null;
}

export const toQuestions = (rows: readonly QuestionRow[]): Question[] =>
  rows.map((row) => {
    RowSchema.parse(row);
    return {
      id: `lp-${String(row.n).padStart(3, "0")}`,
      level: row.p,
      text: row.q,
      answer: row.a,
      also: row.also ?? [],
      wrong: row.o ?? null,
      explanation: row.e,
      visual: row.v ?? null,
    };
  });

// ---------------------------------------------------------------- Zeichnungen

/** Uhr ohne Ziffern; ohne `time` auch ohne Zeiger, mit `numbers` samt Ziffern. */
export function clock(time?: { h: number; m: number }, numbers = false): { fig: Figure } {
  const s: Figure["s"] = [["circle", 50, 50, 46]];
  const at = (turn: number, r: number): [number, number] => {
    const a = turn * 2 * Math.PI;
    return [Math.round((50 + r * Math.sin(a)) * 10) / 10, Math.round((50 - r * Math.cos(a)) * 10) / 10];
  };
  for (let i = 0; i < 12; i++) {
    if (numbers) s.push(["text", ...at(i / 12, 36), String(i || 12)]);
    else s.push(["line", ...at(i / 12, 40), ...at(i / 12, 45)]);
  }
  if (time) {
    s.push(["line", 50, 50, ...at((time.h + time.m / 60) / 12, 21)]);
    s.push(["line", 50, 50, ...at(time.m / 60, 35)]);
  }
  return { fig: { w: 100, h: 100, s } };
}

/** Raster aus cols × rows gleich großen Quadraten. */
export function raster(cols: number, rows: number): { fig: Figure } {
  const c = 30;
  const s: Figure["s"] = [];
  for (let x = 0; x <= cols; x++) s.push(["line", 5 + x * c, 5, 5 + x * c, 5 + rows * c]);
  for (let y = 0; y <= rows; y++) s.push(["line", 5, 5 + y * c, 5 + cols * c, 5 + y * c]);
  return { fig: { w: cols * c + 10, h: rows * c + 10, s } };
}
