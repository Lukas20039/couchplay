// Format und Prüfung der Begriffslisten. Eine Zeile je Begriff in ./terms/<thema>.ts:
//
//   <Schwierigkeit 1–3>[z][p] <Begriff>[: verboten, verboten, verboten]
//
// z = lässt sich zeichnen, p = lässt sich stumm vorspielen, mit drei verbotenen Wörtern = lässt sich erklären.
// Die ID ist Präfix + Zeilennummer: Neue Begriffe nur ANHÄNGEN, sonst verrutscht das Gedächtnis der Handys.
import { z } from "zod";
import { KINDS, TOPIC_PREFIX, type Kind, type Level, type TopicId } from "../constants.js";

export const LIMITS = { wordMin: 2, wordMax: 44, forbiddenMax: 20 } as const;

export const TermSchema = z.object({
  id: z.string().regex(/^[a-z]{3}-\d{3}$/),
  level: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  word: z.string().trim().min(LIMITS.wordMin).max(LIMITS.wordMax),
  kinds: z.array(z.enum(KINDS)).min(1),
  forbidden: z
    .array(z.string().trim().min(2).max(LIMITS.forbiddenMax))
    .refine((f) => f.length === 0 || f.length === 3, "Genau drei verbotene Wörter"),
});

export interface TermDef {
  id: string;
  level: Level;
  word: string;
  kinds: Kind[];
  forbidden: string[];
}

const LINE = /^([123])(z?)(p?) ([^:]+?)(?:: (.+))?$/;

export function parseTerms(topic: TopicId, raw: string): TermDef[] {
  return raw
    .trim()
    .split("\n")
    .map((line, i) => {
      const m = LINE.exec(line.trim());
      if (!m) throw new Error(`Begriffsliste ${topic}, Zeile ${i + 1}: „${line}“ ist ungültig`);
      const forbidden = m[5] ? m[5].split(",").map((w) => w.trim()) : [];
      const kinds: Kind[] = [];
      if (forbidden.length > 0) kinds.push("explain");
      if (m[2]) kinds.push("draw");
      if (m[3]) kinds.push("mime");
      return TermSchema.parse({
        id: `${TOPIC_PREFIX[topic]}-${String(i + 1).padStart(3, "0")}`,
        level: Number(m[1]),
        word: m[4],
        kinds,
        forbidden,
      });
    });
}

/** Vergleichsform für Doppelten- und Sperrlistenprüfungen: klein, ohne Umlaute, Satz- und Leerzeichen. */
export const norm = (s: string): string =>
  s
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "");
