// Von Server, TV- und Controller-View gemeinsam genutzte Typen der „Zweifelmünze“.
// Geheim bleibt: die verdeckte Antwort bis zum Aufdecken (auch, ob die Person gepasst hat), alle Wertungen und die
// Lösung bis zum Ergebnis, sowie wer schon gezweifelt oder geglaubt hat (nur DASS jemand entschieden hat).
import type { AvatarId, PlayerId } from "@couchplay/protocol";
import type { CategoryId, Claim, HiddenMode } from "./constants.js";
import type { SeenPacked } from "./seen.js";

export { CATEGORY_IDS, type CategoryId, type Claim, type HiddenMode } from "./constants.js";

/** Dauer der Phasen ohne Spielereingabe (ms). */
export const TIMING = {
  /** Nicht überspringbar: die Handys melden hier ihre schon gesehenen Fragen. */
  introMs: 9_000,
  pickMs: 15_000,
  /** Auslosung am TV: so lange läuft der Lichtkegel, danach steht die Person fest. */
  drawSpinMs: 2_600,
  drawMs: 4_800,
  /** Verdeckte Antwort umgedreht, Wertung noch offen (nicht überspringbar). */
  flipMs: 3_200,
  resultMs: 10_000,
  finalMs: 12_000,
} as const;

export interface ZmSettings {
  hidden: HiddenMode;
  categories: CategoryId[];
  rounds: number;
  startCoins: number;
  answerSeconds: number;
  doubtSeconds: number;
}

/** Eingaben vom Handy (game.input.data); Schema in server/input.ts. */
export type ZmInput =
  /** Eigene Antwort (endgültig); null = „Weiß ich nicht“. */
  | { type: "answer"; text: string | null }
  /** Auswahl der verdeckten Person; null = Zufall. */
  | { type: "pick"; playerId: PlayerId | null }
  /** Behauptung der verdeckten Person (änderbar). */
  | { type: "claim"; claim: Claim }
  /** Münze setzen oder glauben (endgültig). */
  | { type: "decide"; doubt: boolean }
  | { type: "seen"; ids: SeenPacked };

export interface ZmPlayerInfo {
  id: PlayerId;
  name: string;
  avatar: AvatarId;
  color: number;
  coins: number;
  rank: number;
  left: boolean;
}

/** Antwort einer Person: Text, gepasst (null) oder gar nichts abgeschickt. */
export type ZmAnswer = { kind: "text"; text: string } | { kind: "pass" } | { kind: "none" };

export interface ZmOutcome {
  playerId: PlayerId;
  correct: boolean;
  /** Entscheidung über die verdeckte Antwort (null: verdeckte Person selbst, getrennt oder keine Auslosung). */
  decision: "doubt" | "believe" | null;
  /** Veränderung der Münzen in dieser Runde. */
  delta: number;
}

export type ZmAwardKind = "bluffer" | "detective" | "brain";
export interface ZmAward {
  kind: ZmAwardKind;
  playerIds: PlayerId[];
  count: number;
}

interface TvBase {
  /** 0-basiert. */
  round: number;
  total: number;
  players: ZmPlayerInfo[];
}
interface TvQuestion extends TvBase {
  category: CategoryId;
  text: string;
}
interface TvTable extends TvQuestion {
  targetId: PlayerId;
  claim: Claim | null;
  /** Offene Antworten der anderen (ohne Wertung). */
  answers: Array<{ playerId: PlayerId; answer: ZmAnswer }>;
}

export type ZmTvState =
  | (TvBase & { phase: "intro"; endsAt: number; durationMs: number; hidden: HiddenMode; startCoins: number })
  | (TvQuestion & { phase: "answer"; endsAt: number; durationMs: number; done: PlayerId[] })
  | (TvQuestion & { phase: "pick"; endsAt: number; durationMs: number; chooserId: PlayerId; candidates: PlayerId[] })
  | (TvQuestion & { phase: "draw"; startedAt: number; spin: boolean; candidates: PlayerId[]; targetId: PlayerId })
  | (TvTable & { phase: "doubt"; endsAt: number; durationMs: number; decided: PlayerId[] })
  | (TvTable & { phase: "flip"; hidden: ZmAnswer; doubters: PlayerId[] })
  | (TvQuestion & {
      phase: "result";
      solution: string;
      /** null: niemand hat geantwortet oder die verdeckte Person ist gegangen. */
      targetId: PlayerId | null;
      answers: Array<{ playerId: PlayerId; answer: ZmAnswer }>;
      outcomes: ZmOutcome[];
    })
  | (TvBase & { phase: "final"; endsAt: number; durationMs: number; awards: ZmAward[] });

interface ViewBase {
  round: number;
  total: number;
  coins: number;
  rank: number;
  playerCount: number;
}

export interface ZmOwnResult {
  solution: string;
  answer: ZmAnswer;
  correct: boolean;
  delta: number;
  /** Name der verdeckten Person; null, wenn man es selbst war oder es keine gab. */
  targetName: string | null;
  targetCorrect: boolean;
  decision: "doubt" | "believe" | null;
  /** Man war selbst verdeckt: so viele haben gezweifelt bzw. geglaubt. */
  self: { doubters: number; believers: number } | null;
}

export type ZmPlayerView =
  | (ViewBase & { phase: "intro" })
  | (ViewBase & { phase: "answer"; questionId: string; text: string; endsAt: number; durationMs: number; answer: ZmAnswer; refill: boolean })
  | (ViewBase & {
      phase: "pick";
      endsAt: number;
      durationMs: number;
      chooserName: string;
      /** Nur für die auswählende Person. */
      options: Array<{ id: PlayerId; name: string; avatar: AvatarId; color: number }> | null;
    })
  | (ViewBase & { phase: "draw" })
  | (ViewBase & {
      phase: "doubt";
      text: string;
      endsAt: number;
      durationMs: number;
      answer: ZmAnswer;
      role: { kind: "target"; claim: Claim | null } | { kind: "doubter"; targetName: string; claim: Claim | null; doubt: boolean | null };
    })
  | (ViewBase & { phase: "flip" })
  | (ViewBase & { phase: "result"; result: ZmOwnResult })
  | (ViewBase & { phase: "final"; awards: ZmAwardKind[] });

export interface ZmResultData {
  questionIds: string[];
  awards: ZmAward[];
  players: Array<{ id: PlayerId; name: string; coins: number; rank: number; left: boolean }>;
}
