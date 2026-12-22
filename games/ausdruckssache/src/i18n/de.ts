// Alle Texte von „Ausdruckssache“ (TV- und Controller-View gemeinsam).
import type { Kind, Level } from "../constants.js";
import type { EntryStatus, Team } from "../shared.js";

export const TEAM_NAMES: Record<Team, string> = { 0: "Team Loge", 1: "Team Balkon" };
export const KIND_LABELS: Record<Kind, string> = { explain: "Erklären", draw: "Zeichnen", mime: "Vorspielen" };
export const KIND_ICONS: Record<Kind, string> = { explain: "💬", draw: "✏️", mime: "🤫" };
export const LEVEL_LABELS: Record<Level, string> = { 1: "Leicht", 2: "Mittel", 3: "Schwer" };
export const STATUS_ICONS: Record<EntryStatus, string> = { ok: "✅", skipped: "⏭️", violation: "🚫", open: "⏳" };

/** Namen der Stiftfarben (Index wie PALETTE) – für Screenreader/aria-label. */
export const COLOR_NAMES = [
  "Schwarz", "Weiß", "Rot", "Orange", "Gelb", "Grün", "Blau", "Lila", "Braun",
  "Dunkelgrau", "Grau", "Hellgrau", "Rosa", "Pink", "Weinrot", "Koralle",
  "Hellgelb", "Gold", "Hellgrün", "Dunkelgrün", "Oliv", "Mint", "Türkis", "Petrol",
  "Hellblau", "Dunkelblau", "Flieder", "Dunkellila", "Hautfarbe hell", "Hautfarbe", "Hautfarbe dunkel", "Dunkelbraun",
];
export const SIZE_NAMES = ["Sehr dünn", "Dünn", "Mittel", "Dick", "Sehr dick"];

/** Werkzeuge der Zeichenleiste: [Symbol, Kurzname, Beschreibung]. */
export const TOOL_LABELS = {
  pen: ["✏️", "Stift", "Stift"],
  fill: ["🪣", "Füllen", "Fläche füllen"],
  eraser: ["🧽", "Radierer", "Radierer"],
  line: ["╱", "Linie", "Gerade Linie"],
  rect: ["▭", "Eckig", "Rechteck"],
  ellipse: ["◯", "Rund", "Kreis"],
} as const;

const points = (n: number): string => (n === 1 ? "1 Punkt" : `${n} Punkte`);
const terms = (n: number): string => (n === 1 ? "1 Begriff" : `${n} Begriffe`);

export const t = {
  title: "Ausdruckssache",
  turn: (i: number, n: number) => `Auftritt ${i + 1} von ${n}`,
  turnShort: (i: number, n: number) => `Auftritt ${i + 1}/${n}`,
  points,
  gain: (n: number) => `+${n}`,
  finale: "Finale",
  double: "doppelte Punkte",

  tv: {
    introTeams: "Heute auf der Bühne",
    introSolo: "Jeder gegen jeden",
    introRules: [
      "Eine Person steht auf der Bühne und wählt die Schwierigkeit: 1, 2 oder 3 Punkte je Begriff.",
      "Je nach Auftritt wird erklärt, gezeichnet oder stumm vorgespielt. Ratet laut mit!",
    ],
    introFinale: "Im Finale zählt alles doppelt, und wer hinten liegt, bekommt mehr Zeit.",
    introOneRound: "Wer hinten liegt, tritt später auf und bekommt mehr Zeit.",
    startsIn: "Vorhang auf in",
    choosing: (name: string) => `${name} hat den nächsten Auftritt`,
    choosingSub: "Wie schwer darf es sein?",
    ready: (name: string) => `Bühne frei für ${name}!`,
    kindRule: {
      explain: "Erklären, ohne die verbotenen Wörter zu sagen",
      draw: "Zeichnen, ohne Buchstaben und Zahlen",
      mime: "Vorspielen, ohne ein Wort zu sagen",
    } satisfies Record<Kind, string>,
    whoGuessesTeam: (team: string) => `${team} rät`,
    whoGuessesSolo: "Alle raten",
    levelInfo: (label: string, n: number) => `${label} · ${points(n)} je Begriff`,
    watchdog: (name: string) => `${name} passt auf verbotene Wörter auf`,
    solved: "Erraten",
    solvedNone: "Noch nichts erraten",
    skipsLeft: (n: number) => `Noch ${n}× Weiter`,
    violation: "Verbotenes Wort! Der Begriff zählt nicht.",
    behind: (n: number) => `Noch ${points(n)} bis zum Gleichstand`,
    bonus: (n: number) => (n === 1 ? "+1 Sekunde" : `+${n} Sekunden`),
    summary: (name: string, n: number) => (n === 0 ? `${name}: diesmal nichts erraten` : `${name}: ${terms(n)} erraten`),
    performerLeft: (name: string) => `Der Auftritt ist vorbei, ${name} hat das Spiel verlassen.`,
    moved: (name: string, team: string) => `${name} wechselt zu ${team}, damit es weitergehen kann.`,
    toSolo: "Zu wenige für zwei Teams: Ab jetzt spielt jeder gegen jeden, der Punktestand bleibt.",
    final: "Applaus!",
    winner: (name: string) => `${name} gewinnt!`,
    tie: "Gleichstand!",
    place: (rank: number) => `${rank}. Platz`,
    drawingLabel: "Zeichnung",
    guessedBy: (name: string) => `von ${name}`,
  },

  controller: {
    loading: "Spiel wird vorbereitet …",
    yourTeam: "Du spielst für",
    mates: (names: string) => `Gemeinsam mit ${names}`,
    introSolo: "Jeder gegen jeden: Wer errät, bekommt Punkte – und wer auf der Bühne steht, auch.",
    youAreOn: "Dein Auftritt!",
    chooseLead: "Wie schwer? Punkte je Begriff:",
    kindHow: {
      explain: "Beschreibe den Begriff. Die drei verbotenen Wörter und Teile des Begriffs darfst du nicht sagen.",
      draw: "Zeichne den Begriff hier am Handy. Buchstaben und Zahlen sind nicht erlaubt.",
      mime: "Spiel den Begriff vor. Nicht reden, keine Geräusche, nicht auf Dinge zeigen.",
    } satisfies Record<Kind, string>,
    levelPoints: points,
    chooseWait: (name: string) => `${name} wählt die Schwierigkeit …`,
    readyPerform: "Gleich kommt dein erster Begriff",
    readyGuess: (name: string) => `Gleich geht’s los: Errate, was ${name} meint!`,
    readyWatch: (name: string) => `${name} ist gleich dran. Das andere Team rät.`,
    readyWatchdog: "Du bist Aufpasser! Gleich siehst du, was nicht gesagt werden darf.",
    correct: "Erraten!",
    skip: "Weiter",
    skipsLeft: (n: number) => `noch ${n}×`,
    forbidden: "Verboten",
    whoGuessed: "Wer hat es erraten?",
    cancel: "Zurück",
    violation: "Verstoß gemeldet – neuer Begriff!",
    solvedSoFar: (n: number, p: number) => `${terms(n)} · +${p}`,
    seconds: (n: number) => `${n} s`,
    guessLead: {
      explain: "Hör zu und ruf laut, was es ist!",
      draw: "Schau auf den Fernseher und ruf laut, was es ist!",
      mime: "Schau zu und ruf laut, was es ist!",
    } satisfies Record<Kind, string>,
    onStage: (name: string) => `${name} steht auf der Bühne`,
    watchLead: "Das andere Team rät. Nicht vorsagen!",
    watchdogLead: (name: string) => `${name} darf das nicht sagen`,
    report: "Verboten gesagt!",
    reportLast: (word: string) => `„${word}“ doch beanstanden`,
    timeUp: "Zeit ist um!",
    summary: "Auftritt vorbei",
    noneSolved: "Diesmal nichts erraten",
    youGained: "Für dich",
    teamGained: "Für dein Team",
    standing: (rank: number, n: number) => `Platz ${rank} von ${n}`,
    finalTitle: "Vorhang zu!",

    full: "Das Blatt ist voll – mach etwas rückgängig.",
    fillsFull: "Genug gefüllt – mach etwas rückgängig.",
    moreColors: "Mehr Farben",
    redo: "Wiederholen",
    redoShort: "Vor",
    undo: "Rückgängig",
    undoShort: "Zurück",
    clear: "Alles löschen",
    clearShort: "Löschen",
    colorLabel: (name: string) => `Farbe ${name}`,
    sizeLabel: (name: string) => `Stift ${name}`,
  },
};
