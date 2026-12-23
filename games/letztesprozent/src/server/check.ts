// Prüfung getippter Antworten: Schreibweise und Artikel egal, Zahlen auch als Wort und mit Einheit.
// Bewusst keine Tippfehler-Toleranz: Bei Buchstabenrätseln wäre „fast richtig“ oft eine andere Lösung.
import type { Question } from "../data/index.js";

const ONES = ["null", "eins", "zwei", "drei", "vier", "fuenf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwoelf", "dreizehn", "vierzehn", "fuenfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn"];
const TENS = ["", "", "zwanzig", "dreissig", "vierzig", "fuenfzig", "sechzig", "siebzig", "achtzig", "neunzig"];
const WORDS = new Map<string, number>([["ein", 1], ["eine", 1], ["einen", 1], ["hundert", 100], ["einhundert", 100]]);
ONES.forEach((w, i) => WORDS.set(w, i));
for (let n = 20; n < 100; n++) {
  const one = n % 10;
  WORDS.set(`${one === 0 ? "" : `${one === 1 ? "ein" : ONES[one]}und`}${TENS[Math.floor(n / 10)]}`, n);
}

const normalize = (s: string): string =>
  s
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const lettersOnly = (s: string): string =>
  normalize(s)
    .replace(/^\s*(der|die|das|ein|eine|einen)\s+(?=\S)/, "")
    .replace(/[^a-z0-9]/g, "");

/** Die eine Zahl in der Eingabe; null, wenn keine oder mehrere verschiedene vorkommen („3 oder 4“). */
export function readNumber(s: string): number | null {
  // Tausenderpunkte und Leerzeichen zwischen Ziffern zählen nicht: „5.050“, „1 1 1 2 2 1“.
  const text = /^[\d\s.]+$/.test(s) ? s.replace(/[\s.]/g, "") : s.replace(/(\d)[. ](?=\d{3}\b)/g, "$1");
  if (/[-−]\s*\d|\d\s*[,.:/]\s*\d/.test(text)) return null;
  const found = new Set<number>();
  for (const token of normalize(text).match(/\d+|[a-z]+/g) ?? []) {
    const n = /^\d/.test(token) ? Number(token) : WORDS.get(token);
    if (n !== undefined) found.add(n);
  }
  return found.size === 1 ? [...found][0]! : null;
}

export const isNumeric = (q: Pick<Question, "answer">): boolean => /^\d+$/.test(q.answer);

/** Eingabe säubern: Steuerzeichen raus, Leerraum zusammenfassen. */
export const cleanText = (s: string, max: number): string => s.replace(/[\s\p{C}]+/gu, " ").trim().slice(0, max).trim();

export function isCorrect(q: Pick<Question, "answer" | "also">, text: string): boolean {
  if (isNumeric(q) && readNumber(text) === Number(q.answer)) return true;
  const given = lettersOnly(text);
  if (given === "") return false;
  return [...(isNumeric(q) ? [] : [q.answer]), ...q.also].some((a) => lettersOnly(a) === given);
}
