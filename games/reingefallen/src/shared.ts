// Von Server, TV- und Controller-View gemeinsam genutzte Typen von „Reingefallen!“.
// Die Lösung (solution, answer, why, outcome) steht ausschließlich in den Zuständen der Phase „reveal“.
import type { AvatarId, PlayerId } from "@couchplay/protocol";
import type { ColorId, KindId, Tempo } from "./constants.js";
import type { SeenPacked } from "./seen.js";

/** Dauer der Phasen ohne Spielereingabe (ms). */
export const TIMING = {
  /** Nicht überspringbar: Die Handys melden hier ihre schon gesehenen Fangfragen. */
  introMs: 9_000,
  /** Kurze Ansage vor jeder Aufgabe (nicht überspringbar, fängt auch zu spätes Tippen der vorigen Aufgabe ab). */
  readyMs: 1_800,
  revealMs: 7_500,
  standingsMs: 5_500,
  finalMs: 15_000,
  /** So lange nach dem angezeigten Ende zählen Eingaben noch (Netzlatenz). */
  graceMs: 500,
} as const;

/** Nach so vielen Aufgaben kommt ein Zwischenstand. */
export const STANDINGS_EVERY = 5;

export interface RfSettings {
  tasks: number;
  tempo: Tempo;
  penalty: boolean;
}

/** Eingaben vom Handy (game.input.data); Schema in server/input.ts. `n` = laufende Aufgabe, veraltete werden ignoriert. */
export type RfInput =
  | { type: "tap"; n: number; id: number }
  /** Nur „genau n-mal tippen“: fertig bzw. von vorne zählen. */
  | { type: "done"; n: number }
  | { type: "reset"; n: number }
  | { type: "seen"; ids: SeenPacked };

export interface Tile {
  id: number;
  text?: string;
  icon?: string;
  color?: ColorId;
  /** Schriftgröße (nur Ablenkung). */
  size?: "s" | "m" | "l";
}

/** Bedienfeld am Handy. */
export interface Pad {
  /** single: ein Tipp zählt; sequence: der Reihe nach; count: mehrmals tippen + Fertig; button: ein großer Knopf. */
  mode: "single" | "sequence" | "count" | "button";
  cols: 1 | 2 | 3;
  tiles: Tile[];
}

export type LightId = "rot" | "gelb" | "blau" | "gruen";

/** Was es nur am TV zu sehen gibt. */
export type Stage =
  | { type: "none" }
  | { type: "word"; text: string; ink: ColorId }
  | { type: "text"; text: string }
  | { type: "light"; light: LightId };

export interface RfPerson {
  id: PlayerId;
  name: string;
  avatar: AvatarId;
  color: number;
}
export interface RfPlayerInfo extends RfPerson {
  score: number;
  rank: number;
  left: boolean;
}

/** ok: richtig; trap: reingefallen; miss: nichts (rechtzeitig) getan. */
export type Outcome = "ok" | "trap" | "miss";

export interface RfResult {
  playerId: PlayerId;
  outcome: Outcome;
  /** Tatsächliche Punkteänderung (Abzug nie unter 0 Punkte gesamt). */
  points: number;
  /** Was der Spieler getan hat, als Text. */
  did: string;
}

export type AwardId = "falle" | "tempo" | "serie";
export interface RfAward {
  id: AwardId;
  playerIds: PlayerId[];
  value: number;
}

interface TvBase {
  /** 0-basiert; Gesamtzahl Aufgaben. */
  index: number;
  total: number;
  players: RfPlayerInfo[];
}
interface TvTask extends TvBase {
  kind: KindId;
  instruction: string;
  stage: Stage;
  pad: Pad;
}

export type RfTvState =
  | (TvBase & { phase: "intro"; endsAt: number; durationMs: number; penalty: boolean })
  | (TvBase & { phase: "ready"; kind: KindId })
  /** Kurz merken, was zu sehen ist (danach sind die Dinge weg). */
  | (TvBase & { phase: "watch"; kind: KindId; items: string[]; endsAt: number; durationMs: number })
  | (TvTask & {
      phase: "play";
      endsAt: number;
      durationMs: number;
      /** Nichtstun kann richtig sein: `done` bleibt leer, die Aufgabe läuft immer bis zum Ende. */
      quiet: boolean;
      done: PlayerId[];
    })
  | (TvTask & {
      phase: "reveal";
      endsAt: number;
      items: string[] | null;
      solution: number[];
      answer: string;
      why: string;
      results: RfResult[];
    })
  | (TvBase & { phase: "standings"; endsAt: number })
  | (TvBase & { phase: "final"; endsAt: number; durationMs: number; awards: RfAward[] });

interface ViewBase {
  index: number;
  total: number;
  score: number;
  rank: number;
  playerCount: number;
}

export type RfPlayerView =
  | (ViewBase & { phase: "intro" })
  | (ViewBase & { phase: "ready" })
  | (ViewBase & { phase: "watch" })
  | (ViewBase & {
      phase: "play";
      kind: KindId;
      instruction: string;
      /** Ein Teil der Aufgabe ist nur am TV zu sehen. */
      lookAtTv: boolean;
      pad: Pad;
      endsAt: number;
      durationMs: number;
      /** Abgegeben (ob richtig, erfährt man erst bei der Auflösung). */
      done: boolean;
      picked: number | null;
      /** Bei „sequence“: schon getippte Knöpfe. */
      progress: number[];
      /** Nur bei Fangfragen: für das Gedächtnis des Handys (seen.ts). */
      questionId: string | null;
    })
  | (ViewBase & { phase: "reveal"; outcome: Outcome; points: number; did: string; answer: string; why: string })
  | (ViewBase & { phase: "standings" })
  | (ViewBase & { phase: "final"; traps: number; right: number; awards: AwardId[] });

export interface RfResultData {
  questionIds: string[];
  total: number;
  awards: RfAward[];
  players: Array<{ id: PlayerId; name: string; score: number; rank: number; left: boolean; right: number; traps: number; misses: number }>;
}
