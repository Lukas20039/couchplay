// Alle Texte der „Zweifelmünze“ (TV- und Controller-View gemeinsam).
import type { CategoryId, Claim, HiddenMode } from "../constants.js";
import type { ZmAwardKind } from "../shared.js";

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  oesterreich: "Österreich",
  welt: "Länder & Städte",
  geschichte: "Geschichte",
  natur: "Tiere & Natur",
  kultur: "Film, Musik & Bücher",
  wissen: "Wissenschaft & Technik",
  essen: "Essen & Trinken",
  sport: "Sport & Spiele",
};

const coins = (n: number): string => (n === 1 ? "1 Münze" : `${n} Münzen`);
/** „Anna“, „Anna & Ben“, „Anna, Ben & Cleo“. */
export const joinNames = (names: readonly string[]): string =>
  names.length <= 1 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} & ${names.at(-1)}`;

export const CLAIM_LABELS: Record<Claim, { icon: string; text: string }> = {
  sure: { icon: "😎", text: "Weiß ich ganz sicher!" },
  maybe: { icon: "🤔", text: "Müsste stimmen …" },
  clueless: { icon: "😬", text: "Nur geraten!" },
};

export const AWARDS: Record<ZmAwardKind, { icon: string; title: string; detail: (n: number) => string }> = {
  bluffer: { icon: "🎭", title: "Pokerface", detail: (n) => `${n}× mit einer falschen Antwort durchgekommen` },
  detective: { icon: "🕵️", title: "Spürnase", detail: (n) => `${n}× zu Recht gezweifelt` },
  brain: { icon: "🧠", title: "Schlaukopf", detail: (n) => `${n}× richtig geantwortet` },
};

export const t = {
  title: "Zweifelmünze",
  round: (i: number, n: number) => `Runde ${i + 1} von ${n}`,
  coins,
  coinShort: (n: number) => `${n} 🪙`,
  delta: (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "±0"),
  rank: (n: number) => `${n}.`,
  pass: "Weiß ich nicht",
  none: "Keine Antwort",
  covered: "???",

  tv: {
    lead: (n: number, start: number) => `${n} Runden, ${coins(start)} für jeden`,
    rules: [
      "Alle tippen ihre Antwort auf dieselbe Frage. Richtig bringt 2 Münzen.",
      "Eine Antwort bleibt verdeckt. Weiß die Person es wirklich, oder blufft sie?",
      "Glaubst du es nicht, setz eine Münze. Liegst du richtig, bekommst du eine dazu, sonst ist sie weg.",
    ],
    mode: {
      random: "Der Zufall entscheidet, wessen Antwort verdeckt bleibt.",
      pick: "Reihum sucht jemand aus, wessen Antwort verdeckt bleibt.",
      turn: "Reihum bleibt eine Antwort verdeckt.",
    } satisfies Record<HiddenMode, string>,
    startsIn: "Gleich geht’s los",
    secondsLeft: (n: number) => `Noch ${n} Sekunden`,
    answerHint: "Tippt eure Antwort am Handy!",
    answered: (n: number, of: number) => `${n} von ${of} sind fertig`,
    pickTitle: (name: string) => `${name} sucht aus`,
    drawTitle: "Wessen Antwort bleibt verdeckt?",
    drawDone: (name: string) => `${name} bleibt verdeckt!`,
    doubtTitle: (name: string) => `Glaubt ihr ${name}?`,
    noClaim: "sagt noch nichts",
    decided: (n: number, of: number) => `${n} von ${of} haben entschieden`,
    flipTitle: (name: string) => `${name} hat getippt:`,
    noDoubt: "Niemand zweifelt!",
    doubtedBy: (names: string) => `Es zweifeln: ${names}`,
    solution: "Richtig ist",
    right: "STIMMT!",
    wrong: "FALSCH!",
    verdictRight: (name: string, n: number) => (n === 0 ? `${name} hat es gewusst.` : `${name} hat es gewusst und kassiert ${coins(n)} von den Zweiflern!`),
    verdictWrong: (name: string, believers: number) =>
      believers === 0 ? `${name} ist aufgeflogen!` : `${believers === 1 ? "Einmal" : `${believers}×`} geglaubt: ${coins(believers)} fürs Bluffen an ${name}!`,
    noTarget: "Diesmal wird nicht gezweifelt.",
    final: "Endstand",
    left: "weg",
    finalProgress: "Gleich geht’s zum Ergebnis",
  },

  controller: {
    loading: "Spiel wird vorbereitet …",
    intro: "Gleich geht’s los. Schau dir am großen Bildschirm die Regeln an!",
    refill: "Du warst pleite und hast eine Münze geschenkt bekommen.",
    answerLabel: "Deine Antwort",
    placeholder: "Antwort eintippen …",
    submit: "Abschicken",
    pass: "Weiß ich nicht",
    passHint: "Bleibt deine Antwort verdeckt, kannst du trotzdem bluffen.",
    yourAnswer: "Deine Antwort",
    waiting: "Warte auf die anderen …",
    pickTitle: "Wessen Antwort bleibt verdeckt?",
    pickRandom: "🎲 Zufall",
    pickWait: (name: string) => `${name} sucht aus, wessen Antwort verdeckt bleibt.`,
    watch: "Schau auf den großen Bildschirm!",
    targetTitle: "Deine Antwort ist verdeckt!",
    targetHint: "Überzeug die anderen. Was sagst du ihnen?",
    doubtTitle: (name: string) => `Weiß ${name} die Antwort?`,
    says: (name: string) => `${name} sagt:`,
    saysNothing: (name: string) => `${name} hat noch nichts gesagt.`,
    doubt: "Ich zweifle!",
    doubtSub: "1 Münze setzen",
    believe: "Ich glaub’s",
    believeSub: "Nichts setzen",
    didDoubt: "Deine Münze liegt am Tisch.",
    didBelieve: "Du glaubst es.",
    right: "Richtig!",
    wrong: "Leider falsch",
    noAnswer: "Keine Antwort",
    solution: "Richtig ist",
    doubtWon: (name: string) => `Gut gezweifelt! ${name} lag falsch.`,
    doubtLost: (name: string) => `${name} hat es gewusst. Deine Münze ist weg.`,
    believeWon: (name: string) => `Gut, dass du ${name} geglaubt hast.`,
    believeLost: (name: string) => `${name} hat dich reingelegt!`,
    selfRight: (n: number) => (n === 0 ? "Niemand hat gezweifelt." : `${coins(n)} von den Zweiflern gehören dir!`),
    selfWrong: (n: number) => (n === 0 ? "Alle haben dich durchschaut." : `Trotzdem geglaubt: ${coins(n)} fürs Bluffen!`),
    finalTitle: "Fertig!",
    standings: (rank: number, n: number) => `Platz ${rank} von ${n}`,
  },
} as const;
