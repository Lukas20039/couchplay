// Reine Funktionen: Wertung, Zahlenformat, Zählverlauf, Gedächtnis.
import { describe, expect, it } from "vitest";
import { RIDE_FROM, countValue, formatNumber, formatValue, liftPosition } from "../src/format.js";
import { scoreTip, streakBonus } from "../src/scoring.js";
import { loadSeen, packSeen, rememberSeen, unpackSeen } from "../src/seen.js";

describe("Wertung", () => {
  it("Grundpunkte und steigender, gedeckelter Serienbonus", () => {
    expect([1, 2, 3, 6, 7, 20].map(streakBonus)).toEqual([0, 20, 40, 100, 100, 100]);
    expect(scoreTip(true, false, 0, 0)).toEqual({ points: 100, streak: 1 });
    expect(scoreTip(true, false, 2, 300)).toEqual({ points: 140, streak: 3 });
  });
  it("Verdoppeln: richtig doppelt (samt Bonus), falsch Abzug, nie unter 0", () => {
    expect(scoreTip(true, true, 1, 100)).toEqual({ points: 240, streak: 2 });
    expect(scoreTip(false, true, 4, 500)).toEqual({ points: -100, streak: 0 });
    expect(scoreTip(false, true, 0, 60)).toEqual({ points: -60, streak: 0 });
    expect(Object.is(scoreTip(false, true, 0, 0).points, 0)).toBe(true);
    expect(scoreTip(false, false, 4, 500)).toEqual({ points: 0, streak: 0 });
  });
});

describe("Format", () => {
  it("deutsche Zahlen, Jahre ohne Punkt, Einheit mit geschütztem Leerzeichen", () => {
    expect(formatNumber(5900000)).toBe("5.900.000");
    expect(formatNumber(22.59)).toBe("22,59");
    expect(formatNumber(13.5)).toBe("13,5");
    expect(formatNumber(13, false, 1)).toBe("13,0");
    expect(formatValue(3798, "m")).toBe("3.798\u00a0m");
    expect(formatValue(1955, "Jahr")).toBe("1955");
    expect(formatValue(79, "")).toBe("79");
  });
});

describe("Auflösung", () => {
  it.each([
    [100, 300, "m"],
    [300, 100, "m"],
    [1955, 80, "Jahr"],
    [1989, 1995, "Jahr"],
  ])("%d → %d %s: zählt monoton hoch, endet exakt, der Lift fährt erst am Schluss", (known, target, unit) => {
    let last = -1;
    for (let i = 0; i <= 100; i++) {
      const v = countValue(i / 100, known, target, unit);
      expect(v).toBeGreaterThanOrEqual(last);
      if (i / 100 <= RIDE_FROM) {
        expect(v).toBeLessThan(Math.min(known, target));
        expect(liftPosition(i / 100, known, target)).toBe(0);
      }
      last = v;
    }
    expect(last).toBe(target);
    expect(liftPosition(1, known, target)).toBe(target > known ? 1 : -1);
  });
});

describe("Gedächtnis", () => {
  it("merkt sich Themen ohne Doppelte und übersteht defekten Speicher", () => {
    const store = new Map<string, string>();
    const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) };
    rememberSeen(storage, "oes-001");
    rememberSeen(storage, "tie-003");
    rememberSeen(storage, "oes-001");
    expect(loadSeen(storage)).toEqual(["tie-003", "oes-001"]);
    expect(unpackSeen(packSeen(loadSeen(storage)))).toEqual(["tie-003", "oes-001"]);
    expect(loadSeen({ getItem: () => "{kaputt" })).toEqual([]);
    expect(loadSeen(null)).toEqual([]);
  });
});
