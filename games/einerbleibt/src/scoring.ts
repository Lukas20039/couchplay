// Reine Regeln: Rundenwertung, Zugzeit, Auszeichnungen (ohne Abhängigkeiten, gut testbar).
import type { PlayerId } from "@couchplay/protocol";
import { POINTS } from "./constants.js";
import { TIMING, type EbAward, type EbAwardKind } from "./shared.js";

export interface RoundScore {
  points: number;
  place: number;
  survived: boolean;
}

/**
 * Wertung einer Runde. `outOrder` = Reihenfolge des Ausscheidens, `alive` = wer am Ende noch sitzt.
 * Punkte: 10 je vorher ausgeschiedener Person, +20 fürs Sitzenbleiben, +10 je Konter.
 */
export function scoreRound(outOrder: readonly PlayerId[], alive: readonly PlayerId[], counters: ReadonlyMap<PlayerId, number>): Map<PlayerId, RoundScore> {
  const count = outOrder.length + alive.length;
  const extra = (id: PlayerId): number => (counters.get(id) ?? 0) * POINTS.counter;
  const out = new Map<PlayerId, RoundScore>();
  for (const id of alive) out.set(id, { points: outOrder.length * POINTS.outlasted + POINTS.survivor + extra(id), place: 1, survived: true });
  outOrder.forEach((id, i) => out.set(id, { points: i * POINTS.outlasted + extra(id), place: count - i, survived: false }));
  return out;
}

/** Zugzeit im `lap`-ten Umlauf (0-basiert). */
export function turnDurationMs(baseMs: number, lap: number): number {
  const floor = Math.min(baseMs, Math.max(TIMING.minTurnMs, Math.round((baseMs * 0.6) / 1000) * 1000));
  return Math.max(floor, baseMs - lap * TIMING.lapStepMs);
}

export interface AwardStats {
  id: PlayerId;
  answers: number;
  counters: number;
  nerves: number;
}

/** Auszeichnungen im Finale (Gleichstand: alle; ohne Treffer keine). */
export function computeAwards(stats: readonly AwardStats[]): EbAward[] {
  const make = (kind: EbAwardKind, value: (s: AwardStats) => number): EbAward[] => {
    const count = Math.max(0, ...stats.map(value));
    return count === 0 ? [] : [{ kind, count, playerIds: stats.filter((s) => value(s) === count).map((s) => s.id) }];
  };
  return [...make("lexikon", (s) => s.answers), ...make("konter", (s) => s.counters), ...make("nerven", (s) => s.nerves)];
}
