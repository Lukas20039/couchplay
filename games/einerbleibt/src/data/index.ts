// Alle Kategorien (nur Server, Tests und Vorschau).
import { GROUP_IDS, type GroupId } from "../constants.js";
import alltag from "./categories/alltag.js";
import essen from "./categories/essen.js";
import geschichte from "./categories/geschichte.js";
import kultur from "./categories/kultur.js";
import natur from "./categories/natur.js";
import oesterreich from "./categories/oesterreich.js";
import sport from "./categories/sport.js";
import welt from "./categories/welt.js";
import wissen from "./categories/wissen.js";
import { toCategory, type Category, type RawCategory } from "./schema.js";

export type { Category, Item, Level } from "./schema.js";

const RAW: Record<GroupId, RawCategory[]> = { oesterreich, welt, natur, wissen, essen, sport, kultur, geschichte, alltag };

export const CATEGORIES_BY_GROUP = Object.fromEntries(GROUP_IDS.map((g) => [g, RAW[g].map((r) => toCategory(g, r))])) as Record<GroupId, Category[]>;
export const ALL_CATEGORIES: Category[] = GROUP_IDS.flatMap((g) => CATEGORIES_BY_GROUP[g]);
