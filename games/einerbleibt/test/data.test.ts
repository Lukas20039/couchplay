// Kategorien: Aufbau, Vollständigkeit abgeschlossener Listen, eindeutige Schreibweisen.
import { describe, expect, it } from "vitest";
import manifest from "../manifest.json" with { type: "json" };
import { GROUP_IDS, GROUP_PREFIX, LEVEL_SETTINGS } from "../src/constants.js";
import { ALL_CATEGORIES, CATEGORIES_BY_GROUP } from "../src/data/index.js";
import { answerKey, plainKey } from "../src/normalize.js";
import { checkAnswer } from "../src/server/check.js";
import { categoryPool } from "../src/server/index.js";

/** Abgeschlossene Listen: Soll-Anzahl ohne Zusatzeinträge. */
const EXACT: Record<string, number> = {
  "oes-001": 9, "oes-002": 9, "oes-003": 23, "oes-004": 18, "oes-005": 9, "oes-006": 8, "oes-010": 15, "oes-011": 205, "oes-012": 13, "oes-013": 23,
  "wel-001": 43, "wel-002": 43, "wel-003": 27, "wel-004": 21, "wel-005": 54, "wel-006": 47, "wel-007": 35, "wel-008": 193, "wel-010": 16,
  "wel-011": 26, "wel-012": 50, "wel-013": 21, "wel-014": 9,
  "nat-008": 8, "nat-009": 88, "wis-001": 118, "wis-002": 24, "wis-003": 26, "wis-004": 29,
  "spo-002": 8, "spo-003": 10, "spo-004": 10, "spo-005": 23, "spo-006": 22, "spo-007": 36,
  "kul-007": 38, "kul-008": 123,
  "ges-001": 45, "ges-003": 10, "ges-004": 14, "ges-005": 17, "ges-006": 15, "ges-007": 17, "ges-008": 9,
  "all-001": 12, "all-002": 12, "all-003": 12, "all-010": 24, "all-012": 10,
};

describe("Kategorien", () => {
  it("mindestens 60, IDs eindeutig und passend zur Gruppe", () => {
    expect(ALL_CATEGORIES.length).toBeGreaterThanOrEqual(60);
    expect(new Set(ALL_CATEGORIES.map((c) => c.id)).size).toBe(ALL_CATEGORIES.length);
    expect(new Set(ALL_CATEGORIES.map((c) => c.title)).size).toBe(ALL_CATEGORIES.length);
    for (const c of ALL_CATEGORIES) expect(c.id).toMatch(new RegExp(`^${GROUP_PREFIX[c.group]}-\\d{3}$`));
  });

  it("Themen im Manifest = Gruppen; jede Gruppe hat leichte und knifflige Kategorien", () => {
    const setting = manifest.settings.find((s) => s.key === "groups")!;
    expect(setting.options!.map((o) => o.value)).toEqual([...GROUP_IDS]);
    for (const g of GROUP_IDS) {
      expect(CATEGORIES_BY_GROUP[g].length).toBeGreaterThanOrEqual(6);
      for (const level of LEVEL_SETTINGS) expect(categoryPool([g], level).get(g)?.length ?? 0, `${g}/${level}`).toBeGreaterThan(0);
    }
  });

  it("jede Liste hat mindestens 8 Einträge; abgeschlossene Listen sind vollständig", () => {
    const sizes = Object.fromEntries(ALL_CATEGORIES.map((c) => [c.id, c.size]));
    for (const c of ALL_CATEGORIES) expect(c.size, c.id).toBeGreaterThanOrEqual(8);
    expect(Object.fromEntries(Object.keys(EXACT).map((id) => [id, sizes[id]]))).toEqual(EXACT);
  });

  it("keine Schreibweise gehört zu zwei Einträgen derselben Kategorie", () => {
    const clashes: string[] = [];
    for (const c of ALL_CATEGORIES) {
      const seen = new Map<string, string>();
      for (const item of c.items) {
        for (const form of item.forms) {
          const key = answerKey(form);
          if (key === "") clashes.push(`${c.id}: leer (${form})`);
          const other = seen.get(key);
          if (other !== undefined && other !== item.name) clashes.push(`${c.id}: ${form} → ${other} / ${item.name}`);
          else if (other !== undefined && form === item.name) clashes.push(`${c.id}: doppelt ${form}`);
          seen.set(key, item.name);
        }
      }
    }
    expect(clashes).toEqual([]);
  });

  it("jede Schreibweise trifft genau ihren Eintrag – auch klein, groß und ohne Umlaut-Tastatur", () => {
    const wrong: string[] = [];
    for (const c of ALL_CATEGORIES) {
      c.items.forEach((item, i) => {
        for (const form of item.forms) {
          for (const text of [form, form.toLowerCase(), form.toUpperCase(), answerKey(form)]) {
            const r = checkAnswer(c, text);
            if (r.kind !== "hit" || r.item !== i) wrong.push(`${c.id}: ${text} → ${JSON.stringify(r)}`);
          }
          const r = checkAnswer(c, plainKey(form));
          if (r.kind === "unknown") wrong.push(`${c.id}: ${plainKey(form)} unbekannt`);
        }
      });
    }
    expect(wrong).toEqual([]);
  }, 60_000);
});
