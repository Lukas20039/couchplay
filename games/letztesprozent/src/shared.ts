// Von Server, TV- und Controller-View gemeinsam genutzte Typen von „Das letzte Prozent“.
// Geheim bleiben bis zur Auflösung: Lösung, Erklärung und die Antworten der anderen (nur DASS jemand fertig ist).
import type { AvatarId, PlayerId } from "@couchplay/protocol";
import type { LadderId, Level } from "./constants.js";
import type { SeenPacked } from "./seen.js";

/** Dauer der Phasen ohne Spielereingabe (ms). */
export const TIMING = {
  /** Nicht überspringbar: die Handys melden hier ihre schon gesehenen Rätsel. */
  introMs: 10_000,
  /** Ansage der nächsten Stufe. */
  stepMs: 3_500,
  revealMs: 16_000,
  finalMs: 12_000,
} as const;

/** Zeichnung in eigenen Einheiten (w × h). */
export interface Figure {
  w: number;
  h: number;
  s: Array<["line", number, number, number, number] | ["circle", number, number, number] | ["text", number, number, string]>;
}
/** Bild zum Rätsel: Raster (Felder durch Leerzeichen getrennt), ganze Zeilen oder Zeichnung. */
export type Visual = { grid: string[] } | { lines: string[] } | { fig: Figure };

export interface LpSettings {
  ladder: LadderId;
  lives: number;
  seconds: number;
}

/** Eingaben vom Handy (game.input.data); Schema in server/input.ts. Antworten sind endgültig. */
export type LpInput =
  | { type: "choice"; index: number }
  | { type: "text"; text: string }
  | { type: "joker" }
  | { type: "seen"; ids: SeenPacked };

export interface LpPlayerInfo {
  id: PlayerId;
  name: string;
  avatar: AvatarId;
  color: number;
  score: number;
  rank: number;
  /** 0 = draußen, spielt aber für halbe Punkte weiter. */
  lives: number;
  /** Joker noch nicht verbraucht. */
  joker: boolean;
  left: boolean;
}

export interface LpPrompt {
  id: string;
  level: Level;
  text: string;
  visual: Visual | null;
  /** null: Antwort wird getippt. */
  options: string[] | null;
  /** Getippte Antwort ist eine Zahl (Zifferntastatur am Handy). */
  numeric: boolean;
}

/** absent: war getrennt und hat nicht geantwortet, verliert deshalb kein Leben. */
export type LpAnswer = { kind: "text"; text: string } | { kind: "joker" } | { kind: "none" } | { kind: "absent" };

export interface LpOutcome {
  playerId: PlayerId;
  answer: LpAnswer;
  correct: boolean;
  /** Punkte dieser Runde inklusive Anteil am Topf. */
  delta: number;
  lostLife: boolean;
}

export type LpAwardKind = "solo" | "streak" | "ghost";
export interface LpAward {
  kind: LpAwardKind;
  playerIds: PlayerId[];
  count: number;
}

export interface LpSolution {
  answer: string;
  explanation: string;
}

interface TvBase {
  /** 0-basiert. */
  step: number;
  ladder: readonly Level[];
  maxLives: number;
  pot: number;
  players: LpPlayerInfo[];
}

export type LpTvState =
  | (TvBase & { phase: "intro"; endsAt: number; durationMs: number })
  /** jokerNews: ab dieser Stufe darf der Joker gespielt werden. */
  | (TvBase & { phase: "step"; level: Level; jokerNews: boolean })
  | (TvBase & { phase: "question"; prompt: LpPrompt; endsAt: number; durationMs: number; done: PlayerId[] })
  | (TvBase & {
      phase: "reveal";
      prompt: LpPrompt;
      solution: LpSolution;
      outcomes: LpOutcome[];
      /** Nur beim letzten Prozent: wer den Topf bekommt und wie viel jeder (niemand: leere Liste). */
      jackpot: { playerIds: PlayerId[]; share: number } | null;
    })
  | (TvBase & { phase: "final"; endsAt: number; durationMs: number; champions: PlayerId[]; awards: LpAward[] });

interface ViewBase {
  step: number;
  total: number;
  lives: number;
  maxLives: number;
  score: number;
  rank: number;
  playerCount: number;
}

export type LpPlayerView =
  | (ViewBase & { phase: "intro" })
  | (ViewBase & { phase: "step"; level: Level })
  | (ViewBase & {
      phase: "question";
      prompt: LpPrompt;
      endsAt: number;
      durationMs: number;
      /** Eigene abgegebene Antwort. */
      answer: LpAnswer | null;
      canJoker: boolean;
    })
  | (ViewBase & { phase: "reveal"; solution: LpSolution; own: LpOutcome | null; solved: number; of: number; jackpot: number })
  | (ViewBase & { phase: "final"; champion: boolean; awards: LpAwardKind[] });

export interface LpResultData {
  questionIds: string[];
  champions: PlayerId[];
  awards: LpAward[];
  players: Array<{ id: PlayerId; name: string; score: number; rank: number; lives: number; left: boolean }>;
}
