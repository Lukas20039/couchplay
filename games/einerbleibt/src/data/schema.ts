// Aufbau einer Kategorie. Die Listen kennt nur der Server – TV und Handys importieren src/data nie.
import type { GroupId } from "../constants.js";

/** 1 = leicht, 2 = mittel, 3 = knifflig. */
export type Level = 1 | 2 | 3;

/** So stehen Kategorien in den Datendateien. */
export interface RawCategory {
  id: string;
  title: string;
  /** Kurze Präzisierung für TV und Handy (z. B. Stichdatum). */
  hint?: string;
  level: Level;
  /**
   * Einträge, getrennt durch „;“ oder Zeilenumbruch. Alternativschreibweisen mit „=“:
   * „Topfen=Quark; Erdäpfel=Kartoffel“. Angezeigt wird immer die erste Form.
   */
  items: string;
  /** Wird akzeptiert, gehört aber nicht zur vollständigen Liste (Grenzfälle, frühere Mitglieder …). */
  extra?: string;
  /** Mehrzahl/Einzahl und einfache Endungen egal (Gattungswörter: „Äpfel“ → „Apfel“). */
  noun?: boolean;
  /** Personennamen: Nachname genügt, wenn er eindeutig ist. */
  persons?: boolean;
  /** Ortsnamen: Zusatz darf fehlen, wenn eindeutig („Krems an der Donau“ → „Krems“). */
  places?: boolean;
  /** Keine Tippfehler-Toleranz (Einträge unterscheiden sich nur um einzelne Zeichen). */
  strict?: boolean;
}

export interface Item {
  /** Anzeigeform. */
  name: string;
  /** Alle Schreibweisen inklusive Anzeigeform. */
  forms: string[];
  extra: boolean;
}

export interface Category extends Omit<RawCategory, "items" | "extra"> {
  group: GroupId;
  items: Item[];
  /** Zahl der Einträge ohne „extra“ – sind alle genannt, ist die Liste komplett. */
  size: number;
}

const parseList = (text: string, extra: boolean): Item[] =>
  text
    .split(/[;\n]/)
    .map((e) => e.split("=").map((f) => f.trim()).filter((f) => f !== ""))
    .filter((forms) => forms.length > 0)
    .map((forms) => ({ name: forms[0]!, forms, extra }));

export function toCategory(group: GroupId, raw: RawCategory): Category {
  const { items, extra, ...rest } = raw;
  const required = parseList(items, false);
  return { ...rest, group, items: [...required, ...parseList(extra ?? "", true)], size: required.length };
}
