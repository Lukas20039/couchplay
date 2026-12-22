// Konstanten von „Einer bleibt übrig“ ohne Abhängigkeiten (auch von TV/Handy importierbar, ohne zod mitzuziehen).

export const GROUP_IDS = ["oesterreich", "welt", "natur", "wissen", "essen", "sport", "kultur", "geschichte", "alltag"] as const;
export type GroupId = (typeof GROUP_IDS)[number];

/** ID-Präfix je Themengruppe (IDs wie „oes-003“). */
export const GROUP_PREFIX: Record<GroupId, string> = {
  oesterreich: "oes",
  welt: "wel",
  natur: "nat",
  wissen: "wis",
  essen: "ess",
  sport: "spo",
  kultur: "kul",
  geschichte: "ges",
  alltag: "all",
};

export const LEVEL_SETTINGS = ["leicht", "gemischt", "knifflig"] as const;
export type LevelSetting = (typeof LEVEL_SETTINGS)[number];

/** Höchstlänge einer getippten Antwort in Zeichen (Codepoints). */
export const ANSWER_MAX = 60;

/** Punkte am Rundenende (siehe README). */
export const POINTS = {
  /** Je Person, die in dieser Runde vor einem selbst ausgeschieden ist. */
  outlasted: 10,
  /** Zusätzlich für alle, die am Rundenende noch sitzen. */
  survivor: 20,
  /** Konter: einen weitergegebenen Zug richtig beantwortet. */
  counter: 10,
} as const;

/** Richtige Antwort bei höchstens so viel Restzeit zählt für „Nerven aus Stahl“. */
export const NERVES_MS = 3_000;
