// Alle Texte von „Blackjack“ (TV- und Controller-View gemeinsam).
import type { BjAction, BjAwardKind, BjOutcome } from "../shared.js";

const num = (n: number): string => String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const chips = (n: number): string => `${num(n)} ${n === 1 ? "Chip" : "Chips"}`;

export function joinNames(names: readonly string[]): string {
  return names.length <= 1 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} und ${names.at(-1)}`;
}

export const OUTCOMES: Record<BjOutcome, string> = {
  blackjack: "Blackjack!",
  win: "Gewonnen",
  push: "Unentschieden",
  lose: "Verloren",
  bust: "Überkauft",
};

export const ACTIONS: Record<BjAction, { title: string; hint: string }> = {
  hit: { title: "Karte", hint: "Noch eine ziehen" },
  stand: { title: "Halten", hint: "So bleiben" },
  double: { title: "Verdoppeln", hint: "Eine letzte Karte" },
  split: { title: "Teilen", hint: "Zwei Hände daraus" },
};

export const AWARDS: Record<BjAwardKind, { icon: string; title: string; detail: (n: number) => string }> = {
  naturals: { icon: "🃏", title: "Glückskind", detail: (n) => (n === 1 ? "1 Blackjack" : `${n} Blackjacks`) },
  biggest: { icon: "💰", title: "Größter Gewinn", detail: (n) => `${chips(n)} in einer Runde` },
  busts: { icon: "💥", title: "Nimmersatt", detail: (n) => (n === 1 ? "1× überkauft" : `${n}× überkauft`) },
};

export const t = {
  title: "Blackjack",
  num,
  chips,
  delta: (n: number) => (n > 0 ? `+${num(n)}` : n < 0 ? `−${num(n)}` : "±0"),
  round: (i: number, of: number) => `Runde ${i + 1} von ${of}`,
  rank: (n: number) => `${n}.`,
  /** Ein Ass, das noch 1 oder 11 zählen kann: beide Werte zeigen. */
  total: (total: number, soft: boolean) => (soft && total < 21 ? `${total - 10} / ${total}` : String(total)),
  hiddenCard: "Verdeckte Karte",
  outcomes: OUTCOMES,

  tv: {
    lead: "Alle gemeinsam gegen den Dealer",
    rules: (start: number) => [
      `Jeder startet mit ${chips(start)}. Setzt am Handy, wie viel euch die Runde wert ist.`,
      "Kommt näher an 21 als der Dealer, aber nicht darüber. Bild zählt 10, Ass 1 oder 11.",
      "Alle spielen gleichzeitig: Karte ziehen, halten, verdoppeln oder ein Paar teilen.",
      "Ass und Zehnerkarte sind ein Blackjack und bringen das Eineinhalbfache.",
    ],
    startsIn: "Los geht’s in",
    secondsLeft: (n: number) => `Noch ${n} Sekunden`,
    feltTop: "BLACKJACK ZAHLT 3 ZU 2",
    feltBottom: "Dealer zieht bis 16 und hält ab 17",
    dealer: "Dealer",
    betTitle: "Bitte setzen!",
    betHint: "Wählt eure Chips am Handy.",
    dealTitle: "Nichts geht mehr",
    playTitle: "Karte oder halten?",
    dealerTitle: "Der Dealer ist dran",
    dealerBust: "Der Dealer hat sich überkauft!",
    dealerNatural: "Blackjack für den Dealer!",
    dealerHas: (n: number) => `Der Dealer hat ${n}.`,
    sitsOut: "setzt aus",
    thinking: "überlegt …",
    final: "Endstand",
    left: "weg",
    finalProgress: "Gleich geht’s zum Ergebnis",
  },

  controller: {
    loading: "Spiel wird vorbereitet …",
    intro: "Gleich geht’s los. Schau dir am großen Bildschirm die Regeln an!",
    betTitle: "Dein Einsatz",
    refill: "Du warst pleite. Das Haus schenkt dir 100 Chips.",
    add: (n: number) => `${n} Chips dazulegen`,
    clear: "Zurück",
    repeat: (n: number) => `Wieder ${num(n)}`,
    allIn: "Alles",
    place: (n: number) => `${chips(n)} setzen`,
    placeNone: "Leg Chips auf den Tisch",
    sitOut: "Diese Runde aussetzen",
    placed: (n: number) => `${chips(n)} gesetzt`,
    satOut: "Du setzt diese Runde aus.",
    waiting: "Warte auf die anderen …",
    watch: "Schau auf den großen Bildschirm!",
    hand: (i: number) => `Hand ${i + 1}`,
    yourHand: "Deine Hand",
    dealerShows: "Dealer",
    bet: (n: number) => `Einsatz ${num(n)}`,
    stands: (n: number) => `Du hältst bei ${n}.`,
    natural: "Blackjack! Lehn dich zurück.",
    busted: "Überkauft. Das war eine Karte zu viel.",
    bothDone: "Beide Hände sind gespielt.",
    finalTitle: "Fertig!",
    standings: (rank: number, n: number) => `Platz ${rank} von ${n}`,
  },
} as const;
