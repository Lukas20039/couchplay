// Konstanten ohne zod-Abhängigkeit (auch von den Views importiert).

/** Alle Stufen der Leiter: „So viele von 100 Leuten schaffen das Rätsel“ (geschätzt, nicht erhoben). */
export const LEVELS = [90, 80, 70, 60, 50, 45, 40, 35, 30, 25, 20, 15, 10, 5, 1] as const;
export type Level = (typeof LEVELS)[number];

export const LADDERS = {
  short: [90, 70, 50, 35, 20, 10, 5, 1],
  normal: [90, 80, 70, 60, 50, 40, 30, 20, 10, 5, 1],
  long: LEVELS,
} as const satisfies Record<string, readonly Level[]>;
export type LadderId = keyof typeof LADDERS;

/** Den Joker gibt es ab dieser Stufe, aber nicht mehr beim letzten Prozent. */
export const JOKER_FROM: Level = 50;
/** Ab dieser Stufe gibt es die Hälfte mehr Zeit. */
export const EXTRA_TIME_FROM: Level = 20;
/** So viele Punkte wandern je verlorenem Leben in den Topf. */
export const POT_PER_LIFE = 50;

/** Je schwerer, desto mehr: 90 % bringt 10 Punkte, 1 % bringt 99. Ohne Leben gibt es die Hälfte. */
export const pointsFor = (level: number, alive: boolean): number => (alive ? 100 - level : Math.round((100 - level) / 2));

/** Höchstlänge einer Antwort (getippt oder zum Antippen). */
export const ANSWER_MAX = 40;
