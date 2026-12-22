// Konstanten von „Reingefallen!“ ohne Abhängigkeiten (auch von TV/Handy importierbar, ohne zod mitzuziehen).

/** ID-Präfixe der Fangfragen (IDs wie „wor-017“). */
export const QUESTION_PREFIXES = ["wor", "zah", "zei", "all", "log"] as const;

/** Aufgabentypen. */
export const KIND_IDS = [
  "fangfrage",
  "farbe",
  "verboten",
  "zahl",
  "reihe",
  "aussenseiter",
  "zaehlen",
  "licht",
  "tippen",
  "gegenteil",
  "rechnung",
  "buchstaben",
  "bedingung",
  "nachbar",
  "einzel",
] as const;
export type KindId = (typeof KIND_IDS)[number];

/**
 * Typen, bei denen Nichtstun richtig sein kann. Sie laufen immer bis zum Zeitende und der TV zeigt währenddessen
 * nicht, wer getippt hat – sonst wäre die Lösung ablesbar. Gilt für den ganzen Typ, egal wie die Lösung lautet.
 */
export const QUIET_KINDS: ReadonlySet<KindId> = new Set<KindId>(["bedingung"]);

export const TEMPOS = ["gemuetlich", "normal", "flott"] as const;
export type Tempo = (typeof TEMPOS)[number];
export const TEMPO_FACTOR: Record<Tempo, number> = { gemuetlich: 1.35, normal: 1, flott: 0.78 };

/** Zeitfaktor der letzten Aufgabe gegenüber der ersten (dazwischen linear). */
export const LAST_TASK_FACTOR = 0.68;

/** Grundzeit je Typ (ms); Fangfragen rechnen nach Textlänge (siehe server/tasks.ts). */
export const BASE_MS: Record<Exclude<KindId, "fangfrage">, number> = {
  farbe: 8_000,
  verboten: 8_000,
  zahl: 10_000,
  reihe: 13_000,
  aussenseiter: 10_000,
  zaehlen: 9_000,
  licht: 10_000,
  tippen: 12_000,
  gegenteil: 9_000,
  rechnung: 13_000,
  buchstaben: 15_000,
  bedingung: 8_000,
  nachbar: 12_000,
  einzel: 11_000,
};
/** Kürzer wird keine Aufgabe. */
export const MIN_MS = 5_000;

export const POINTS = {
  right: 100,
  /** Höchster Tempobonus. */
  speed: 50,
  /** Fester Bonus, wenn Nichtstun richtig war (Tempo lässt sich da nicht messen). */
  patience: 25,
  trap: -25,
} as const;

/** Farben mit fester Form, damit niemand auf das Farbensehen angewiesen ist. */
export const COLOR_IDS = ["rot", "blau", "gruen", "gelb", "violett"] as const;
export type ColorId = (typeof COLOR_IDS)[number];
export const COLOR_HEX: Record<ColorId, string> = { rot: "#ff5b52", blau: "#4b9bff", gruen: "#2fc46f", gelb: "#ffd21f", violett: "#b583ff" };
export const COLOR_SHAPE: Record<ColorId, string> = { rot: "●", blau: "■", gruen: "▲", gelb: "★", violett: "◆" };
