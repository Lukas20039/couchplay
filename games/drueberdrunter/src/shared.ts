// Von Server, TV- und Controller-View gemeinsam genutzte Typen von „Drüber oder drunter“.
// Der verdeckte Wert taucht erst in der Phase "reveal" auf; bis dahin sieht der TV nur, WER getippt hat.
import type { AvatarId, PlayerId } from "@couchplay/protocol";
import type { CategoryId, Direction } from "./constants.js";
import type { SeenPacked } from "./seen.js";

export { CATEGORY_IDS, type CategoryId, type Direction } from "./constants.js";

/** Dauer der Phasen ohne Spielereingabe (ms). */
export const TIMING = {
  /** Nicht überspringbar: Handys melden hier ihre gespielten Themen. */
  introMs: 8_000,
  /** Themenkarte zu Rundenbeginn. */
  topicMs: 5_000,
  /** Auflösung: Tür zu, … */
  revealLeadMs: 600,
  /** … Wert zählt hoch und der Lift fährt, … */
  revealCountMs: 3_400,
  /** … danach Ergebnis und Lesezeit. Die ganze Auflösung ist überspringbar. */
  revealHoldMs: 3_800,
  standingsMs: 6_000,
  finalMs: 9_000,
} as const;

export const REVEAL_MS = TIMING.revealLeadMs + TIMING.revealCountMs + TIMING.revealHoldMs;

export interface DdSettings {
  categories: CategoryId[];
  rounds: number;
  steps: number;
  answerSeconds: number;
}

/** Eingaben vom Handy (game.input.data); Schema in server/input.ts. */
export type DdInput =
  /** Tipp, sofort fix. double nur wirksam, wenn in dieser Runde noch nicht verwendet. */
  | { type: "tip"; dir: Direction; double: boolean }
  /** Schon gespielte Themen dieses Handys (seen.ts). */
  | { type: "seen"; ids: SeenPacked };

export interface DdPlayerInfo {
  id: PlayerId;
  name: string;
  avatar: AvatarId;
  color: number;
  score: number;
  rank: number;
  /** Punkte der laufenden bzw. zuletzt gespielten Runde. */
  roundPoints: number;
  /** Aktuelle Serie in dieser Runde. */
  streak: number;
  /** Längste Serie und richtige Tipps im ganzen Spiel. */
  bestStreak: number;
  correct: number;
  left: boolean;
}

/** Thema ohne Einträge. */
export interface DdTopic {
  category: CategoryId;
  icon: string;
  title: string;
  question: string;
  unit: string;
  up: string;
  down: string;
  stand: string | null;
}

export interface DdHidden {
  label: string;
  note: string | null;
}
export interface DdKnown extends DdHidden {
  value: number;
}

export interface DdResult {
  playerId: PlayerId;
  /** null = nicht getippt. */
  dir: Direction | null;
  correct: boolean;
  doubled: boolean;
  /** Veränderung des Punktestands (kann negativ sein). */
  points: number;
  /** Serie nach diesem Vergleich. */
  streak: number;
}

interface TvBase {
  /** 0-basiert; Gesamtzahl Runden. */
  round: number;
  total: number;
  solo: boolean;
  players: DdPlayerInfo[];
}
interface TvStep extends TvBase {
  topic: DdTopic;
  /** Vergleich in dieser Runde, 0-basiert. */
  step: number;
  steps: number;
  known: DdKnown;
}

export type DdTvState =
  | (TvBase & { phase: "intro"; endsAt: number; categories: CategoryId[]; steps: number })
  | (TvBase & { phase: "topic"; endsAt: number; topic: DdTopic; steps: number })
  | (TvStep & {
      phase: "tip";
      next: DdHidden;
      endsAt: number;
      durationMs: number;
      /** Wer schon getippt hat, in Startreihenfolge (ohne Richtung). */
      tipped: PlayerId[];
    })
  | (TvStep & {
      phase: "reveal";
      next: DdKnown;
      answer: Direction;
      /** Alle aktiven Teilnehmer in Startreihenfolge. */
      results: DdResult[];
      /** Serverzeit: Animationsbeginn, Zählbeginn und ab wann das Ergebnis steht. */
      revealAt: number;
      countAt: number;
      resultAt: number;
      endsAt: number;
    })
  | (TvBase & { phase: "standings"; endsAt: number })
  | (TvBase & { phase: "final"; endsAt: number; durationMs: number });

interface ViewBase {
  round: number;
  total: number;
  score: number;
  rank: number;
  playerCount: number;
  solo: boolean;
}
interface ViewStep extends ViewBase {
  topic: DdTopic;
  step: number;
  steps: number;
  known: DdKnown;
}

export type DdPlayerView =
  | (ViewBase & { phase: "intro" })
  | (ViewBase & { phase: "topic"; topicId: string; topic: DdTopic })
  | (ViewStep & {
      phase: "tip";
      next: DdHidden;
      /** Eigener Tipp (null = noch offen). */
      tip: { dir: Direction; doubled: boolean } | null;
      canDouble: boolean;
      streak: number;
      endsAt: number;
      durationMs: number;
    })
  | (ViewStep & {
      phase: "reveal";
      next: DdKnown;
      answer: Direction;
      result: DdResult;
      /** Punktestand vor der Auflösung (bis resultAt anzeigen, sonst verrät das Handy das Ergebnis). */
      scoreBefore: number;
      resultAt: number;
    })
  | (ViewBase & { phase: "standings"; roundPoints: number })
  | (ViewBase & { phase: "final"; correct: number; bestStreak: number; played: number });

export interface DdResultData {
  topicIds: string[];
  total: number;
  players: Array<{ id: PlayerId; name: string; score: number; rank: number; correct: number; bestStreak: number; left: boolean }>;
}
