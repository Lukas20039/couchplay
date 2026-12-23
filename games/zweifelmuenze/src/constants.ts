// Konstanten der „Zweifelmünze“ ohne Abhängigkeiten (auch von TV/Handy importierbar, ohne zod mitzuziehen).

export const CATEGORY_IDS = ["oesterreich", "welt", "geschichte", "natur", "kultur", "wissen", "essen", "sport"] as const;
export type CategoryId = (typeof CATEGORY_IDS)[number];

/** ID-Präfix je Kategorie (IDs wie „oes-017“). */
export const CATEGORY_PREFIX: Record<CategoryId, string> = {
  oesterreich: "oes",
  welt: "wel",
  geschichte: "ges",
  natur: "nat",
  kultur: "kul",
  wissen: "wis",
  essen: "ess",
  sport: "spo",
};

/** Wer bestimmt, wessen Antwort verdeckt bleibt. */
export const HIDDEN_MODES = ["random", "pick", "turn"] as const;
export type HiddenMode = (typeof HIDDEN_MODES)[number];

/** Was die verdeckte Person behauptet (wahr oder geblufft). */
export const CLAIMS = ["sure", "maybe", "clueless"] as const;
export type Claim = (typeof CLAIMS)[number];

/** Höchstlänge einer Antwort in Zeichen (Codepoints). */
export const ANSWER_MAX = 40;

export const COINS = {
  /** Eigene Antwort richtig. */
  correct: 2,
  /** Einsatz beim Zweifeln: zu Recht → +1, zu Unrecht → die Münze geht an die verdeckte Person. */
  stake: 1,
  /** Falsche verdeckte Antwort: je Person, die sie geglaubt hat. */
  bluff: 1,
} as const;
