// Alle Texte von „Das letzte Prozent“ (TV- und Controller-View gemeinsam).
import type { LpAwardKind } from "../shared.js";

const points = (n: number): string => (n === 1 ? "1 Punkt" : `${n} Punkte`);
const lives = (n: number): string => (n === 1 ? "1 Leben" : `${n} Leben`);
/** „Anna“, „Anna & Ben“, „Anna, Ben & Cleo“. */
export const joinNames = (names: readonly string[]): string =>
  names.length <= 1 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} & ${names.at(-1)}`;

export const AWARDS: Record<LpAwardKind, { icon: string; title: string; detail: (n: number) => string }> = {
  streak: { icon: "🔥", title: "Längste Serie", detail: (n) => `${n} Rätsel in Folge gelöst` },
  solo: { icon: "🦉", title: "Einzelgenie", detail: (n) => `${n}× als Einzige(r) richtig` },
  ghost: { icon: "👻", title: "Schlauer Geist", detail: (n) => `${n}× richtig, obwohl schon draußen` },
};

export const t = {
  title: "Das letzte Prozent",
  percent: (n: number) => `${n} %`,
  points,
  delta: (n: number) => (n > 0 ? `+${n}` : "±0"),
  rank: (n: number) => `${n}.`,
  lives,
  none: "Keine Antwort",
  absent: "War nicht da",
  joker: "Joker",
  visual: "Bild zum Rätsel",

  tv: {
    lead: (n: number) => `${n} Rätsel, von kinderleicht bis fast unlösbar`,
    rules: (n: number) => [
      "Je weniger Leute ein Rätsel schaffen, desto mehr Punkte bringt es.",
      `Jeder hat ${lives(n)}. Falsch kostet eines und legt 50 Punkte in den Topf. Ohne Leben gibt es nur noch halbe Punkte.`,
      "Wer mit Leben beim letzten Prozent ankommt und es löst, räumt den Topf ab.",
    ],
    joker: "Ab 50 % hat jeder einen Joker: ein Rätsel auslassen, ohne ein Leben zu verlieren.",
    startsIn: "Gleich geht’s los",
    secondsLeft: (n: number) => `Noch ${n} Sekunden`,
    stepLead: (n: number) => (n === 1 ? "Das schafft nur einer von 100." : `Das schaffen ungefähr ${n} von 100 Leuten.`),
    jokerNews: "🃏 Ab jetzt darf der Joker gespielt werden!",
    stepPot: (n: number) => `Im Topf liegen ${points(n)}.`,
    pot: (n: number) => `Topf: ${n}`,
    typeHint: "Tippt eure Antwort am Handy!",
    answered: (n: number, of: number) => `${n} von ${of} sind fertig`,
    solution: "Lösung",
    solvedBy: (n: number, of: number) =>
      of === 1 ? (n === 1 ? "Gelöst!" : "Leider nicht gelöst.") : n === 0 ? "Bei euch hat es niemand geschafft." : n === of ? "Bei euch haben es alle geschafft!" : `Bei euch ${n === 1 ? "hat" : "haben"} es ${n} von ${of} geschafft.`,
    jackpot: (names: string, share: number, several: boolean) =>
      share === 0
        ? `${names} ${several ? "knacken" : "knackt"} das letzte Prozent!`
        : several
          ? `${names} knacken das letzte Prozent und bekommen je ${points(share)} aus dem Topf!`
          : `${names} knackt das letzte Prozent und räumt ${points(share)} aus dem Topf ab!`,
    noJackpot: "Der Topf bleibt stehen.",
    out: "draußen",
    final: "Endstand",
    champions: (names: string, several: boolean) => `💡 ${names} ${several ? "haben" : "hat"} das letzte Prozent geknackt!`,
    left: "weg",
    finalProgress: "Gleich geht’s zum Ergebnis",
  },

  controller: {
    loading: "Spiel wird vorbereitet …",
    intro: "Gleich geht’s los. Schau dir am großen Bildschirm die Regeln an!",
    step: "Nächstes Rätsel",
    ghost: "Du bist draußen, aber richtige Antworten bringen noch halbe Punkte.",
    answerLabel: "Deine Antwort",
    placeholder: "Antwort eintippen …",
    placeholderNumber: "Zahl eintippen …",
    submit: "Abschicken",
    joker: "🃏 Joker einsetzen",
    jokerHint: "Lässt dieses Rätsel aus. Geht nur einmal!",
    yourAnswer: "Deine Antwort",
    jokerPlayed: "Joker gespielt",
    waiting: "Warte auf die anderen …",
    right: "Richtig!",
    wrong: "Leider falsch",
    noAnswer: "Keine Antwort",
    absent: "Du warst nicht verbunden",
    jokerDone: "Ausgelassen",
    solution: "Lösung",
    lostLife: (left: number) => (left === 0 ? "Dein letztes Leben ist weg." : `Ein Leben weg, noch ${lives(left)}.`),
    safeJoker: "Dein Joker hat dich gerettet.",
    jackpot: (n: number) => `Davon ${points(n)} aus dem Topf!`,
    solved: (n: number, of: number) => `${n} von ${of} hatten es richtig`,
    finalTitle: "Fertig!",
    champion: "💡 Letztes Prozent geknackt!",
    standings: (rank: number, n: number) => `Platz ${rank} von ${n}`,
  },
} as const;
