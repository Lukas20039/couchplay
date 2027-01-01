// Von Server, TV- und Controller-View gemeinsam genutzte Typen von „Blackjack“.
// Geheim bleibt: die verdeckte Karte des Dealers, bis er sie umdreht (in allen Zuständen davor `null`).
import type { AvatarId, PlayerId } from "@couchplay/protocol";
import type { Card } from "./cards.js";

export const TIMING = {
  introMs: 9_000,
  /** Austeilen: Grundzeit plus Abstand je Karte (der TV lässt sie im selben Takt einfliegen). */
  dealBaseMs: 1_300,
  dealCardMs: 170,
  /** Wer noch spielt, hat nach jeder eigenen Entscheidung mindestens noch so lange Zeit. */
  graceMs: 10_000,
  /** Kurze Pause nach der letzten Entscheidung, damit man die letzte Karte noch sieht. */
  settleMs: 1_400,
  /** Takt des Dealers: Karte umdrehen, jede weitere Karte, Pause danach. */
  dealerStepMs: 1_400,
  resultMs: 9_000,
  finalMs: 12_000,
} as const;

/** Einsätze sind Vielfache davon; zugleich der Mindesteinsatz. */
export const MIN_BET = 10;
/** Wer sich den Mindesteinsatz nicht mehr leisten kann, bekommt so viel vom Haus. */
export const REFILL = 100;
export const CHIP_VALUES = [10, 50, 100, 500] as const;
export const DECKS = 6;
export const DEALER_STANDS = 17;

export interface BjSettings {
  rounds: number;
  startChips: number;
  seconds: number;
}

export type BjAction = "hit" | "stand" | "double" | "split";

/** Eingaben vom Handy (game.input.data); Schema in server/input.ts. */
export type BjInput =
  /** Einsatz (endgültig); 0 = diese Runde aussetzen. */
  | { type: "bet"; amount: number }
  /** `hand`/`cards` = Stand, auf den sich die Eingabe bezieht: so zieht ein Doppeltipp nicht zweimal. */
  | { type: "act"; action: BjAction; hand: number; cards: number };

export type BjOutcome = "blackjack" | "win" | "push" | "lose" | "bust";

export interface BjHand {
  cards: Card[];
  bet: number;
  doubled: boolean;
  /** Keine Entscheidung mehr offen. */
  done: boolean;
  blackjack: boolean;
  /** Erst im Ergebnis gesetzt. */
  outcome: BjOutcome | null;
}

export interface BjPlayerInfo {
  id: PlayerId;
  name: string;
  avatar: AvatarId;
  color: number;
  /** Chips ohne den Einsatz, der gerade am Tisch liegt. */
  chips: number;
  rank: number;
  left: boolean;
}

export interface BjSeat extends BjPlayerInfo {
  /** Einsatz der Setzphase (0: keiner oder noch offen); Verdoppeln und Teilen stehen in `hands`. */
  bet: number;
  hands: BjHand[];
  /** Hand, die gerade dran ist (-1: fertig oder nicht dabei). */
  active: number;
  /** Hat in der Setzphase entschieden. */
  ready: boolean;
  /** Gewinn/Verlust dieser Runde, erst im Ergebnis. */
  delta: number | null;
}

export type BjAwardKind = "naturals" | "biggest" | "busts";
export interface BjAward {
  kind: BjAwardKind;
  playerIds: PlayerId[];
  count: number;
}

interface TvBase {
  /** 0-basiert. */
  round: number;
  total: number;
}
interface TvTable extends TvBase {
  seats: BjSeat[];
  /** null = verdeckte Karte. */
  dealer: Array<Card | null>;
}

export type BjTvState =
  | (TvBase & { phase: "intro"; endsAt: number; durationMs: number; startChips: number; players: BjPlayerInfo[] })
  | (TvTable & { phase: "bet"; endsAt: number; durationMs: number })
  | (TvTable & { phase: "deal" })
  | (TvTable & { phase: "play"; endsAt: number; durationMs: number })
  | (TvTable & { phase: "dealer" })
  | (TvTable & { phase: "result" })
  | (TvBase & { phase: "final"; endsAt: number; durationMs: number; players: BjPlayerInfo[]; awards: BjAward[] });

interface ViewBase {
  round: number;
  total: number;
  chips: number;
  rank: number;
  playerCount: number;
}

export type BjPlayerView =
  | (ViewBase & { phase: "intro" })
  | (ViewBase & {
      phase: "bet";
      endsAt: number;
      durationMs: number;
      /** Eigener Einsatz; null = noch nicht entschieden, 0 = setzt aus. */
      bet: number | null;
      lastBet: number;
      /** Das Haus hat gerade Chips geschenkt. */
      refill: boolean;
    })
  /** Karten fliegen bzw. Dealer spielt: Das passiert am großen Bildschirm. */
  | (ViewBase & { phase: "deal" | "dealer"; playing: boolean })
  | (ViewBase & {
      phase: "play";
      endsAt: number;
      durationMs: number;
      hands: BjHand[];
      active: number;
      dealerCard: Card;
      /** Erlaubte Aktionen für die aktive Hand (leer: nichts zu tun). */
      actions: BjAction[];
    })
  | (ViewBase & { phase: "result"; hands: BjHand[]; dealer: Card[]; delta: number })
  | (ViewBase & { phase: "final"; awards: BjAwardKind[] });

export interface BjResultData {
  awards: BjAward[];
  players: Array<{ id: PlayerId; name: string; chips: number; rank: number; left: boolean }>;
}
