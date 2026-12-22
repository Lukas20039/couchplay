// Baut die Kette einer Runde: steps + 1 verschiedene Einträge, von denen je zwei benachbarte verglichen werden.
// Regeln: (1) Benachbarte Werte sind nie (fast) gleich. (2) Der Abstand steuert die Schwierigkeit – gemessen als
// Rangabstand im Thema: am Anfang liegen die Werte weit auseinander, gegen Ende rücken sie zusammen.
// (3) „drüber“ und „drunter“ kommen halbwegs ausgewogen vor.
import type { Rng } from "@couchplay/game-sdk";
import { isYearUnit } from "../constants.js";
import type { TopicItem } from "../data/index.js";

/** Mindestabstand relativ zum größeren Wert (keine Jahreszahlen). */
export const MIN_GAP = 0.04;
/** Mindestabstand bei Jahreszahlen in Jahren. */
export const MIN_GAP_YEARS = 3;
/** Angestrebter Rangabstand (Anteil am Thema) beim ersten und beim letzten Vergleich. */
export const DISTANCE_START = 0.55;
export const DISTANCE_END = 0.12;

const ATTEMPTS = 60;

export const comparable = (a: number, b: number, unit: string): boolean =>
  isYearUnit(unit) ? Math.abs(a - b) >= MIN_GAP_YEARS : Math.abs(a - b) >= Math.max(a, b) * MIN_GAP && a !== b;

/** Angestrebter Rangabstand beim Vergleich i (0-basiert) von `steps`. */
export const targetDistance = (i: number, steps: number): number =>
  DISTANCE_START + (DISTANCE_END - DISTANCE_START) * (steps <= 1 ? 0 : i / (steps - 1));

/** Zieht eine Kette; `null` nur, wenn das Thema zu wenige unterscheidbare Einträge hat (durch Tests ausgeschlossen). */
export function buildChain(items: readonly TopicItem[], steps: number, unit: string, rng: Rng): TopicItem[] | null {
  const sorted = [...items].sort((a, b) => a.value - b.value);
  const span = Math.max(1, sorted.length - 1);
  let best: { chain: number[]; cost: number } | null = null;

  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const chain = [rng.int(0, sorted.length - 1)];
    const free = new Set(sorted.keys());
    free.delete(chain[0]!);
    let cost = 0;
    while (chain.length <= steps) {
      const last = chain[chain.length - 1]!;
      const target = targetDistance(chain.length - 1, steps);
      const options = [...free]
        .filter((i) => comparable(sorted[last]!.value, sorted[i]!.value, unit))
        .map((i) => {
          const off = Math.abs(Math.abs(i - last) / span - target);
          return { i, off, key: off + rng.next() * 0.15 };
        })
        .sort((a, b) => a.key - b.key);
      const next = options[0];
      if (!next) break;
      cost += next.off;
      free.delete(next.i);
      chain.push(next.i);
    }
    if (chain.length !== steps + 1) continue;
    const ups = chain.filter((v, i) => i > 0 && v > chain[i - 1]!).length / steps;
    if (ups < 0.3 || ups > 0.7) cost += 1;
    if (!best || cost < best.cost) best = { chain, cost };
  }
  return best ? best.chain.map((i) => sorted[i]!) : null;
}
