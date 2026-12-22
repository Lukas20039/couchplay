// Themen-Katalog: nur von der Serverlogik importiert. Beim Laden mit zod validiert.
import type { CategoryId } from "../constants.js";
import { toTopics, type Topic } from "./schema.js";
import { BAUWERKE } from "./sets/bauwerke.js";
import { ERDE } from "./sets/erde.js";
import { GESCHICHTE } from "./sets/geschichte.js";
import { KULTUR } from "./sets/kultur.js";
import { LAENDER } from "./sets/laender.js";
import { OESTERREICH } from "./sets/oesterreich.js";
import { TIERE } from "./sets/tiere.js";
import { WISSENSCHAFT } from "./sets/wissenschaft.js";

export const TOPICS_BY_CATEGORY: Readonly<Record<CategoryId, readonly Topic[]>> = {
  oesterreich: toTopics("oesterreich", OESTERREICH),
  erde: toTopics("erde", ERDE),
  bauwerke: toTopics("bauwerke", BAUWERKE),
  tiere: toTopics("tiere", TIERE),
  laender: toTopics("laender", LAENDER),
  geschichte: toTopics("geschichte", GESCHICHTE),
  kultur: toTopics("kultur", KULTUR),
  wissenschaft: toTopics("wissenschaft", WISSENSCHAFT),
};

export const ALL_TOPICS: readonly Topic[] = Object.values(TOPICS_BY_CATEGORY).flat();
export type { Topic, TopicItem } from "./schema.js";
