// Prüfung einer getippten Antwort gegen die Liste einer Kategorie (nur Server).
//
// Reihenfolge:
//   1. exakter Treffer einer eingetragenen Schreibweise (geht immer vor),
//   2. abgeleitete Kurzformen (Nachname, Ortsname ohne Zusatz, „St.“/„Sankt“, römische Zahl als Ziffer),
//   3. bei Gattungswörtern Mehrzahl/Einzahl,
//   4. steht das Wort exakt auf einer anderen Liste, ist es kein Tippfehler („Island“ ist nicht „Irland“),
//   5. Tippfehler: Distanz ≤ 1 ab 5 Zeichen, ≤ 2 ab 9 Zeichen – nur, wenn genau EIN Eintrag am nächsten liegt.
// Passt eine Eingabe auf mehrere Einträge gleich gut, wird nicht geraten, sondern nachgefragt („unclear“).
import { answerKey, boundedDistance, plainKey } from "../normalize.js";
import { ALL_CATEGORIES, type Category } from "../data/index.js";

export type CheckResult = { kind: "hit"; item: number } | { kind: "unclear" } | { kind: "unknown" };

interface Index {
  exact: Map<string, number>;
  /** Kurzformen; mehrere Einträge = mehrdeutig. */
  derived: Map<string, Set<number>>;
  /** Schreibweisen mit Ordnungszahl am Ende („Heinrich IV.“): nur exakt, nie als Tippfehler. */
  rigid: Set<string>;
}

const NUMBERED = / ([IVX]+)\.?$/;
/** Namenszusätze, die allein keine Kurzform ergeben („Cranach der Ältere“ → nicht „Ältere“). */
const EPITHET = /( (Sohn|Vater|(?<!\b[Vv]an )der \S+))$/;
const PLACE_QUALIFIER = / (am|an der|an|im|in der|in|ob der|vor der|bei|unter|auf|a\. ?d\.|a\.|i\.) .*$/;
const ROMAN: Record<string, string> = {
  I: "1", II: "2", III: "3", IV: "4", V: "5", VI: "6", VII: "7", VIII: "8", IX: "9", X: "10",
  XI: "11", XII: "12", XIII: "13", XIV: "14", XV: "15", XVI: "16", XXIII: "23",
};

function derivedForms(form: string, category: Category): string[] {
  const out: string[] = [];
  const bracket = form.replace(/\s*\([^)]*\)/g, "").trim();
  if (bracket !== form) out.push(bracket);
  if (category.places) {
    const short = form.replace(PLACE_QUALIFIER, "");
    if (short !== form) out.push(short);
  }
  if (category.persons && !EPITHET.test(form)) {
    const words = form.split(" ");
    for (let i = 1; i < words.length; i++) out.push(words.slice(i).join(" "));
  }
  for (const f of [form, ...out]) {
    if (/^(Sankt|St\.|Saint) /.test(f)) for (const p of ["Sankt ", "St. ", "Saint "]) out.push(f.replace(/^(Sankt|St\.|Saint) /, p));
    const roman = NUMBERED.exec(f);
    if (roman && ROMAN[roman[1]!]) out.push(f.slice(0, roman.index + 1) + ROMAN[roman[1]!]!);
  }
  return out;
}

const cache = new Map<string, Index>();

function indexOf(category: Category): Index {
  const hit = cache.get(category.id);
  if (hit) return hit;
  const index: Index = { exact: new Map(), derived: new Map(), rigid: new Set() };
  category.items.forEach((item, i) => {
    for (const form of item.forms) {
      const key = answerKey(form);
      if (!index.exact.has(key)) index.exact.set(key, i);
      if (NUMBERED.test(form)) index.rigid.add(key);
    }
  });
  const derive = (form: string, i: number): void => {
    for (const key of [answerKey(form), plainKey(form)]) {
      if (key.length < 2 || index.exact.has(key)) continue;
      const set = index.derived.get(key) ?? new Set<number>();
      set.add(i);
      index.derived.set(key, set);
    }
  };
  category.items.forEach((item, i) => {
    for (const form of item.forms) {
      derive(form, i);
      for (const d of derivedForms(form, category)) derive(d, i);
    }
  });
  cache.set(category.id, index);
  return index;
}

/** Alle eingetragenen Schreibweisen aller Kategorien (für Regel 4), erst bei Bedarf gebaut. */
let allKeys: Set<string> | null = null;
const isOtherWord = (key: string): boolean => {
  allKeys ??= new Set(ALL_CATEGORIES.flatMap((c) => c.items.flatMap((i) => i.forms.map(answerKey))));
  return allKeys.has(key);
};

const ENDINGS = ["en", "er", "es", "e", "n", "s"];

/** Umlaute in den Grundvokal zurückführen („aepfel“ → „apfel“). */
const unUmlaut = (s: string): string => s.replace(/(a|o|u)e/g, "$1");

/** Grundformen eines Gattungsworts: Endungen weg oder dran, Umlaut zurück. */
function nounForms(key: string): Set<string> {
  const stems = new Set([key]);
  for (const e of ENDINGS) if (key.endsWith(e) && key.length - e.length >= 3) stems.add(key.slice(0, -e.length));
  const out = new Set<string>();
  for (const s of stems) {
    out.add(s);
    out.add(unUmlaut(s));
    for (const e of ENDINGS) out.add(s + e);
  }
  out.delete(key);
  return out;
}

const typoBudget = (len: number): number => (len >= 9 ? 2 : len >= 5 ? 1 : 0);

/** Ähnlich klingende Anfangsbuchstaben; sonst muss der erste Buchstabe stimmen. */
const FIRST: Record<string, string> = { c: "k", k: "k", q: "k", f: "v", v: "v", w: "v", i: "i", j: "i", y: "i", s: "s", z: "s" };
const first = (s: string): string => FIRST[s[0]!] ?? s[0]!;

const pick = (items: Set<number>): CheckResult => (items.size === 1 ? { kind: "hit", item: [...items][0]! } : { kind: "unclear" });

export function checkAnswer(category: Category, text: string): CheckResult {
  const key = answerKey(text);
  if (key === "") return { kind: "unknown" };
  const index = indexOf(category);
  const exact = index.exact.get(key);
  if (exact !== undefined) return { kind: "hit", item: exact };
  const derived = index.derived.get(key);
  if (derived) return pick(derived);

  if (category.noun) {
    const found = new Set<number>();
    for (const f of nounForms(key)) {
      const e = index.exact.get(f);
      if (e !== undefined) found.add(e);
    }
    if (found.size > 0) return pick(found);
  }

  // Ziffern sind nie ein Tippfehler („100 m“ ist nicht „400 m“).
  const budget = category.strict || /\d/.test(key) || isOtherWord(key) ? 0 : typoBudget(key.length);
  if (budget === 0) return { kind: "unknown" };
  let best = budget + 1;
  let found = new Set<number>();
  const consider = (cand: string, items: Iterable<number>): void => {
    const max = Math.min(best, budget, typoBudget(cand.length));
    if (max === 0 || index.rigid.has(cand) || /\d/.test(cand) || first(cand) !== first(key)) return;
    const d = boundedDistance(key, cand, max);
    if (d > max) return;
    if (d < best) {
      best = d;
      found = new Set();
    }
    for (const i of items) found.add(i);
  };
  for (const [cand, i] of index.exact) consider(cand, [i]);
  for (const [cand, items] of index.derived) consider(cand, items);
  return found.size === 0 ? { kind: "unknown" } : pick(found);
}
