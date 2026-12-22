// Text-Helfer für Antworten (ohne Abhängigkeiten; Server, Tests und Handy nutzen sie).
import { ANSWER_MAX } from "./constants.js";

// Steuerzeichen, Zero-Width, Bidi-Overrides und Zeilenumbrüche (wie normalizeName im Protokoll).
// eslint-disable-next-line no-control-regex
const FORBIDDEN = /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g;

const ARTICLES = new Set(["der", "die", "das", "den", "dem", "des", "ein", "eine", "einen", "the"]);
const UMLAUTS: Record<string, string> = { ä: "ae", ö: "oe", ü: "ue", ß: "ss", æ: "ae", ø: "oe", œ: "oe", ł: "l", đ: "d", ı: "i" };

/** Anzeigeform: NFC, verbotene Zeichen raus, Leerraum zusammengefasst, getrimmt, auf ANSWER_MAX gekürzt. */
export function cleanAnswer(raw: string): string {
  const text = raw.normalize("NFC").replace(FORBIDDEN, "").replace(/\s+/g, " ").trim();
  const chars = [...text];
  return chars.length <= ANSWER_MAX ? text : chars.slice(0, ANSWER_MAX).join("").trimEnd();
}

function toKey(text: string, umlauts: boolean): string {
  let s = text.toLocaleLowerCase("de-DE").normalize("NFC");
  s = s.replace(umlauts ? /[äöüßæøœłđı]/g : /[ßæøœłđı]/g, (c) => UMLAUTS[c] ?? c);
  const words = s
    .normalize("NFKD")
    .replace(/\p{M}+/gu, "")
    .replace(/&/g, " und ")
    .replace(/['’`´]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .split(" ")
    .filter((w) => w !== "");
  if (words.length > 1 && ARTICLES.has(words[0]!)) words.shift();
  return words.join("");
}

/**
 * Vergleichsschlüssel: Groß/klein, Umlaute (ä = ae), ß, Akzente, Satz- und Leerzeichen egal,
 * ein Artikel am Anfang wird ignoriert. „Der Großglockner!“ → „grossglockner“.
 */
export const answerKey = (text: string): string => toKey(text, true);

/** Wie answerKey, aber Umlaute auf den Grundbuchstaben reduziert („Köln“ → „koln“) – für Tastaturen ohne Umlaute. */
export const plainKey = (text: string): string => toKey(text, false);

/** Lässt sich die Eingabe überhaupt prüfen (mindestens ein Buchstabe oder eine Ziffer)? */
export const isCheckable = (text: string): boolean => answerKey(text) !== "";

/** Damerau-Levenshtein (Optimal String Alignment), abgebrochen sobald sicher > max. */
export function boundedDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let min = i;
    for (let j = 1; j <= b.length; j++) {
      let v = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2]! + 1);
      cur[j] = v;
      if (v < min) min = v;
    }
    if (min > max) return max + 1;
    prev2 = prev;
    prev = cur;
  }
  return prev[b.length]!;
}
