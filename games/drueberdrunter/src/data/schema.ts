// Schema und Grenzen des Themen-Katalogs. Die Themen liegen kompakt als Tupel in ./sets/<kategorie>.ts.
//
//   RawSet  = [id, icon, title, question, unit, up, down, stand, items]
//   RawItem = [label, value, note?]
//
// - id:       „<präfix>-<3 Ziffern>“, Präfix passend zur Kategorie (constants.ts).
// - question: kurze Frage an alle („Welcher Berg ist höher?“).
// - unit:     Einheit für die Anzeige, "" für reine Anzahlen, Spezialwert "Jahr" = Jahreszahl (ohne Tausenderpunkt).
// - up/down:  was „Drüber“ bzw. „Drunter“ hier heißt („höher“ / „niedriger“). Drüber = immer der GRÖSSERE Wert.
// - stand:    Zusatz für alle Einträge („Stand 1. Jänner 2026“, „ca.“) oder null.
// - items:    mindestens 14 Einträge, Werte ≥ 0 mit höchstens 2 Nachkommastellen. Die Anmerkung ist schon VOR der
//             Auflösung sichtbar und darf den Wert nicht verraten. Reihenfolge egal.
// Fast gleiche Werte in einem Thema sind erlaubt: Die Kette (server/chain.ts) stellt sie nie direkt gegeneinander.
import { z } from "zod";
import { CATEGORY_IDS, CATEGORY_PREFIX, YEAR_UNIT, type CategoryId } from "../constants.js";

export type RawItem = readonly [label: string, value: number, note?: string];
export type RawSet = readonly [
  id: string,
  icon: string,
  title: string,
  question: string,
  unit: string,
  up: string,
  down: string,
  stand: string | null,
  items: readonly RawItem[],
];

export const LIMITS = { titleMax: 36, questionMax: 60, unitMax: 8, wordMax: 14, standMax: 40, labelMax: 32, noteMax: 24, itemsMin: 14 } as const;

/** Höchstens 2 Nachkommastellen (robust gegen Gleitkomma-Rauschen). */
const hasMaxTwoDecimals = (n: number): boolean => Math.abs(Math.round(n * 100) - n * 100) < 1e-6;

export const norm = (s: string): string =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

const text = (max: number) => z.string().trim().min(1).max(max);

const ItemSchema = z.object({
  label: text(LIMITS.labelMax),
  value: z.number().min(0).refine(hasMaxTwoDecimals, { message: "Höchstens 2 Nachkommastellen" }),
  note: text(LIMITS.noteMax).nullable(),
});

export const TopicSchema = z
  .object({
    id: z.string().regex(/^[a-z]{3}-\d{3}$/),
    category: z.enum(CATEGORY_IDS),
    icon: text(8),
    title: text(LIMITS.titleMax),
    question: text(LIMITS.questionMax).regex(/\?$/),
    unit: z.string().max(LIMITS.unitMax),
    up: text(LIMITS.wordMax),
    down: text(LIMITS.wordMax),
    stand: text(LIMITS.standMax).nullable(),
    items: z.array(ItemSchema).min(LIMITS.itemsMin),
  })
  .refine((s) => s.id.startsWith(`${CATEGORY_PREFIX[s.category]}-`), { message: "ID-Präfix passt nicht zur Kategorie" })
  .refine((s) => new Set(s.items.map((i) => norm(i.label))).size === s.items.length, { message: "Einträge nicht eindeutig" })
  .refine((s) => s.unit !== YEAR_UNIT || s.items.every((i) => Number.isInteger(i.value) && i.value >= 1 && i.value <= 2100), {
    message: "Jahreszahlen müssen ganzzahlig zwischen 1 und 2100 liegen",
  });

export type Topic = z.infer<typeof TopicSchema>;
export type TopicItem = Topic["items"][number];

export function toTopics(category: CategoryId, raw: readonly RawSet[]): Topic[] {
  return raw.map(([id, icon, title, question, unit, up, down, stand, items]) =>
    TopicSchema.parse({
      id,
      category,
      icon,
      title,
      question,
      unit,
      up,
      down,
      stand,
      items: items.map(([label, value, note]) => ({ label, value, note: note ?? null })),
    }),
  );
}
