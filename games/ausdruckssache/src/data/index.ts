// Begriffskatalog: nur von der Serverlogik importiert. Beim Laden mit zod validiert.
import type { TopicId } from "../constants.js";
import { parseTerms, type TermDef } from "./schema.js";
import { ALLTAG } from "./terms/alltag.js";
import { BERUFE } from "./terms/berufe.js";
import { ESSEN } from "./terms/essen.js";
import { FREIZEIT } from "./terms/freizeit.js";
import { GEDANKEN } from "./terms/gedanken.js";
import { HANDLUNGEN } from "./terms/handlungen.js";
import { MAERCHEN } from "./terms/maerchen.js";
import { NATUR } from "./terms/natur.js";
import { OESTERREICH } from "./terms/oesterreich.js";
import { ORTE } from "./terms/orte.js";
import { REDEWENDUNGEN } from "./terms/redewendungen.js";
import { ZUSAMMEN } from "./terms/zusammen.js";

export const TERMS_BY_TOPIC: Readonly<Record<TopicId, readonly TermDef[]>> = {
  alltag: parseTerms("alltag", ALLTAG),
  oesterreich: parseTerms("oesterreich", OESTERREICH),
  essen: parseTerms("essen", ESSEN),
  natur: parseTerms("natur", NATUR),
  berufe: parseTerms("berufe", BERUFE),
  orte: parseTerms("orte", ORTE),
  freizeit: parseTerms("freizeit", FREIZEIT),
  handlungen: parseTerms("handlungen", HANDLUNGEN),
  gedanken: parseTerms("gedanken", GEDANKEN),
  redewendungen: parseTerms("redewendungen", REDEWENDUNGEN),
  maerchen: parseTerms("maerchen", MAERCHEN),
  zusammen: parseTerms("zusammen", ZUSAMMEN),
};

export const ALL_TERMS: readonly TermDef[] = Object.values(TERMS_BY_TOPIC).flat();
export type { TermDef } from "./schema.js";
