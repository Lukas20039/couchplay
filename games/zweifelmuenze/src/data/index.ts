// Fragenkatalog: nur von der Serverlogik importiert. Wird beim Laden validiert.
import type { CategoryId } from "../constants.js";
import { ESSEN } from "./questions/essen.js";
import { GESCHICHTE } from "./questions/geschichte.js";
import { KULTUR } from "./questions/kultur.js";
import { NATUR } from "./questions/natur.js";
import { OESTERREICH } from "./questions/oesterreich.js";
import { SPORT } from "./questions/sport.js";
import { WELT } from "./questions/welt.js";
import { WISSEN } from "./questions/wissen.js";
import { toQuestions, type Question } from "./schema.js";

export const QUESTIONS_BY_CATEGORY: Readonly<Record<CategoryId, readonly Question[]>> = {
  oesterreich: toQuestions("oesterreich", OESTERREICH),
  welt: toQuestions("welt", WELT),
  geschichte: toQuestions("geschichte", GESCHICHTE),
  natur: toQuestions("natur", NATUR),
  kultur: toQuestions("kultur", KULTUR),
  wissen: toQuestions("wissen", WISSEN),
  essen: toQuestions("essen", ESSEN),
  sport: toQuestions("sport", SPORT),
};

export const ALL_QUESTIONS: readonly Question[] = Object.values(QUESTIONS_BY_CATEGORY).flat();

export type { Question } from "./schema.js";
