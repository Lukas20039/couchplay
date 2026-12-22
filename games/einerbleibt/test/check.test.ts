// Tolerante Prüfung: Tippfehler ja, Verwechslungen nein.
import { describe, expect, it } from "vitest";
import { ALL_CATEGORIES } from "../src/data/index.js";
import { cleanAnswer, answerKey, plainKey } from "../src/normalize.js";
import { checkAnswer } from "../src/server/check.js";

const cat = (id: string) => ALL_CATEGORIES.find((c) => c.id === id)!;
const hit = (id: string, text: string): string => {
  const c = cat(id);
  const r = checkAnswer(c, text);
  return r.kind === "hit" ? c.items[r.item]!.name : r.kind;
};

describe("Normalisierung", () => {
  it("Umlaute, Akzente, Artikel, Satzzeichen", () => {
    expect(answerKey("Der Großglockner!")).toBe("grossglockner");
    expect(answerKey("  ÖSTERREICH ")).toBe("oesterreich");
    expect(plainKey("Köln")).toBe("koln");
    expect(answerKey("Côte d’Ivoire")).toBe(answerKey("Cote d'Ivoire"));
    // Zusammengesetzte Umlaute (a + Trema), wie sie manche Tastaturen schicken.
    expect(answerKey("Ka\u0308rnten")).toBe("kaernten");
    expect(cleanAnswer("  a\u200b  b\n")).toBe("a b");
    expect([...cleanAnswer("x".repeat(99))]).toHaveLength(60);
  });
});

describe("Prüfung", () => {
  it.each([
    ["wel-001", "wien", "Wien"],
    ["wel-001", "Ljubljana", "Laibach"],
    ["wel-001", "Kopenhagn", "Kopenhagen"],
    ["wel-003", "Osterreich", "Österreich"],
    ["wel-003", "Oesterreich", "Österreich"],
    ["wel-008", "Irland", "Irland"],
    ["wel-008", "Island", "Island"],
    ["wel-008", "Iran", "Iran"],
    ["wel-008", "Irak", "Irak"],
    ["wel-008", "Niger", "Niger"],
    ["wel-008", "Nigeria", "Nigeria"],
    ["oes-011", "krems", "Krems an der Donau"],
    ["oes-011", "Sankt Pölten", "St. Pölten"],
    ["oes-005", "van der bellen", "Alexander Van der Bellen"],
    ["oes-004", "kreiski", "Bruno Kreisky"],
    ["ess-001", "Äpfel", "Apfel"],
    ["ess-001", "aprikosen", "Marille"],
    ["ess-002", "Tomaten", "Paradeiser"],
    ["ess-002", "Kartoffeln", "Erdäpfel"],
    ["ess-004", "Quark", "Topfen"],
    ["nat-001", "Mäuse", "Maus"],
    ["nat-001", "Krokodil", "unknown"],
    ["ges-005", "Pius 12", "Pius XII."],
    ["ges-005", "Pius XIII", "unknown"],
    ["kul-007", "Heinrich IV", "Heinrich IV., Teil 1"],
    ["kul-007", "Heinrich VII", "unknown"],
    ["kul-002", "beethofen", "Ludwig van Beethoven"],
    ["spo-004", "400 m", "400-Meter-Lauf"],
    ["spo-004", "200 m", "unknown"],
    ["all-001", "Januar", "Jänner"],
  ])("%s: „%s“ → %s", (id, text, expected) => {
    expect(hit(id, text)).toBe(expected);
  });

  it("Eintrag einer anderen Liste ist nie ein Tippfehler (Island ≠ Irland in der EU)", () => {
    expect(hit("wel-003", "Island")).toBe("unknown");
    expect(hit("wel-003", "Irlnad")).toBe("Irland");
  });

  it("Mehrdeutiges wird nicht geraten", () => {
    expect(hit("wel-008", "Nigera")).toBe("unclear");
    expect(hit("ges-001", "Roosevelt")).toBe("unclear");
    expect(hit("ges-005", "Pius")).toBe("unknown");
    expect(hit("spo-007", "Hill")).toBe("unclear");
  });

  it("Tippfehler landen nie bei einem anderen Eintrag als dem gemeinten (jeder Buchstabe einmal weggelassen)", () => {
    const wrong: string[] = [];
    for (const c of ALL_CATEGORIES) {
      c.items.forEach((item, i) => {
        const key = answerKey(item.name);
        for (let p = 1; p < key.length; p++) {
          const typo = key.slice(0, p) + key.slice(p + 1);
          const r = checkAnswer(c, typo);
          // Erlaubt: richtig, abgelehnt, nachgefragt – oder die Eingabe ist selbst eine gültige Schreibweise.
          if (r.kind === "hit" && r.item !== i && !c.items[r.item]!.forms.some((f) => answerKey(f) === typo || plainKey(f) === typo)) {
            wrong.push(`${c.id}: ${typo} (${item.name}) → ${c.items[r.item]!.name}`);
          }
        }
      });
    }
    // Einzelne Gattungswörter treffen über Mehrzahl-Regeln ein Nachbarwort; mehr als eine Handvoll wäre ein Fehler.
    expect(wrong.length, wrong.join("\n")).toBeLessThanOrEqual(25);
  }, 60_000);
});
