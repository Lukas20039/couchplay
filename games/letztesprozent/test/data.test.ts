// Rätselkatalog und Prüfung getippter Antworten.
import { describe, expect, it } from "vitest";
import { LEVELS } from "../src/constants.js";
import { ALL_QUESTIONS } from "../src/data/index.js";
import { isCorrect, readNumber } from "../src/server/check.js";

const byId = (id: string) => ALL_QUESTIONS.find((q) => q.id === id)!;

describe("Rätsel", () => {
  it("mindestens 10 je Stufe, IDs und Texte samt Bild eindeutig", () => {
    for (const l of LEVELS) expect(ALL_QUESTIONS.filter((q) => q.level === l).length, `${l} %`).toBeGreaterThanOrEqual(10);
    expect(new Set(ALL_QUESTIONS.map((q) => q.id)).size).toBe(ALL_QUESTIONS.length);
    expect(new Set(ALL_QUESTIONS.map((q) => q.text + JSON.stringify(q.visual))).size).toBe(ALL_QUESTIONS.length);
  });

  it("Auswahl ohne Doppelte, getippte Lösungen werden erkannt", () => {
    for (const q of ALL_QUESTIONS) {
      if (q.wrong) expect(new Set([q.answer, ...q.wrong]).size, q.id).toBe(q.wrong.length + 1);
      else for (const a of [q.answer, ...q.also]) expect(isCorrect(q, a), `${q.id}: ${a}`).toBe(true);
    }
  });

  it("ab 10 % kann man nicht blind auf eine von zwei Antworten tippen", () => {
    for (const q of ALL_QUESTIONS) if (q.level <= 10 && q.wrong) expect(q.wrong.length, q.id).toBeGreaterThanOrEqual(3);
  });

  it("nachgerechnet: Reihen, Zählaufgaben und Zahlenrätsel", () => {
    const ans = (id: string): number => Number(byId(id).answer);
    const range = (a: number, b: number): number[] => Array.from({ length: b - a + 1 }, (_, i) => a + i);
    expect("Der Esel geht gerne weg.".toLowerCase().split("e").length - 1).toBe(ans("lp-021"));
    expect([..."DACH"].reduce((n, c) => n + c.charCodeAt(0) - 64, 0)).toBe(ans("lp-039"));
    expect(range(1, 50).filter((n) => String(n).includes("3")).length).toBe(ans("lp-093"));
    expect(range(1, 100).join("").length).toBe(ans("lp-108"));
    expect(range(1, 100).reduce((a, b) => a + b)).toBe(ans("lp-130"));
    expect(range(1, 8).reduce((n, k) => n + k * k, 0)).toBe(ans("lp-139"));
    expect(range(1, 500).find((n) => n % 3 === 2 && n % 4 === 3 && n % 5 === 4)).toBe(ans("lp-137"));
    const toggled = (n: number): number => range(1, n).filter((d) => range(1, n).filter((p) => d % p === 0).length % 2 === 1).length;
    expect(toggled(10)).toBe(ans("lp-136"));
    expect(toggled(100)).toBe(ans("lp-146"));
    expect(/0*$/.exec(String(range(1, 10).reduce((a, b) => a * b)))![0].length).toBe(ans("lp-127"));
    const self = range(10000, 99999).filter((n) => [...String(n)].every((c, i) => Number(c) === [...String(n)].filter((x) => x === String(i)).length));
    expect(self).toEqual([ans("lp-147")]);
    const cryptic = range(1, 9).flatMap((a) => range(1, 9).flatMap((b) => range(1, 9).filter((c) => new Set([a, b, c]).size === 3 && 11 * a + 11 * b === 101 * c + 10 * b).map(() => a)));
    expect(cryptic).toEqual([ans("lp-135")]);
  });
});

describe("Getippte Antworten", () => {
  it.each([
    ["12", 12],
    ["zwölf", 12],
    ["12 Leute", 12],
    ["einunddreißig", 31],
    ["5.050", 5050],
    ["5 050", 5050],
    ["1 1 1 2 2 1", 111221],
    ["3 oder 4", null],
    ["-5", null],
    ["2,5", null],
    ["1/2", null],
    ["keine Ahnung", null],
  ])("Zahl aus „%s“ → %s", (text, n) => {
    expect(readNumber(text)).toBe(n);
  });

  it.each([
    ["lp-022", "der Mann", true],
    ["lp-022", "MANN", true],
    ["lp-022", "Baum", false],
    ["lp-045", "die tuer", true],
    ["lp-045", "Tor", true],
    ["lp-024", "vier", true],
    ["lp-046", "s", true],
    ["lp-046", "Z", false],
    ["lp-141", "null", true],
    ["lp-141", "Keine", true],
    ["lp-058", "Marmelde", false],
    ["lp-070", "", false],
  ])("%s: „%s“ → %s", (id, text, ok) => {
    expect(isCorrect(byId(id), text)).toBe(ok);
  });
});
