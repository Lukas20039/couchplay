// Karten und Zählweise; von Server und Views genutzt.

export const SUITS = ["S", "H", "D", "C"] as const;
export type Suit = (typeof SUITS)[number];
export const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"] as const;
export type Rank = (typeof RANKS)[number];
/** z. B. „AS“ = Pik-Ass, „10H“ = Herz-Zehn. */
export type Card = `${Rank}${Suit}`;

export const rankOf = (c: Card): Rank => c.slice(0, -1) as Rank;
export const suitOf = (c: Card): Suit => c.slice(-1) as Suit;

/** Wert einer Karte; das Ass zählt hier 11. */
export function cardValue(c: Card): number {
  const r = rankOf(c);
  return r === "A" ? 11 : r === "J" || r === "Q" || r === "K" ? 10 : Number(r);
}

/** Bester Wert: Asse zählen 11, solange es passt, sonst 1. `soft`: ein Ass zählt gerade 11. */
export function handValue(cards: readonly Card[]): { total: number; soft: boolean } {
  let total = 0;
  let aces = 0;
  for (const c of cards) {
    total += cardValue(c);
    if (rankOf(c) === "A") aces++;
  }
  while (total > 21 && aces > 0) {
    total -= 10;
    aces--;
  }
  return { total, soft: aces > 0 };
}

export const isBust = (cards: readonly Card[]): boolean => handValue(cards).total > 21;
/** 21 mit den ersten beiden Karten (nach dem Teilen zählt das nicht, das prüft der Server). */
export const isNatural = (cards: readonly Card[]): boolean => cards.length === 2 && handValue(cards).total === 21;

/** Ungemischter Kartenschlitten aus `decks` Paketen. */
export function buildShoe(decks: number): Card[] {
  const out: Card[] = [];
  for (let d = 0; d < decks; d++) for (const s of SUITS) for (const r of RANKS) out.push(`${r}${s}`);
  return out;
}
