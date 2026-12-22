// Punkte und Zeiten.
import { LAST_TASK_FACTOR, MIN_MS, POINTS, TEMPO_FACTOR, type Tempo } from "../constants.js";

/** Dauer einer Aufgabe: Grundzeit × Tempo × Verlauf (die letzte Aufgabe ist am knappsten). */
export function taskDuration(baseMs: number, index: number, total: number, tempo: Tempo): number {
  const progress = total > 1 ? index / (total - 1) : 0;
  const factor = TEMPO_FACTOR[tempo] * (1 - (1 - LAST_TASK_FACTOR) * progress);
  return Math.max(MIN_MS, Math.round((baseMs * factor) / 100) * 100);
}

/**
 * Tempobonus 0–50 in Fünferschritten. Der erste Teil der Zeit (0,4 s für Netz und Bild plus 20 % zum Lesen)
 * kostet nichts, damit weder schlechtes WLAN noch genaues Lesen bestraft wird.
 */
export function speedBonus(elapsedMs: number, durationMs: number): number {
  const free = 400 + 0.2 * durationMs;
  const share = durationMs <= free ? 1 : (durationMs - elapsedMs) / (durationMs - free);
  return Math.round(Math.min(1, Math.max(0, share)) * (POINTS.speed / 5)) * 5;
}
