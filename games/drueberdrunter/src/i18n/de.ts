// Alle Texte von „Drüber oder drunter“ (TV- und Controller-View gemeinsam). Hochdeutsch für Österreich.
import type { CategoryId, Direction } from "../constants.js";
import { formatNumber } from "../format.js";
import { SCORING, streakBonus } from "../scoring.js";

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  oesterreich: "Österreich",
  erde: "Erde & Natur",
  bauwerke: "Bauwerke & Technik",
  tiere: "Tiere",
  laender: "Länder & Städte",
  geschichte: "Geschichte & Erfindungen",
  kultur: "Kultur & Sport",
  wissenschaft: "Weltall & Wissenschaft",
};

const plural = (n: number, one: string, many: string): string => (n === 1 ? one : many);
const signed = (n: number): string => (n < 0 ? `−${formatNumber(-n)}` : `+${formatNumber(n)}`);
const DIRS: Record<Direction, string> = { up: "Drüber", down: "Drunter" };

export const t = {
  title: "Drüber oder drunter",
  round: (i: number, n: number) => `Runde ${i + 1} von ${n}`,
  step: (i: number, n: number) => `Vergleich ${i + 1} von ${n}`,
  points: (n: number) => `${formatNumber(n)} ${plural(n, "Punkt", "Punkte")}`,
  signed,
  score: (n: number) => formatNumber(n),
  rank: (n: number) => `${n}.`,
  left: "weg",
  dir: DIRS,
  arrow: { up: "▲", down: "▼" } satisfies Record<Direction, string>,
  streak: (n: number) => `🔥 ${n}`,
  double: "×2",
  hidden: "?",

  tv: {
    introLead: (rounds: number, steps: number) => `${rounds} ${plural(rounds, "Runde", "Runden")} mit je ${steps} Vergleichen`,
    introRules: [
      "Ein Wert ist bekannt, der nächste steckt noch im Lift: Fährt er hinauf oder hinunter?",
      `Richtig getippt: ${SCORING.base} Punkte. Jeder weitere Treffer in Folge bringt mehr, bis zu +${streakBonus(99)}.`,
      `Einmal pro Runde verdoppeln: richtig zählt doppelt, falsch kostet ${SCORING.doubleLoss} Punkte.`,
    ],
    startsIn: "Gleich geht’s los",
    nextTopic: "Nächstes Thema",
    upMeans: (word: string) => `Drüber = ${word}`,
    downMeans: (word: string) => `Drunter = ${word}`,
    known: "Bekannt",
    tipped: (n: number, of: number) => `${n} von ${of} haben getippt`,
    secondsLeft: (n: number) => `Noch ${n} Sekunden`,
    noTip: "kein Tipp",
    result: (dir: Direction, word: string) => `${DIRS[dir]}! (${word})`,
    allRight: "Alle richtig!",
    allWrong: "Niemand lag richtig!",
    standings: "Zwischenstand",
    standingsAfter: (i: number, n: number) => `nach Runde ${i + 1} von ${n}`,
    final: "Ganz oben angekommen",
    finalSolo: "Endstation – deine Fahrt",
    stats: (correct: number, streak: number) => `${correct}× richtig · Serie ${streak}`,
    finalProgress: "Gleich geht’s zum Ergebnis",
  },

  controller: {
    loading: "Spiel wird vorbereitet …",
    intro: "Gleich geht’s los! Tippe jedes Mal, ob der nächste Wert drüber oder drunter liegt.",
    topicLead: "Thema",
    nextLabel: "Und das hier?",
    double: "Verdoppeln",
    doubleHint: `richtig: doppelt, falsch: −${SCORING.doubleLoss}`,
    doubleOn: "Verdoppelt! Jetzt tippen",
    doubleUsed: "In dieser Runde schon verdoppelt",
    streak: (n: number, bonus: number) => `🔥 Serie ${n} – nächster Treffer +${bonus} Bonus`,
    yourTip: "Dein Tipp",
    waiting: "Warte auf die anderen …",
    waitingSolo: "Der Lift fährt gleich los …",
    watchTv: "Schau auf den Fernseher!",
    right: "Richtig!",
    wrong: "Leider falsch",
    noTip: "Kein Tipp abgegeben",
    streakNow: (n: number) => `🔥 ${n} in Folge`,
    itIs: (label: string, value: string) => `${label}: ${value}`,
    rank: (rank: number, n: number) => `Platz ${rank} von ${n}`,
    roundPoints: (n: number) => `${signed(n)} in dieser Runde`,
    finalTitle: "Endstation!",
    stats: (correct: number, played: number) => `${correct} von ${played} richtig`,
    bestStreak: (n: number) => `Längste Serie: ${n}`,
  },
} as const;
