// Fragenkatalog und tolerante Antwortprüfung.
import { describe, expect, it } from "vitest";
import { ALL_QUESTIONS, QUESTIONS_BY_CATEGORY } from "../src/data/index.js";
import { cleanAnswer } from "../src/normalize.js";
import { isCorrect } from "../src/server/check.js";

const find = (part: string) => {
  const hits = ALL_QUESTIONS.filter((q) => q.text.includes(part));
  if (hits.length !== 1) throw new Error(`${part}: ${hits.length} Treffer`);
  return hits[0]!;
};

describe("Fragen", () => {
  it("30 je Kategorie, keine doppelten Fragen", () => {
    for (const list of Object.values(QUESTIONS_BY_CATEGORY)) expect(list.length).toBeGreaterThanOrEqual(30);
    expect(new Set(ALL_QUESTIONS.map((q) => q.text)).size).toBe(ALL_QUESTIONS.length);
  });
  it("jede gültige Antwort gilt, jede Verwechslung nicht, die Lösung steht nicht in der Frage", () => {
    for (const q of ALL_QUESTIONS) {
      for (const a of q.answers) expect(isCorrect(q, cleanAnswer(a)), `${q.id}: ${a}`).toBe(true);
      for (const c of q.confusions) expect(isCorrect(q, c), `${q.id}: ${c}`).toBe(false);
      if (q.answers[0]!.length > 3) expect(q.text.toLowerCase(), q.id).not.toContain(q.answers[0]!.toLowerCase());
    }
  });
});

describe("Antwortprüfung", () => {
  it.each([
    ["höchste Berg Österreichs", "der grossglockner", true],
    ["höchste Berg Österreichs", "Großglokner", true],
    ["höchste Berg Österreichs", "Großvenediger", false],
    ["Zauberflöte", "W. A. Mozart", true],
    ["Zauberflöte", "W.A. Mozart", true],
    ["Donauwalzer", "Richard Strauss", false],
    ["Hauptstadt von Kärnten", "klagenfurt", true],
    ["Wie viele Beine hat eine Spinne", "acht", true],
    ["Wie viele Beine hat eine Spinne", "8 Beine", true],
    ["Wie viele Beine hat eine Spinne", "80", false],
    ["Wie viele Beine hat eine Spinne", "6 oder 8", false],
    ["Wie viele Augen hat ein normaler Würfel", "einundzwanzig", true],
    ["Marathon", "42km", true],
    ["Fotosynthese", "CO2", true],
    ["Fotosynthese", "CO", false],
    ["Sonnenlicht", "Vitamin C", false],
    ["Sonnenlicht", "Vitamin B12", false],
    ["Fluss fließt durch Graz", "Inn", false],
    ["Fluss fließt durch Graz", "...", false],
    ["Fluss fließt durch Graz", "", false],
    ["Symbol K", "Calcium", false],
  ])("%s: „%s“ → %s", (part, text, ok) => {
    expect(isCorrect(find(part), text)).toBe(ok);
  });
});
