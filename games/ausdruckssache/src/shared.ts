// Von Server, TV- und Controller-View gemeinsam genutzte Typen von „Ausdruckssache“.
// Der laufende Begriff steht nur in der Ansicht des Darstellers und (beim Erklären) des Aufpassers.
// Der TV zeigt Begriffe erst, wenn sie erraten sind, übersprungene erst in der Zusammenfassung.
import type { AvatarId, PlayerId } from "@couchplay/protocol";
import { DRAW_LIMITS, type Kind, type Level } from "./constants.js";

export { KINDS, LEVELS, type Kind, type Level } from "./constants.js";

/** Dauer der Phasen (ms). Nur summary/final sind überspringbare Wartezeiten (Intro nicht: seen-Meldungen). */
export const TIMING = {
  introMs: 11_000,
  chooseMs: 12_000,
  /** „Vorhang auf in 3, 2, 1“ – noch ohne Begriff. */
  readyMs: 4_000,
  summaryMs: 9_000,
  finalMs: 10_000,
  /** So lange kann der Aufpasser einen eben erst gewerteten Begriff noch beanstanden. */
  reportWindowMs: 6_000,
  /** Höchstens so oft geht während des Zeichnens ein TV-Zustand raus. */
  tvThrottleMs: 120,
  /** So oft wird die Ansicht des Zeichners (mit seinen Strichen, für Reconnects) aufgefrischt. */
  drawerBackupMs: 2_000,
} as const;

/** So oft darf der Darsteller je Auftritt „Weiter“ tippen. */
export const SKIPS_PER_TURN = 3;

/** Finale: doppelte Punkte; je Punkt Rückstand eine Sekunde länger Zeit, höchstens maxBonusSeconds. */
export const FINALE = { factor: 2, secondsPerPoint: 1, maxBonusSeconds: 20 } as const;

export type Mode = "teams" | "solo";
export type Team = 0 | 1;

export interface AsSettings {
  mode: Mode;
  kinds: Kind[];
  turnSeconds: number;
  /** Auftritte pro Person. */
  rounds: number;
}

/**
 * Ein Strich: Farbe/Größe als Index (PALETTE/SIZES), Punkte flach [x, y, x, y, …] in 0–1000.
 * `fill`: Füll-Eimer an Punkt [x, y] (size 0) – füllt die zusammenhängende Fläche gleicher Farbe.
 */
export interface Stroke {
  id: number;
  color: number;
  size: number;
  points: number[];
  fill?: true;
}

/** So viel zählt ein Strich bzw. eine Füllung gegen DRAW_LIMITS.drawingPoints (Server und Handy gleich). */
export const strokeCost = (s: Stroke): number => (s.fill ? DRAW_LIMITS.fillCost : s.points.length / 2);

/**
 * Eingaben vom Handy (game.input.data); Schema in server/input.ts.
 * `n` ist die Nummer des Begriffs, auf den sich die Eingabe bezieht – verspätete Eingaben (Doppeltipp,
 * Striche vom vorigen Blatt) verfallen dadurch.
 */
export type AsInput =
  | { type: "level"; level: Level }
  /** `by`: wer es erraten hat (nur jeder gegen jeden). */
  | { type: "correct"; n: number; by?: PlayerId }
  | { type: "skip"; n: number }
  /** Aufpasser meldet ein verbotenes Wort. */
  | { type: "report"; n: number }
  | { type: "stroke"; n: number; id: number; color: number; size: number; points: number[] }
  | { type: "fill"; n: number; id: number; color: number; x: number; y: number }
  | { type: "undo"; n: number }
  | { type: "clear"; n: number }
  /** Schon gespielte Begriffe dieses Handys (seen.ts). */
  | { type: "seen"; ids: Record<string, number[]> };

export interface Person {
  id: PlayerId;
  name: string;
  avatar: AvatarId;
  color: number;
}

export interface AsPlayerInfo extends Person {
  /** null = jeder gegen jeden. */
  team: Team | null;
  left: boolean;
}

/** Wertungsseite: ein Team oder (jeder gegen jeden) eine Person. */
export interface SideInfo {
  /** "team0"/"team1" oder Spieler-ID. */
  id: string;
  team: Team | null;
  members: PlayerId[];
  score: number;
  rank: number;
  /** Punkte aus dem laufenden bzw. letzten Auftritt. */
  gained: number;
}

/** Umbau, weil jemand gegangen ist (wird beim nächsten Auftritt angesagt). */
export type Change = { type: "moved"; name: string; team: Team } | { type: "solo" };

export interface SolvedTerm {
  n: number;
  word: string;
  points: number;
  /** Wer es erraten hat (nur jeder gegen jeden). */
  by: Person | null;
}

export type EntryStatus = "ok" | "skipped" | "violation" | "open";
export interface SummaryEntry extends SolvedTerm {
  /** "open" = lief noch, als die Zeit um war. */
  status: EntryStatus;
}

export type EndReason = "time" | "left";

interface TvBase {
  mode: Mode;
  /** 0-basiert; Gesamtzahl der Auftritte. */
  turn: number;
  total: number;
  players: AsPlayerInfo[];
  /** Teams in fester Reihenfolge, Einzelspieler nach Rang. */
  sides: SideInfo[];
  /** Richtwert, ab dem ein Vorhang weit offen ist (siehe curtainOpen). */
  goal: number;
}

interface TvTurn extends TvBase {
  performer: Person;
  /** Wertungsseite des Darstellers. */
  sideId: string;
  kind: Kind;
  /** Finale: doppelte Punkte, Zusatzzeit bei Rückstand. */
  finale: boolean;
  factor: number;
  bonusSeconds: number;
}

export type AsTvState =
  | (TvBase & { phase: "intro"; endsAt: number })
  | (TvTurn & { phase: "choose"; endsAt: number; change: Change | null })
  | (TvTurn & { phase: "ready"; endsAt: number; level: Level; watchdog: Person | null })
  | (TvTurn & {
      phase: "play";
      endsAt: number;
      durationMs: number;
      level: Level;
      watchdog: Person | null;
      /** Erratene Begriffe, neueste zuerst. */
      solved: SolvedTerm[];
      skipsLeft: number;
      violations: number;
      strokes: Stroke[];
      /** Steigt bei jedem neuen Blatt, Zurück und Löschen. */
      rev: number;
    })
  | (TvTurn & { phase: "summary"; endsAt: number; entries: SummaryEntry[]; gained: number; reason: EndReason })
  | (TvBase & { phase: "final"; endsAt: number });

/** Laufender Begriff (nur Darsteller und Aufpasser). */
export interface Term {
  n: number;
  id: string;
  word: string;
  /** Nur beim Erklären. */
  forbidden: string[];
}

interface ViewBase {
  mode: Mode;
  turn: number;
  total: number;
  team: Team | null;
  score: number;
  rank: number;
  sideCount: number;
}

/** Rolle der Nicht-Darsteller: mitraten oder (gegnerisches Team) zuschauen. */
export type AudienceRole = "guess" | "watch";

interface ViewTurn extends ViewBase {
  performer: Person;
  kind: Kind;
  finale: boolean;
  factor: number;
}

export type AsPlayerView =
  | (ViewBase & { phase: "intro"; endsAt: number; mates: Person[] })
  | (ViewTurn & { phase: "choose"; role: "perform"; endsAt: number; durationMs: number })
  | (ViewTurn & { phase: "choose"; role: AudienceRole })
  | (ViewTurn & { phase: "ready"; role: "perform" | "watchdog" | AudienceRole; endsAt: number; level: Level })
  | (ViewTurn & {
      phase: "play";
      role: "perform";
      level: Level;
      term: Term;
      endsAt: number;
      durationMs: number;
      skipsLeft: number;
      solved: number;
      gained: number;
      violations: number;
      /** Jeder gegen jeden: Wer kann es erraten haben? Sonst null. */
      guessers: Person[] | null;
      /** Bisherige Striche des Blatts (stellt die Canvas nach einem Reload wieder her). */
      strokes: Stroke[];
      nextStrokeId: number;
    })
  | (ViewTurn & {
      phase: "play";
      role: "watchdog";
      term: Term;
      /** Eben gewerteter Begriff, den man bis `until` noch beanstanden kann. */
      last: { n: number; word: string; until: number } | null;
      endsAt: number;
      durationMs: number;
      violations: number;
    })
  | (ViewTurn & { phase: "play"; role: AudienceRole; endsAt: number; durationMs: number; solved: number; gained: number })
  | (ViewTurn & {
      phase: "summary";
      role: "perform" | AudienceRole;
      entries: SummaryEntry[];
      gained: number;
      /** Eigene Punkte aus diesem Auftritt. */
      ownGained: number;
      /** IDs für das Gedächtnis des Handys. */
      wordIds: string[];
    })
  | (ViewBase & { phase: "final" });

export interface AsResultData {
  /** Gespielte Begriffe (für ctx.previous bei der Revanche). */
  wordIds: string[];
  mode: Mode;
  sides: SideInfo[];
  players: Array<{ id: PlayerId; name: string; team: Team | null; score: number; rank: number; solved: number; left: boolean }>;
}

/** Anteil 0…1, den der Vorhang offen ist: steigt mit jedem Punkt, wird aber nie ganz fertig. */
export const curtainOpen = (score: number, goal: number): number => (score <= 0 ? 0 : 1 - Math.exp((-1.8 * score) / Math.max(1, goal)));
