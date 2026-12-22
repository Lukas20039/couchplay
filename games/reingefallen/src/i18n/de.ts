// Alle Texte von „Reingefallen!“ (TV, Handy und die vom Server erzeugten Anweisungen).
// Fangfragen und Wortlisten liegen als Inhalte in src/data.
import type { ColorId, KindId } from "../constants.js";
import type { AwardId, LightId, Outcome } from "../shared.js";

const plural = (n: number, one: string, many: string): string => (n === 1 ? one : many);

/** [Name, gebeugt: „den … Knopf“] */
const COLORS: Record<ColorId, readonly [string, string]> = {
  rot: ["Rot", "roten"],
  blau: ["Blau", "blauen"],
  gruen: ["Grün", "grünen"],
  gelb: ["Gelb", "gelben"],
  violett: ["Violett", "violetten"],
};
export const colorName = (c: ColorId): string => COLORS[c][0];
const colorAdj = (c: ColorId): string => COLORS[c][1];

export const LIGHT_NAMES: Record<LightId, string> = { rot: "ROT", gelb: "GELB", blau: "BLAU", gruen: "GRÜN" };

export const KIND_LABELS: Record<KindId, string> = {
  fangfrage: "Fangfrage",
  farbe: "Farbe oder Wort?",
  verboten: "Verbotener Knopf",
  zahl: "Zahlenblick",
  reihe: "Der Reihe nach",
  aussenseiter: "Was passt nicht dazu?",
  zaehlen: "Kurz gesehen",
  licht: "Warte auf Grün",
  tippen: "Genau so oft",
  gegenteil: "Verkehrte Welt",
  rechnung: "Rechnung mit Haken",
  buchstaben: "Buchstabenjagd",
  bedingung: "Drücken oder nicht?",
  nachbar: "Nachbarknopf",
  einzel: "Einzelstück",
};

export const OUTCOMES: Record<Outcome, string> = { ok: "Richtig!", trap: "Reingefallen!", miss: "Zu spät!" };

export type Direction = "links" | "rechts" | "oben" | "unten";
export type Neighbour = "rechts" | "links" | "ueber" | "unter";
const NEIGHBOUR: Record<Neighbour, string> = { rechts: "RECHTS neben", links: "LINKS neben", ueber: "ÜBER", unter: "UNTER" };

/** Anweisungen, Lösungen und Erklärungen der erzeugten Aufgaben. */
export const tasks = {
  farbe: {
    ink: "Welche Farbe hat die SCHRIFT? Drück sie!",
    word: "Welche Farbe STEHT da? Drück sie – egal, wie sie gemalt ist!",
    why: (word: ColorId, ink: ColorId) => `Da stand „${colorName(word)}“, geschrieben in ${colorName(ink)}.`,
  },
  verboten: {
    one: (c: ColorId) => `Drück irgendeinen Knopf – nur NICHT den ${colorAdj(c)}!`,
    two: (a: ColorId, b: ColorId) => `Drück einen Knopf, der WEDER ${colorName(a)} NOCH ${colorName(b)} ist!`,
    only: (a: ColorId, b: ColorId) => `Lass den ${colorAdj(a)} Knopf in Ruhe und drück AUCH NICHT den ${colorAdj(b)}. Irgendeinen anderen schon!`,
    answer: (ok: readonly ColorId[]) => ok.map(colorName).join(" oder "),
    why: "Jeder erlaubte Knopf zählt – nur gar keiner ist zu wenig.",
  },
  zahl: {
    max: "Tippe auf die Zahl mit dem GRÖSSTEN Wert!",
    min: "Tippe auf die Zahl mit dem KLEINSTEN Wert!",
    second: "Tippe auf die ZWEITGRÖSSTE Zahl!",
    minEven: "Tippe auf die kleinste GERADE Zahl!",
    maxOdd: "Tippe auf die größte UNGERADE Zahl!",
    why: "Wie groß die Ziffern gedruckt sind, sagt nichts über den Wert.",
    whyOrder: (list: readonly string[]) => `Der Größe nach: ${list.join(" · ")}`,
  },
  reihe: {
    asc: "Tippe die Zahlen der Reihe nach: die KLEINSTE zuerst!",
    desc: "Tippe die Zahlen der Reihe nach: die GRÖSSTE zuerst!",
    abc: "Tippe die Buchstaben in der Reihenfolge des Alphabets!",
    zyx: "Tippe die Buchstaben VERKEHRT herum: vom Ende des Alphabets nach vorne!",
    answer: (list: readonly string[]) => list.join(" → "),
    why: "Ein falscher Tipp in der Reihe, und die Falle ist zu.",
    whyWrong: "falsche Reihenfolge",
    unfinished: "nicht fertig geworden",
    finished: "alle der Reihe nach",
  },
  aussenseiter: {
    ask: "Fünf gehören zusammen. Tippe auf das Wort, das NICHT dazupasst!",
    why: (word: string, own: string, others: string) => `„${word}“ gehört zu: ${own}. Alle anderen: ${others}.`,
  },
  zaehlen: {
    one: (plural: string) => `Wie viele ${plural} waren zu sehen?`,
    all: "Wie viele Dinge waren INSGESAMT zu sehen?",
    not: (plural: string) => `Wie viele Dinge waren KEINE ${plural}?`,
    why: (parts: ReadonlyArray<{ icon: string; n: number }>) => `Zu sehen waren ${parts.map((p) => `${p.n} × ${p.icon}`).join(", ")}.`,
  },
  licht: {
    ask: "Drück ERST, wenn das Licht am Fernseher GRÜN ist!",
    button: "Jetzt!",
    answer: "Bei Grün drücken",
    why: "Jede andere Farbe war nur ein Köder.",
    early: "zu früh gedrückt",
    ok: (ms: number) => `nach ${(ms / 1000).toFixed(1).replace(".", ",")} s gedrückt`,
  },
  tippen: {
    // Geschütztes Leerzeichen: Zahl und „Mal“ sollen am Handy nicht getrennt werden.
    exact: (n: number) => `Tippe GENAU ${n}\u00a0Mal und drück dann auf Fertig!`,
    word: (w: string) => `Tippe so oft, wie das Wort „${w}“ BUCHSTABEN hat. Dann auf Fertig!`,
    less: (n: number) => `Tippe EINMAL WENIGER als ${n}\u00a0Mal. Dann auf Fertig!`,
    twice: (n: number) => `Tippe DOPPELT so oft wie ${n}\u00a0Mal. Dann auf Fertig!`,
    answer: (n: number) => `${n}-mal`,
    why: "Mitzählen und rechtzeitig aufhören – mehr war es nicht.",
    whyWord: (w: string) => `${[...w.toUpperCase()].join("-")}: ${w.length} Buchstaben.`,
    button: "Tipp!",
  },
  gegenteil: {
    direction: (d: Direction) => `Heute ist alles verkehrt! Mach das GEGENTEIL von: „Drück ${d.toUpperCase()}!“`,
    word: (w: string) => `Tippe auf das GEGENTEIL von „${w}“!`,
    whyDirection: (d: Direction, o: Direction) => `Statt ${d} war ${o} gefragt.`,
    whyWord: (w: string, o: string) => `Das Gegenteil von „${w}“ ist „${o}“.`,
  },
  rechnung: {
    ask: "Was kommt heraus? Achtung, Haken!",
    whyPointFirst: "Mal und Geteilt kommen vor Plus und Minus dran.",
    whyLeft: "Bei Minus und Plus wird von links nach rechts gerechnet.",
    whyZero: "Mal 0 löscht nur das, was direkt danebensteht.",
  },
  buchstaben: {
    ask: (l: string) => `Wie oft kommt der Buchstabe ${l} im Satz am Fernseher vor? Groß und klein zählen beide.`,
    why: (marked: string) => marked,
  },
  bedingung: {
    claim: (c: string) => `Drück den Knopf NUR, wenn das stimmt: ${c}`,
    unless: (c: string) => `Drück den Knopf NUR, wenn das FALSCH ist: ${c}`,
    labelOff: "Egal, was am Knopf steht: FINGER WEG!",
    labelOn: "Egal, was am Knopf steht: DRÜCK IHN!",
    buttonNeutral: "Drücken",
    buttonLure: "Schnell, drück mich!",
    buttonScare: "Nicht drücken!",
    press: "Drücken",
    nothing: "Finger weg",
    isTrue: "Die Behauptung stimmt.",
    isFalse: "Die Behauptung ist falsch.",
    whyLabel: "Die Anweisung gilt, nicht die Beschriftung.",
    pressed: "gedrückt",
    waited: "nicht gedrückt",
  },
  nachbar: {
    one: (dir: Neighbour, icon: string) => `Drück den Knopf direkt ${NEIGHBOUR[dir]} ${icon}!`,
    two: (a: Neighbour, b: Neighbour, icon: string) => `Drück den Knopf direkt ${NEIGHBOUR[a]} dem Knopf, der direkt ${NEIGHBOUR[b]} ${icon} liegt!`,
    why: "Gefragt war der Nachbar, nicht das Zeichen selbst.",
  },
  einzel: {
    ask: "Alles ist doppelt da – nur EIN Zeichen nicht. Tippe darauf!",
    why: "Alle anderen Zeichen gab es zweimal.",
  },
  nothing: "nichts gedrückt",
} as const;

export const t = {
  title: "Reingefallen!",
  task: (i: number, n: number) => `Aufgabe ${i + 1} von ${n}`,
  points: (n: number) => `${n} ${plural(n, "Punkt", "Punkte")}`,
  delta: (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "±0"),
  rank: (n: number) => `${n}.`,
  left: "weg",

  awards: {
    falle: { name: "Fallen-Stammgast", value: (n: number) => `${n}-mal reingefallen` },
    tempo: { name: "Flinkster Finger", value: (n: number) => `${n} Punkte Tempobonus` },
    serie: { name: "Kühler Kopf", value: (n: number) => `${n} Aufgaben in Folge richtig` },
  } satisfies Record<AwardId, { name: string; value: (n: number) => string }>,

  tv: {
    introLead: (n: number) => `${n} schnelle Aufgaben. Fast jede hat einen Haken.`,
    introRules: [
      "Die Anweisung steht hier und auf deinem Handy. Lies sie genau, getippt wird am Handy.",
      "Richtig bringt 100 Punkte, dazu bis zu 50 fürs Tempo. Die Zeit wird von Mal zu Mal knapper.",
      "Manchmal ist Nichtstun die richtige Lösung.",
    ],
    introPenalty: "Wer reinfällt, verliert 25 Punkte.",
    introNoPenalty: "Reinfallen kostet diesmal keine Punkte.",
    startsIn: "Los geht’s in",
    watch: "Schau genau hin – gleich ist alles weg!",
    done: (n: number, of: number) => `${n} von ${of} fertig`,
    quiet: "Wer drückt, wer wartet? Das zeigt sich erst am Schluss.",
    secondsLeft: (n: number) => `Noch ${n} Sekunden`,
    solution: "Lösung:",
    nobodyTrapped: "Niemand ist reingefallen!",
    trapped: (n: number) => (n === 1 ? "Die Falle hat einmal zugeschnappt." : `Die Falle hat ${n}-mal zugeschnappt.`),
    standings: "Zwischenstand",
    standingsAfter: (i: number, n: number) => `nach ${i + 1} von ${n} Aufgaben`,
    final: "Endstand",
    awards: "Besondere Leistungen",
    noTraps: "Die Falle blieb diesmal leer.",
    /** Höchstens zwei Namen, damit die Zeile auch bei vielen Gleichständen passt. */
    winners: (names: readonly string[]) => (names.length <= 2 ? names.join(" und ") : `${names.slice(0, 2).join(", ")} und ${names.length - 2} mehr`),
    finalProgress: "Gleich geht’s zum Ergebnis",
  },

  controller: {
    loading: "Spiel wird vorbereitet …",
    intro: "Lies jede Anweisung genau – und tippe erst dann!",
    ready: "Achtung …",
    watch: "Schau auf den Fernseher!",
    lookAtTv: "Schau dazu auf den Fernseher",
    done: "Fertig",
    reset: "Von vorne zählen",
    locked: "Abgegeben!",
    lockedHint: "Ob es gestimmt hat, zeigt sich gleich.",
    solution: "Lösung:",
    you: (did: string) => `Du: ${did}`,
    standings: (rank: number, n: number) => `Platz ${rank} von ${n}`,
    finalTitle: "Fertig!",
    summary: (right: number, traps: number) => `${right} richtig, ${traps}-mal reingefallen`,
  },
} as const;
