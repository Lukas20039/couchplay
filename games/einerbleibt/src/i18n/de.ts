// Alle Texte von „Einer bleibt übrig“ (TV- und Controller-View gemeinsam). Hochdeutsch mit österreichischem Wortschatz.
import { POINTS, type GroupId } from "../constants.js";
import type { EbAwardKind } from "../shared.js";

export const GROUP_LABELS: Record<GroupId, string> = {
  oesterreich: "Österreich",
  welt: "Länder & Städte",
  natur: "Tiere & Natur",
  wissen: "Wissen & Technik",
  essen: "Essen & Trinken",
  sport: "Sport",
  kultur: "Musik & Kultur",
  geschichte: "Geschichte",
  alltag: "Alltag & Sprache",
};

const plural = (n: number, one: string, many: string): string => (n === 1 ? one : many);
/** Lange Eingaben in Rückmeldungen kürzen (sonst wird es auf kleinen Handys zu hoch). */
const short = (text: string): string => ([...text].length > 26 ? `${[...text].slice(0, 25).join("").trimEnd()}…` : text);
/** „Anna“, „Anna & Ben“, „Anna, Ben & Cleo“. */
export const joinNames = (names: readonly string[]): string =>
  names.length <= 1 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} & ${names.at(-1)}`;

export const AWARDS: Record<EbAwardKind, { icon: string; title: string; detail: (n: number) => string }> = {
  lexikon: { icon: "📚", title: "Wandelndes Lexikon", detail: (n) => `${n} richtige ${plural(n, "Antwort", "Antworten")}` },
  konter: { icon: "↩️", title: "Kühler Konter", detail: (n) => `${n}× weitergegebenen Zug gelöst` },
  nerven: { icon: "⏱️", title: "Nerven aus Stahl", detail: (n) => `${n}× in letzter Sekunde` },
};

export const t = {
  title: "Einer bleibt übrig",
  round: (i: number, n: number) => `Runde ${i + 1} von ${n}`,
  points: (n: number) => `${n} ${plural(n, "Punkt", "Punkte")}`,
  plus: (n: number) => `+${n}`,
  rank: (n: number) => `${n}.`,
  left: "weg",
  lives: (n: number) => `${n} ${plural(n, "Leben", "Leben")}`,

  tv: {
    introLead: (n: number) => `${n} ${plural(n, "Runde", "Runden")} – wem fällt am längsten etwas ein?`,
    introRules: (seconds: number, lives: number) => [
      `Reihum nennt jede Person etwas, das zur Kategorie passt und noch nicht gefallen ist. Zeit: ${seconds} Sekunden.`,
      `Falsch oder schon genannt? Gleich nochmal probieren. Zeit um: ein Leben weg (${lives} pro Runde), dann der Sessel.`,
      `Joker, einmal im Spiel: Gib deinen Zug weiter. Wer ihn löst, kassiert +${POINTS.counter}.`,
      `Punkte für dich: +${POINTS.outlasted} je Person, die vor dir aufstehen muss, +${POINTS.survivor} fürs Sitzenbleiben.`,
    ],
    startsIn: "Gleich geht’s los",
    starts: (name: string) => `${name} beginnt`,
    remaining: (n: number) => (n === 0 ? "Alles genannt" : `Noch ${n} offen`),
    secondsLeft: (n: number) => `Noch ${n} Sekunden`,
    turn: "ist dran",
    passedBy: (name: string) => `weitergegeben von ${name}`,
    next: (name: string) => `Danach: ${name}`,
    named: (n: number) => (n === 0 ? "Genannt" : `Genannt: ${n}`),
    namedEmpty: "Noch nichts – freie Auswahl!",
    moreNamed: (n: number) => `und ${n} frühere`,
    ok: "Richtig!",
    counter: (n: number) => `Konter! +${n}`,
    dup: "gab’s schon",
    unknown: "steht nicht auf der Liste",
    unclear: "ist nicht eindeutig",
    timeout: "Zeit um!",
    giveup: "Da kommt nichts mehr.",
    lifeLost: "Ein Leben weg",
    out: "Der Sessel ist weg!",
    pass: (name: string) => `gibt weiter an ${name}`,
    leftEvent: "ist gegangen",
    jokerTitle: "Joker noch da",
    survived: (names: string, n: number) => `${names} ${plural(n, "bleibt", "bleiben")} sitzen!`,
    nobody: "Niemand sitzt mehr",
    complete: "Liste komplett – alles genannt!",
    namedCount: (n: number) => `${n} ${plural(n, "Antwort", "Antworten")} genannt`,
    missed: "Das wäre noch gegangen",
    moreMissed: (n: number) => `und ${n} weitere`,
    final: "Die letzten Sessel",
    finalProgress: "Gleich geht’s zum Ergebnis",
  },

  controller: {
    loading: "Spiel wird vorbereitet …",
    intro: "Gleich geht’s los – getippt wird hier am Handy.",
    yourTurn: "Du bist dran!",
    passedToYou: (name: string) => `${name} gibt an dich weiter – richtig bringt +${POINTS.counter}!`,
    youStart: "Du beginnst gleich!",
    nextUp: "Du bist als Nächstes dran!",
    othersTurn: (name: string) => `${name} ist dran`,
    pause: "Gleich geht’s weiter …",
    last: (text: string, name: string) => `Zuletzt: ${text} (${name})`,
    inputLabel: "Deine Antwort",
    placeholder: "Antwort …",
    placeholderWait: "Vortippen …",
    send: "Senden",
    ok: (text: string) => `${text} – richtig!`,
    counter: (text: string) => `${text} – Konter! +${POINTS.counter}`,
    dup: (text: string) => `${text} gab’s schon`,
    unknown: (text: string) => `„${short(text)}“ steht nicht auf der Liste`,
    unclear: (text: string) => `„${short(text)}“ ist nicht eindeutig – bitte genauer`,
    timeout: "Zeit um – ein Leben weg",
    giveup: "Ein Leben weg",
    pass: "Weitergegeben!",
    joker: "Joker: weitergeben",
    giveUp: "Mir fällt nichts ein",
    giveUpConfirm: "Wirklich? Kostet ein Leben",
    passTitle: "An wen?",
    cancel: "Doch nicht",
    outTitle: "Dein Sessel ist weg!",
    outText: (place: number) => `Platz ${place} in dieser Runde. Nächste Runde sitzt du wieder.`,
    survived: "Du bleibst sitzen!",
    roundPlace: (place: number) => `Platz ${place} in dieser Runde`,
    complete: "Liste komplett!",
    counters: (n: number) => `${n}× Konter`,
    standings: (rank: number, n: number) => `Gesamt: Platz ${rank} von ${n}`,
    finalTitle: "Fertig!",
    finalStats: (n: number) => `${n} richtige ${plural(n, "Antwort", "Antworten")}`,
  },
} as const;
