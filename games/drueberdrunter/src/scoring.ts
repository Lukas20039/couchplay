// Wertung eines Tipps (rein funktional).
export const SCORING = {
  /** Richtiger Tipp. */
  base: 100,
  /** Serienbonus: je weiterem richtigen Tipp in Folge … */
  streakStep: 20,
  /** … gedeckelt. */
  streakMax: 100,
  /** Abzug bei falschem Tipp mit „Verdoppeln“ (Punktestand nie unter 0). */
  doubleLoss: 100,
} as const;

/** Bonus beim n-ten richtigen Tipp in Folge (n = 1 → 0). */
export const streakBonus = (streak: number): number => Math.min(SCORING.streakMax, Math.max(0, streak - 1) * SCORING.streakStep);

export interface TipScore {
  /** Veränderung des Punktestands (kann negativ sein). */
  points: number;
  /** Serie nach diesem Tipp. */
  streak: number;
}

/** correct = false gilt auch für „nicht getippt“ (dann ist doubled immer false). */
export function scoreTip(correct: boolean, doubled: boolean, streakBefore: number, scoreBefore: number): TipScore {
  if (!correct) {
    const loss = doubled ? Math.min(SCORING.doubleLoss, scoreBefore) : 0;
    return { points: loss === 0 ? 0 : -loss, streak: 0 };
  }
  const streak = streakBefore + 1;
  return { points: (SCORING.base + streakBonus(streak)) * (doubled ? 2 : 1), streak };
}
