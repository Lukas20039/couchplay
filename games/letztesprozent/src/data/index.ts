// Rätselkatalog: nur von der Serverlogik importiert. Wird beim Laden validiert.
import { LEICHT } from "./questions/leicht.js";
import { MITTEL } from "./questions/mittel.js";
import { SCHWER } from "./questions/schwer.js";
import { toQuestions, type Question } from "./schema.js";

export const ALL_QUESTIONS: readonly Question[] = toQuestions([...LEICHT, ...MITTEL, ...SCHWER]);

export type { Question } from "./schema.js";
