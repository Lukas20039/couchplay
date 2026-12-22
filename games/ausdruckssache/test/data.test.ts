// Datenprüfung: Menge, Verteilung, Eindeutigkeit und österreichischer Sprachgebrauch.
import { describe, expect, it } from "vitest";
import { KINDS, LEVELS } from "../src/constants.js";
import { ALL_TERMS } from "../src/data/index.js";
import { norm, parseTerms } from "../src/data/schema.js";
import * as texts from "../src/i18n/de.js";
import manifest from "../manifest.json" with { type: "json" };

/** Nur in Deutschland üblich: als ganzes Wort verboten (Stamm + Beugung). */
const BANNED_WORDS = [
  "Januar", "Abitur", "Kiez", "Kladde", "Stulle", "Quark", "Sahne", "Tüten?", "Aprikosen?", "Brötchen", "Pfannkuchen", "Eierkuchen",
  "Stuhl", "Stühle", "Schaukelstuhl", "Schrank", "Schränke", "Kissen", "Treppen?", "Eimer", "Kasse", "Metzger", "Metzgerin", "Schlachter", "Fleischer",
  "Klempner", "Schreiner", "Kartoffeln?", "Pflaumen?", "Hefe", "Kloß", "Klöße", "Klops", "Möhren?", "Pilze sammeln", "Trecker", "Mofa", "Rentner", "Rentnerin",
  "Kneipe", "Berliner", "Harke", "Feudel", "Sonnabend", "Kita", "Tacker", "Bommel", "Bürste und Kehrblech", "Laken", "Bettlaken", "Mütze", "Abi", "Azubi", "Tram",
  "Schippe", "Klamotten", "gucken", "lecker", "pusten", "Pute", "Hähnchen", "Puschen", "Schnürsenkel", "Moin", "Tschüss", "Pinte", "Pott", "Knete", "Kirmes", "Karneval", "Kippe",
];
/** Als Wortbestandteil verboten (auch in Zusammensetzungen). */
const BANNED_PARTS = [
  "süßholz", "schornstein", "aprikose", "blumenkohl", "rosenkohl", "hackfleisch", "feldsalat", "johannisbeer", "pfifferling", "meerrettich", "puderzucker",
  "apfelsine", "frikadelle", "bulette", "fahrstuhl", "mülleimer", "mohrrübe", "weihnachtsmann", "handfeger", "eisbein", "pausenbrot", "klassenarbeit", "grundschule",
  "bürgersteig", "kehrwoche", "schützenfest", "rosenmontag", "einkaufstüte", "plastiktüte", "schlagsahne", "kartoffel", "sägespäne", "kleiderschrank", "stiefmütterchen",
  "pfannkuchen", "brötchen", "abiturient", "hausschlachter", "führerscheinstelle", "reisebus-tüte", "butterbrot", "oktoberfest", "currywurst", "autobahnkreuz",
];
const BRANDS = [["acti", "vity"].join(""), "tabu", "lego", "tixo", "tesa", "frisbee", "tupper", "tupperware", "nutella", "barbie", "playmobil", "tarzan", "batman", "superman", "pokemon", "memory", "rubik", "red bull", "manner", "almdudler", "whatsapp", "google", "ikea", "monopoly"];

const wordHit = (text: string): string | null => {
  for (const w of [...BANNED_WORDS, ...BRANDS]) if (new RegExp(`(^|[^\\p{L}])${w}($|[^\\p{L}])`, "iu").test(text)) return w;
  for (const p of BANNED_PARTS) if (text.toLowerCase().includes(p)) return p;
  return null;
};

/** Alle sichtbaren Texte aus i18n (Funktionen mit Platzhaltern aufgerufen). */
function strings(v: unknown): string[] {
  if (typeof v === "string") return [v];
  if (typeof v === "function") return strings((v as (...a: unknown[]) => unknown)(2, 3, 4));
  if (v && typeof v === "object") return Object.values(v).flatMap(strings);
  return [];
}

describe("Begriffe", () => {
  it("mindestens 900 Begriffe, davon mindestens 450 mit drei verbotenen Wörtern", () => {
    expect(ALL_TERMS.length).toBeGreaterThanOrEqual(900);
    expect(ALL_TERMS.filter((t) => t.forbidden.length === 3).length).toBeGreaterThanOrEqual(450);
  });

  it("jede Art hat in jeder Schwierigkeit genug Begriffe für mehrere Abende", () => {
    for (const kind of KINDS)
      for (const level of LEVELS) {
        const n = ALL_TERMS.filter((t) => t.level === level && t.kinds.includes(kind)).length;
        expect(n, `${kind}/${level}`).toBeGreaterThanOrEqual(120);
      }
  });

  it("Begriffe und IDs sind eindeutig, Erklären gibt es genau mit verbotenen Wörtern", () => {
    const words = ALL_TERMS.map((t) => norm(t.word));
    expect(words.filter((w, i) => words.indexOf(w) !== i)).toEqual([]);
    expect(new Set(ALL_TERMS.map((t) => t.id)).size).toBe(ALL_TERMS.length);
    for (const t of ALL_TERMS) expect(t.kinds.includes("explain")).toBe(t.forbidden.length === 3);
  });

  it("verbotene Wörter sind verschieden und verraten nicht den Begriff selbst", () => {
    const bad = ALL_TERMS.filter((t) => {
      const f = t.forbidden.map(norm);
      const w = norm(t.word);
      return new Set(f).size !== f.length || f.some((x) => x === w || (x.length >= 4 && w.includes(x)) || (w.length >= 4 && x.includes(w)));
    }).map((t) => `${t.word}: ${t.forbidden.join(", ")}`);
    expect(bad).toEqual([]);
  });

  it("ungültige Zeilen fallen beim Laden auf", () => {
    expect(() => parseTerms("alltag", "4 Ding: a, b, c")).toThrow();
    expect(() => parseTerms("alltag", "1 Ding: aa, bb")).toThrow();
    expect(() => parseTerms("alltag", "1 Ding")).toThrow();
  });
});

describe("Sprache", () => {
  it("die Sperrliste greift", () => {
    for (const w of ["Quark", "Süßholzraspler", "Quark essen", "Schornsteinfeger", "Tüte", "Plastiktüten"]) expect(wordHit(w), w).not.toBeNull();
    for (const w of ["Topfen", "Liegestuhlverleih", "Selbstbedienungskassa"]) expect(wordHit(w), w).toBeNull();
  });

  it("keine nur in Deutschland üblichen Wörter und keine Marken – in Begriffen, verbotenen Wörtern und Oberfläche", () => {
    const all = [...ALL_TERMS.flatMap((t) => [t.word, ...t.forbidden]), ...strings(texts), ...strings(manifest)];
    expect(all.filter((s) => wordHit(s) !== null)).toEqual([]);
  });

  it("österreichischer Alltag ist vertreten", () => {
    const words = new Set(ALL_TERMS.map((t) => t.word));
    for (const w of ["Heuriger", "Almabtrieb", "Kaffeehaus", "Skikurs", "Nikolo", "Riesenrad", "Topfen", "Semmel", "Palatschinken", "Schlagobers", "Marille", "Jänner", "Rauchfangkehrer", "Matura", "Trafik", "Sessel"])
      expect(words.has(w), w).toBe(true);
  });
});
