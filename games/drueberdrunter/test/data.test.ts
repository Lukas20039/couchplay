// Themen-Katalog: Umfang, Eindeutigkeit, Sprache – und jede Themen-/Längen-Kombination ergibt gültige Ketten.
import { createRng } from "@couchplay/game-sdk";
import { describe, expect, it } from "vitest";
import manifest from "../manifest.json" with { type: "json" };
import { CATEGORY_IDS, STEPS_MAX, STEPS_MIN } from "../src/constants.js";
import { ALL_TOPICS, TOPICS_BY_CATEGORY } from "../src/data/index.js";
import { norm } from "../src/data/schema.js";
import { formatValue } from "../src/format.js";
import { CATEGORY_LABELS } from "../src/i18n/de.js";
import { buildChain, comparable } from "../src/server/chain.js";

describe("Katalog", () => {
  it("mindestens 40 Themen in 8 Gruppen, IDs und Titel eindeutig", () => {
    expect(ALL_TOPICS.length).toBeGreaterThanOrEqual(40);
    for (const c of CATEGORY_IDS) expect(TOPICS_BY_CATEGORY[c].length, c).toBeGreaterThanOrEqual(5);
    expect(new Set(ALL_TOPICS.map((x) => x.id)).size).toBe(ALL_TOPICS.length);
    expect(new Set(ALL_TOPICS.map((x) => norm(x.title))).size).toBe(ALL_TOPICS.length);
  });

  it("Manifest-Optionen entsprechen den Kategorien und ihren Beschriftungen", () => {
    const field = manifest.settings.find((s) => s.key === "categories")!;
    expect(field.options).toEqual(CATEGORY_IDS.map((value) => ({ value, label: CATEGORY_LABELS[value] })));
  });

  it("keine Begriffe, die nur in Deutschland üblich sind", () => {
    const words = /quark|brötchen|sahne|kartoffel|tomate|aprikose|januar|tüte|hackfleisch|pfannkuchen|blumenkohl|abitur/i;
    expect(ALL_TOPICS.filter((x) => words.test(JSON.stringify(x))).map((x) => x.id)).toEqual([]);
  });

  it("derselbe Eintrag hat bei gleicher Frage und Einheit überall denselben Wert", () => {
    const seen = new Map<string, number>();
    for (const x of ALL_TOPICS) {
      for (const i of x.items) {
        const key = `${x.question}|${x.unit}|${norm(i.label)}`;
        if (seen.has(key)) expect(i.value, key).toBe(seen.get(key));
        seen.set(key, i.value);
      }
    }
  });

  it("Anmerkungen verraten den Wert nicht", () => {
    for (const x of ALL_TOPICS) {
      for (const i of x.items) expect((i.note ?? "").split(/\s+/), `${x.id} ${i.label}`).not.toContain(formatValue(i.value, ""));
    }
  });
});

describe("Kette", () => {
  it.each(ALL_TOPICS.map((x) => [x.id, x] as const))("%s: verschiedene Einträge, nie fast gleiche Nachbarn, jede Länge", (_id, topic) => {
    for (const steps of [STEPS_MIN, 8, STEPS_MAX]) {
      for (let seed = 1; seed <= 12; seed++) {
        const chain = buildChain(topic.items, steps, topic.unit, createRng(seed));
        expect(chain).toHaveLength(steps + 1);
        expect(new Set(chain!.map((i) => i.label)).size).toBe(steps + 1);
        for (let i = 1; i <= steps; i++) expect(comparable(chain![i - 1]!.value, chain![i]!.value, topic.unit)).toBe(true);
      }
    }
  });

  it("Abstände werden im Lauf der Kette kleiner, beide Richtungen kommen vor", () => {
    let early = 0;
    let late = 0;
    let ups = 0;
    let n = 0;
    for (const topic of ALL_TOPICS) {
      const ranks = new Map([...topic.items].sort((a, b) => a.value - b.value).map((x, i) => [x.label, i / (topic.items.length - 1)]));
      for (let seed = 1; seed <= 5; seed++) {
        const r = buildChain(topic.items, 8, topic.unit, createRng(seed))!.map((x) => ranks.get(x.label)!);
        const d = r.slice(1).map((x, i) => x - r[i]!);
        early += Math.abs(d[0]!) + Math.abs(d[1]!);
        late += Math.abs(d[6]!) + Math.abs(d[7]!);
        ups += d.filter((x) => x > 0).length / 8;
        n++;
      }
    }
    expect(early / late).toBeGreaterThan(1.8);
    expect(ups / n).toBeGreaterThan(0.4);
    expect(ups / n).toBeLessThan(0.6);
  });

  it("zu wenige unterscheidbare Einträge → null", () => {
    const items = [100, 101, 102, 103, 104, 200].map((value, i) => ({ label: `x${i}`, value, note: null }));
    expect(buildChain(items, 5, "m", createRng(1))).toBeNull();
  });
});
