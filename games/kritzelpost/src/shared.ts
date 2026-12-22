// Von Server, TV- und Controller-View gemeinsam genutzte Typen von „Kritzelpost“.
// Während der Arbeitsphasen sieht jede Person nur die unmittelbar vorige Station ihres Briefs; der TV
// zeigt Inhalte erst bei der Zustellung.
import type { AvatarId, PlayerId } from "@couchplay/protocol";
import { DRAW_LIMITS } from "./constants.js";

/** Dauer der Phasen (ms). */
export const TIMING = {
  introMs: 9_000,
  /** Nachlauf nach Ablauf der Arbeitszeit: Handys liefern Entwurf und letzte Striche noch ab. */
  graceMs: 1_500,
  coverMs: 3_000,
  textMs: 4_500,
  drawingMs: 5_500,
  voteMs: 20_000,
  stampsMs: 5_000,
  finalMs: 9_000,
  /** So oft wird die Ansicht der Zeichnenden (mit ihren Strichen, für Reconnects) aufgefrischt. */
  drawerBackupMs: 2_000,
} as const;

export interface KpSettings {
  stations: number;
  drawSeconds: number;
  writeSeconds: number;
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

/** Aufgabe einer Station: erst schreiben, dann abwechselnd zeichnen und beschreiben. */
export type TaskKind = "write" | "draw" | "describe";
export const taskOf = (step: number): TaskKind => (step === 0 ? "write" : step % 2 === 1 ? "draw" : "describe");

/** Eingaben vom Handy (game.input.data); Schema in server/input.ts. */
export type KpInput =
  | { type: "text"; text: string }
  | { type: "stroke"; id: number; color: number; size: number; points: number[] }
  | { type: "fill"; id: number; color: number; x: number; y: number }
  | { type: "undo" }
  | { type: "clear" }
  /** Zeichnung fertig. */
  | { type: "done" }
  /** Stempel für die Station `step` des gezeigten Briefs. */
  | { type: "vote"; step: number };

export interface Person {
  id: PlayerId;
  name: string;
  avatar: AvatarId;
  color: number;
}

export interface KpPlayerInfo extends Person {
  /** Gesammelte Stempel. */
  score: number;
  rank: number;
  /** Arbeitsphase: abgegeben. Abstimmung: gestempelt. */
  done: boolean;
  left: boolean;
}

/** Eine Station eines Briefs. `missing`: nichts abgegeben (Text stammt dann vom Postamt, Zeichnung ist leer). */
export type Entry = { step: number; author: Person; missing: boolean; stamps: number } & (
  | { kind: "text"; text: string }
  | { kind: "drawing"; strokes: Stroke[] }
);

interface TvBase {
  players: KpPlayerInfo[];
}

interface TvLetter extends TvBase {
  /** 0-basiert; Gesamtzahl der Briefe. */
  letter: number;
  letters: number;
  steps: number;
  owner: Person;
  /** Schon aufgedeckte Stationen. */
  entries: Entry[];
  endsAt: number;
}

export type KpTvState =
  | (TvBase & { phase: "intro"; endsAt: number })
  | (TvBase & { phase: "work"; task: TaskKind; step: number; steps: number; endsAt: number; durationMs: number })
  | (TvLetter & { phase: "deliver" })
  | (TvLetter & { phase: "vote"; durationMs: number })
  /** Stempel sind ausgezählt (`stamps` in den Stationen; vorher immer 0). */
  | (TvLetter & { phase: "stamps" })
  | (TvBase & { phase: "final"; endsAt: number });

interface ViewBase {
  score: number;
  rank: number;
  playerCount: number;
}

interface WorkBase extends ViewBase {
  phase: "work";
  step: number;
  steps: number;
  endsAt: number;
  durationMs: number;
  done: boolean;
}

export interface VoteOption {
  step: number;
  kind: "text" | "drawing";
  author: string;
  /** Nur bei kind = "text". */
  text: string;
}

export type KpPlayerView =
  | (ViewBase & { phase: "intro" })
  | (WorkBase & { task: "write"; ideas: string[] })
  | (WorkBase & {
      task: "draw";
      text: string;
      /** Bisherige Striche (stellt die Canvas nach einem Reload wieder her). */
      strokes: Stroke[];
      /** Kleinste Strich-ID, die der Server noch nicht kennt. */
      nextStrokeId: number;
    })
  | (WorkBase & { task: "describe"; strokes: Stroke[] })
  | (ViewBase & { phase: "deliver"; owner: string; mine: boolean })
  | (ViewBase & { phase: "vote"; letter: number; options: VoteOption[]; picked: number | null; endsAt: number; durationMs: number })
  | (ViewBase & { phase: "stamps"; letter: number; gained: number })
  | (ViewBase & { phase: "final" });

export interface KpResultData {
  letters: number;
  steps: number;
  players: Array<{ id: PlayerId; name: string; score: number; rank: number; left: boolean }>;
}
