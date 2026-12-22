// Aufbau der Fangfragen. Die richtige Antwort steht immer an zweiter Stelle der Zeile, gemischt wird im Spiel.
import { QUESTION_PREFIXES } from "../constants.js";

/** [id, Frage, richtig, falsche Antworten (2–3), Erklärung] */
export type QuestionRow = readonly [id: string, text: string, right: string, wrong: readonly string[], why: string];

export interface Question {
  id: string;
  text: string;
  right: string;
  wrong: readonly string[];
  why: string;
}

/** Grenzen, damit alles auch auf einem kleinen Handy Platz hat. */
export const LIMITS = { text: 150, option: 32, why: 110 } as const;

const ID = new RegExp(`^(${QUESTION_PREFIXES.join("|")})-\\d{3}$`);

export const toQuestion = ([id, text, right, wrong, why]: QuestionRow): Question => ({ id, text, right, wrong, why });

/** Verstöße gegen den Aufbau (leer = in Ordnung). Wird von den Tests für den ganzen Bestand aufgerufen. */
export function questionProblems(q: Question): string[] {
  const out: string[] = [];
  const options = [q.right, ...q.wrong];
  if (!ID.test(q.id)) out.push("ungültige ID");
  if (q.text.length > LIMITS.text) out.push(`Frage zu lang (${q.text.length})`);
  if (!/[?.…“]$/.test(q.text)) out.push("Frage ohne Satzzeichen am Ende");
  if (options.length < 3 || options.length > 4) out.push("3–4 Antworten nötig");
  if (new Set(options.map((o) => o.trim())).size !== options.length) out.push("doppelte Antwort");
  for (const o of options) if (o.length === 0 || o.length > LIMITS.option) out.push(`Antwortlänge: ${o}`);
  if (q.why.length < 5 || q.why.length > LIMITS.why) out.push(`Erklärung: Länge ${q.why.length}`);
  return out;
}
