// Von Server, TV- und Controller-View gemeinsam genutzte Typen von „Einer bleibt übrig“.
// Geheimhaltung: Die Antwortliste bleibt am Server. TV und Handys sehen nur schon genannte Antworten und die Zahl
// der noch offenen; nicht genannte Einträge zeigt erst das Rundenende (und nur am TV).
import type { AvatarId, PlayerId } from "@couchplay/protocol";
import type { GroupId, LevelSetting } from "./constants.js";
import type { SeenPacked } from "./seen.js";

export { GROUP_IDS, type GroupId, type LevelSetting } from "./constants.js";

export const TIMING = {
  /** Nicht überspringbar: die Handys melden hier ihre schon gespielten Kategorien. */
  introMs: 9_000,
  categoryMs: 6_000,
  /** Kurze Pause nach einer richtigen Antwort. */
  beatOkMs: 1_400,
  /** Pause nach einem verlorenen Leben (Sessel wackelt oder verschwindet). */
  beatLostMs: 2_600,
  /** Pause nach dem Weitergeben, damit die Zielperson umschaltet. */
  beatPassMs: 2_400,
  beatLeftMs: 1_200,
  roundEndMs: 13_000,
  finalMs: 13_000,
  /** Zug einer gerade nicht verbundenen Person (bei Rückkehr gilt wieder die volle Zeit). */
  offlineTurnMs: 6_000,
  /** Netz-Kulanz: so lange nach Ablauf zählt eine abgeschickte Antwort noch. */
  graceMs: 400,
  /** Je kompletter Umlauf wird die Zugzeit um so viel kürzer … */
  lapStepMs: 1_000,
  /** … aber nie kürzer als das (und nie unter 60 % der eingestellten Zeit). */
  minTurnMs: 8_000,
} as const;

/** Am Rundenende gezeigte, nicht genannte Einträge. */
export const MISSED_SHOWN = 12;

export interface EbSettings {
  groups: GroupId[];
  level: LevelSetting;
  rounds: number;
  lives: number;
  turnSeconds: number;
}

/** Eingaben vom Handy (game.input.data); Schema in server/input.ts. `turn` = Nummer des Zugs, auf den man reagiert. */
export type EbInput =
  | { type: "answer"; turn: number; text: string }
  /** Joker: den Zug an eine andere Person weitergeben. */
  | { type: "pass"; turn: number; to: PlayerId }
  /** „Mir fällt nichts ein“ – Leben sofort abgeben statt warten. */
  | { type: "giveup"; turn: number }
  | { type: "seen"; ids: SeenPacked };

export interface EbPlayerInfo {
  id: PlayerId;
  name: string;
  avatar: AvatarId;
  color: number;
  score: number;
  rank: number;
  /** Leben in der laufenden Runde. */
  lives: number;
  /** Sitzt in dieser Runde nicht mehr (ausgeschieden oder weg). */
  out: boolean;
  /** Joker „Weitergeben“ noch verfügbar (einer pro Spiel). */
  joker: boolean;
  /** Punkte und Platz der zuletzt gewerteten Runde. */
  roundPoints: number;
  roundPlace: number;
  left: boolean;
}

export interface EbCategory {
  id: string;
  group: GroupId;
  title: string;
  hint: string | null;
  level: 1 | 2 | 3;
}

export interface EbNamed {
  text: string;
  by: PlayerId;
}

export type EbEventKind = "ok" | "dup" | "unknown" | "unclear" | "timeout" | "giveup" | "pass" | "left";

/** Letztes Geschehen (TV: Sprechblase in der Mitte). */
export interface EbEvent {
  /** Fortlaufend, damit gleiche Ereignisse neu animieren. */
  seq: number;
  kind: EbEventKind;
  playerId: PlayerId;
  /** Antwort (ok/dup: Listeneintrag, sonst wie getippt). */
  text: string;
  /** pass: Zielperson. */
  to: PlayerId | null;
  /** timeout/giveup: damit ausgeschieden. */
  out: boolean;
  /** ok: Konter auf einen weitergegebenen Zug. */
  counter: boolean;
}

export type EbAwardKind = "lexikon" | "konter" | "nerven";
export interface EbAward {
  kind: EbAwardKind;
  playerIds: PlayerId[];
  count: number;
}

export type EbRoundEndReason =
  /** Nur noch eine Person sitzt. */
  | "last"
  /** Alle Einträge genannt. */
  | "complete";

interface TvBase {
  /** 0-basiert; Gesamtzahl Runden. */
  round: number;
  total: number;
  maxLives: number;
  /** In Sitzreihenfolge. */
  players: EbPlayerInfo[];
}

export type EbTvState =
  | (TvBase & { phase: "intro"; endsAt: number; durationMs: number; groups: GroupId[]; turnSeconds: number })
  | (TvBase & { phase: "category"; category: EbCategory; starter: PlayerId; endsAt: number; durationMs: number })
  | (TvBase & {
      /** turn = jemand ist dran; beat = kurze Pause danach. */
      phase: "turn" | "beat";
      category: EbCategory;
      named: EbNamed[];
      /** Noch offene Einträge der Liste. */
      remaining: number;
      /** Wer dran ist (beat: wer gerade dran war). */
      current: PlayerId;
      /** Wer danach dran ist (null = Runde endet). */
      next: PlayerId | null;
      /** Zug wurde von dieser Person weitergegeben. */
      passedBy: PlayerId | null;
      endsAt: number;
      durationMs: number;
      event: EbEvent | null;
    })
  | (TvBase & {
      phase: "roundEnd";
      category: EbCategory;
      reason: EbRoundEndReason;
      winners: PlayerId[];
      namedCount: number;
      /** Auswahl nicht genannter Einträge und deren Gesamtzahl. */
      missed: string[];
      missedCount: number;
      endsAt: number;
      durationMs: number;
      last: boolean;
    })
  | (TvBase & { phase: "final"; endsAt: number; durationMs: number; awards: EbAward[] });

interface ViewBase {
  round: number;
  total: number;
  score: number;
  rank: number;
  playerCount: number;
}

export interface EbTarget {
  id: PlayerId;
  name: string;
  avatar: AvatarId;
  color: number;
  lives: number;
}

export type EbPlayerView =
  | (ViewBase & { phase: "intro"; endsAt: number })
  | (ViewBase & {
      phase: "play";
      category: EbCategory;
      lives: number;
      maxLives: number;
      /** Schon raus: Platz in dieser Runde, sonst null. */
      place: number | null;
      joker: boolean;
      /** Laufender Zug; null = Kategorie wird vorgestellt oder kurze Pause. */
      turn: { id: number; mine: boolean; name: string; passedBy: string | null; endsAt: number; durationMs: number } | null;
      /** Man ist als Nächstes dran. */
      nextUp: boolean;
      /** Rückmeldung zur eigenen letzten Eingabe bzw. zum eigenen Zug. */
      feedback: { seq: number; kind: EbEventKind; text: string; counter: boolean } | null;
      /** Zuletzt genannte Antwort. */
      last: { text: string; name: string } | null;
      /** An wen man weitergeben kann (leer = gerade nicht möglich). */
      targets: EbTarget[];
    })
  | (ViewBase & { phase: "roundEnd"; place: number; points: number; survived: boolean; reason: EbRoundEndReason; counters: number })
  | (ViewBase & { phase: "final"; answers: number; awards: EbAwardKind[] });

export interface EbResultData {
  categoryIds: string[];
  total: number;
  awards: EbAward[];
  players: Array<{ id: PlayerId; name: string; score: number; rank: number; answers: number; counters: number; left: boolean }>;
}
