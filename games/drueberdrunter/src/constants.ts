// Konstanten von „Drüber oder drunter“ ohne Abhängigkeiten (auch von TV/Handy importierbar, ohne zod mitzuziehen).

export const CATEGORY_IDS = ["oesterreich", "erde", "bauwerke", "tiere", "laender", "geschichte", "kultur", "wissenschaft"] as const;
export type CategoryId = (typeof CATEGORY_IDS)[number];

/** ID-Präfix je Kategorie (Themen-IDs wie „oes-003“). */
export const CATEGORY_PREFIX: Record<CategoryId, string> = {
  oesterreich: "oes",
  erde: "erd",
  bauwerke: "bau",
  tiere: "tie",
  laender: "lae",
  geschichte: "ges",
  kultur: "kul",
  wissenschaft: "wis",
};

/** Spezialwert der Einheit: Werte sind Jahreszahlen (ohne Tausenderpunkt). */
export const YEAR_UNIT = "Jahr";
export const isYearUnit = (unit: string): boolean => unit === YEAR_UNIT;

/** Vergleiche pro Runde (Setting steps). Eine Kette braucht steps + 1 Einträge. */
export const STEPS_MIN = 5;
export const STEPS_MAX = 10;

/** Tipp: liegt der verdeckte Wert drüber oder drunter? */
export type Direction = "up" | "down";
