// Deutsche Zahlenformatierung und Zählverlauf der Auflösung. Rein funktional, ohne Texte.
import { isYearUnit } from "./constants.js";

/** Nicht umbrechendes Leerzeichen zwischen Zahl und Einheit. */
const NBSP = "\u00a0";

const group = (digits: string): string => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

/** Nachkommastellen eines Werts (höchstens 2). */
export function decimalsOf(n: number): number {
  const cents = Math.round(Math.abs(n) * 100);
  return cents % 100 === 0 ? 0 : cents % 10 === 0 ? 1 : 2;
}

/** Zahl deutsch formatieren: Tausenderpunkt, Dezimalkomma, feste Stellenzahl (Standard: so viele wie nötig, höchstens 2). */
export function formatNumber(n: number, year = false, decimals = decimalsOf(n)): string {
  const [int = "0", dec] = Math.abs(n).toFixed(decimals).split(".");
  return `${n < 0 ? "-" : ""}${year ? int : group(int)}${dec ? `,${dec}` : ""}`;
}

/** Wert mit Einheit („3.798 m“, „1955“, „79“). */
export function formatValue(n: number, unit: string, decimals = decimalsOf(n)): string {
  if (isYearUnit(unit)) return formatNumber(n, true, 0);
  const num = formatNumber(n, false, decimals);
  return unit ? `${num}${NBSP}${unit}` : num;
}

/** Anteil der Zählzeit, in dem der Lift noch zittert, bevor er losfährt. */
export const RIDE_FROM = 0.68;

const easeOut = (t: number): number => 1 - (1 - t) ** 3;
const easeInOut = (t: number): number => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * Hochzählender Wert zum Zeitpunkt t (0…1): erst bis knapp unter den kleineren der beiden Werte – das sieht bei
 * „drüber“ und „drunter“ gleich aus –, im letzten Drittel dann bis zum richtigen Wert.
 */
export function countValue(t: number, known: number, target: number, unit: string): number {
  if (t >= 1) return target;
  const low = Math.min(known, target);
  const start = isYearUnit(unit) ? Math.max(0, low - Math.max(25, Math.abs(known - target))) : 0;
  const hover = start + (low - start) * 0.92;
  if (t <= RIDE_FROM) return start + (hover - start) * easeOut(Math.max(0, t) / RIDE_FROM);
  return hover + (target - hover) * easeInOut((t - RIDE_FROM) / (1 - RIDE_FROM));
}

/** Liftposition zum Zeitpunkt t: 0 = Mitte (bekannter Wert), 1 = ganz oben, −1 = ganz unten. */
export function liftPosition(t: number, known: number, target: number): number {
  if (t <= RIDE_FROM) return 0;
  const p = t >= 1 ? 1 : easeInOut((t - RIDE_FROM) / (1 - RIDE_FROM));
  return target >= known ? p : -p;
}
