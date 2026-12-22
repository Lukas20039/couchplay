// Alle Texte von „Kritzelpost“ (TV- und Controller-View gemeinsam).
import type { TaskKind } from "../shared.js";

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

const TASK_TITLES: Record<TaskKind, string> = {
  write: "Schreibt einen Satz!",
  draw: "Zeichnet, was da steht!",
  describe: "Beschreibt, was ihr seht!",
};
const TASK_HINTS: Record<TaskKind, string> = {
  write: "Je absurder, desto besser. Jemand muss das gleich zeichnen.",
  draw: "Keine Buchstaben, keine Zahlen – nur Bilder.",
  describe: "Ein Satz genügt. Der Nächste sieht nur noch euren Text.",
};

export const t = {
  title: "Kritzelpost",
  stamps: (n: number) => `${n} Stempel`,
  station: (i: number, n: number) => `Station ${i + 1} von ${n}`,

  tv: {
    introLead: "Stille Post mit Stift – kein Brief kommt so an, wie er losging.",
    introRules: [
      "Alle schreiben am Handy einen Satz und werfen ihn ein.",
      "Der Nächste zeichnet ihn. Der Übernächste sieht nur das Bild und beschreibt es. Und so weiter.",
      "Am Ende stellt der Fernseher jeden Brief zu, und ihr vergebt Stempel für die besten Beiträge.",
    ],
    startsIn: "Das Postamt öffnet in",
    taskTitle: (k: TaskKind) => TASK_TITLES[k],
    taskHint: (k: TaskKind) => TASK_HINTS[k],
    letterOf: (name: string) => `Brief von ${name}`,
    letterCount: (i: number, n: number) => `Brief ${i + 1} von ${n}`,
    officeText: (name: string) => `Postamt (für ${name})`,
    emptySheet: "Leeres Blatt",
    vote: "Wer verdient den Stempel? Stimmt am Handy ab!",
    stampsTitle: "Abgestempelt!",
    noStamps: "Diesmal keine Stempel.",
    final: "Die Stars der Kritzelpost",
    drawingLabel: (name: string) => `Zeichnung von ${name}`,
  },

  controller: {
    loading: "Spiel wird vorbereitet …",
    introTitle: "Gleich geht’s los!",
    intro: "Dein erster Satz darf ruhig verrückt sein.",
    writeLead: "Schreib einen Satz, den jemand zeichnen muss:",
    writePlaceholder: "Zum Beispiel: Ein Dackel fährt Achterbahn",
    idea: "🎲 Idee holen",
    describeLead: "Was siehst du? Beschreib es in einem Satz:",
    describePlaceholder: "Ich sehe …",
    emptySheet: "Das Blatt ist leer. Erfinde einfach etwas!",
    drawingLabel: "Zeichnung, die du beschreiben sollst",
    drawLead: "Zeichne:",
    textLabel: "Dein Satz",
    textDone: "✉️ Einwerfen",
    drawDone: "✉️ Einwerfen",
    left: (n: number) => `Noch ${n} Zeichen`,
    sent: "Eingeworfen!",
    sentSub: "Der Brief geht weiter, sobald alle fertig sind.",
    timeUp: "Zeit ist um!",
    deliver: (name: string) => `Brief von ${name}`,
    deliverMine: "Dein Brief kommt zurück!",
    lookUp: "Schau auf den großen Bildschirm.",
    voteLead: "Wer bekommt deinen Stempel?",
    voteNone: "Hier kannst du nichts stempeln.",
    voteDrawing: "Zeichnung",
    voted: "Gestempelt!",
    votedSub: "Gleich wird ausgezählt.",
    gained: (n: number) => (n === 1 ? "1 Stempel für dich!" : `${n} Stempel für dich!`),
    gainedNone: "Diesmal kein Stempel für dich.",
    standings: (rank: number, n: number) => `Platz ${rank} von ${n}`,
    finalTitle: "Feierabend im Postamt!",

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
} as const;
