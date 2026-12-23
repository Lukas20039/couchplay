// Tolerante Prüfung getippter Antworten: Schreibweise und kleine Tippfehler ja, Verwechslungen nein.
import type { Question } from "../data/index.js";
import { answerKey, boundedDistance, plainKey } from "../normalize.js";

const ONES = ["null", "ein", "zwei", "drei", "vier", "fuenf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwoelf", "dreizehn", "vierzehn", "fuenfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn"];
const TENS = ["", "", "zwanzig", "dreissig", "vierzig", "fuenfzig", "sechzig", "siebzig", "achtzig", "neunzig"];
/** Zahlwörter 0–99 als Vergleichsschlüssel („einundzwanzig“ → 21). */
const NUMBER_WORDS = new Map<string, number>([["eins", 1]]);
for (let n = 0; n < 100; n++) {
  const word = n < 20 ? ONES[n]! : `${n % 10 === 0 ? "" : `${ONES[n % 10]!}und`}${TENS[Math.floor(n / 10)]!}`;
  NUMBER_WORDS.set(word, n);
}

/** Einzelne Zahl aus der Eingabe, mit höchstens einem Wort dahinter („42 km“, „acht“, „8 Beine“). */
function readNumber(text: string): number | null {
  const m = /^(\d{1,6})\s*\p{L}*\.?$/u.exec(text.trim());
  return m ? Number(m[1]) : (NUMBER_WORDS.get(answerKey(text)) ?? null);
}

/** Erlaubte Tippfehler je Länge des Schlüssels; mit Ziffern nie. */
const tolerance = (key: string): number => (/\d/.test(key) || key.length < 5 ? 0 : key.length < 9 ? 1 : 2);

/** Einzelne Anfangsbuchstaben weglassen: „W. A. Mozart“ → „Mozart“. */
const withoutInitials = (text: string): string => text.replace(/(^|[\s.])\p{L}\.(?=[\s\p{L}])/gu, " ").trim();

export function isCorrect(q: Pick<Question, "answers" | "confusions">, text: string): boolean {
  if (answerKey(text) === "") return false;
  if (/^\d+$/.test(q.answers[0]!)) return readNumber(text) === Number(q.answers[0]);
  const inputs = [text, withoutInitials(text)].flatMap((s) => [answerKey(s), plainKey(s)]).filter((k) => k !== "");
  const keysOf = (list: readonly string[]): string[] => list.flatMap((a) => [answerKey(a), plainKey(a)]);
  const right = keysOf(q.answers);
  if (inputs.some((k) => right.includes(k))) return true;
  const wrong = keysOf(q.confusions);
  if (inputs.some((k) => wrong.includes(k))) return false;
  return inputs.some((k) => right.some((r) => boundedDistance(k, r, tolerance(r)) <= tolerance(r)));
}
