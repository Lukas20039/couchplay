// Gesamter Bestand an Fangfragen.
import { ALLTAG } from "./questions/alltag.js";
import { LOGIK } from "./questions/logik.js";
import { WOERTER } from "./questions/woerter.js";
import { ZAHLEN } from "./questions/zahlen.js";
import { ZEIT } from "./questions/zeit.js";
import { toQuestion, type Question } from "./schema.js";

export type { Question } from "./schema.js";

export const QUESTIONS: readonly Question[] = [...WOERTER, ...ZAHLEN, ...ZEIT, ...ALLTAG, ...LOGIK].map(toQuestion);
