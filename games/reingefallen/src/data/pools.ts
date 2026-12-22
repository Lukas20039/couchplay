// Bausteine für die erzeugten Aufgaben: Wortgruppen, Gegensatzpaare, Sätze, Behauptungen, Zeichen.

/**
 * Wortgruppen für „Was passt nicht dazu?“. Die Gruppen überschneiden sich nicht und enthalten keine Wörter mit
 * naheliegender zweiter Bedeutung (z. B. nicht „Birne“ oder „Flügel“), damit die Lösung eindeutig ist.
 */
export const GROUPS: ReadonlyArray<{ label: string; words: readonly string[] }> = [
  { label: "Obst", words: ["Apfel", "Marille", "Zwetschke", "Kirsche", "Banane", "Traube", "Himbeere"] },
  { label: "Werkzeug", words: ["Hammer", "Zange", "Säge", "Bohrer", "Feile", "Schraubenzieher"] },
  { label: "Möbel", words: ["Sessel", "Tisch", "Kasten", "Sofa", "Regal", "Bett", "Kommode"] },
  { label: "Musikinstrumente", words: ["Geige", "Trompete", "Klavier", "Flöte", "Gitarre", "Posaune"] },
  { label: "Vögel", words: ["Amsel", "Spatz", "Adler", "Eule", "Meise", "Storch"] },
  { label: "Fahrzeuge", words: ["Auto", "Traktor", "Fahrrad", "Moped", "Lastwagen", "Straßenbahn"] },
  { label: "Kleidung", words: ["Hose", "Jacke", "Hemd", "Pullover", "Haube", "Weste", "Bluse"] },
  { label: "Körperteile", words: ["Knie", "Schulter", "Ellbogen", "Nase", "Ohr", "Zehe"] },
  { label: "Gemüse", words: ["Karotte", "Paradeiser", "Gurke", "Zucchini", "Spinat", "Karfiol"] },
  { label: "Wetter", words: ["Regen", "Schnee", "Hagel", "Nebel", "Gewitter", "Sturm"] },
  { label: "Berufe", words: ["Bäckerin", "Lehrer", "Ärztin", "Tischler", "Pilotin", "Koch"] },
  { label: "Farben", words: ["Rot", "Blau", "Grün", "Gelb", "Violett", "Türkis"] },
  { label: "Wochentage", words: ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"] },
  { label: "Monate", words: ["Jänner", "Februar", "April", "Juni", "August", "Oktober"] },
];

/** Eindeutige Gegensatzpaare aus lauter verschiedenen Bereichen. */
export const OPPOSITES: ReadonlyArray<readonly [string, string]> = [
  ["heiß", "kalt"],
  ["hell", "dunkel"],
  ["laut", "leise"],
  ["schnell", "langsam"],
  ["nass", "trocken"],
  ["voll", "leer"],
  ["offen", "geschlossen"],
  ["dick", "dünn"],
  ["krank", "gesund"],
  ["arm", "reich"],
  ["müde", "munter"],
  ["süß", "sauer"],
  ["früh", "spät"],
  ["oben", "unten"],
  ["gerade", "krumm"],
  ["sauber", "schmutzig"],
  ["mutig", "feig"],
  ["fleißig", "faul"],
  ["innen", "außen"],
  ["billig", "teuer"],
];

/** Kurze Sätze zum Buchstabenzählen (gezählt werden nur Buchstaben ohne Umlaut-Verwechslungsgefahr). */
export const SENTENCES: readonly string[] = [
  "Der Kater trinkt heute keinen Kakao",
  "Unser Nachbar mäht den Rasen im Regen",
  "Im Keller steht ein rotes Rad",
  "Tante Resi bestellt noch einen Tee",
  "Der letzte Lift fährt um halb vier",
  "Sieben Igel tragen ein Sofa",
  "Am Teller liegt ein kleiner Knödel",
  "Die Ente nimmt immer den Lift",
  "Ein Elefant passt nicht ins Sackerl",
  "Bitte leise reden im Theater",
  "Der Traktor parkt vor dem Kino",
  "Heute regnet es Konfetti",
  "Mein Hut hat leider ein Loch",
  "Nina lernt nachts Trompete",
  "Die Semmel rollt unter den Tisch",
  "Der Schneemann trinkt Eistee",
  "Niemand findet den linken Socken",
  "Das Taxi hält direkt vor der Tür",
  "Eine Eule liest im Telefonbuch",
  "Der Zirkus reist mit drei Eseln",
];

/** Behauptungen für „Drück nur, wenn es stimmt“: [Text, stimmt es?] */
export const CLAIMS: ReadonlyArray<readonly [string, boolean]> = [
  ["Der März kommt direkt nach dem Februar.", true],
  ["Ein Dreieck hat drei Seiten.", true],
  ["Eine Stunde hat 60 Minuten.", true],
  ["Das Wort „Schaf“ hat fünf Buchstaben.", true],
  ["Im Alphabet kommt das P vor dem Q.", true],
  ["Eine Spinne hat acht Beine.", true],
  ["Eis ist gefrorenes Wasser.", true],
  ["Graz liegt in der Steiermark.", true],
  ["Die Sonne geht im Osten auf.", true],
  ["Ein halbes Dutzend sind sechs.", true],
  ["Wer nach links abbiegt, biegt nicht nach rechts ab.", true],
  ["Der Donnerstag kommt nach dem Mittwoch.", true],
  ["Der Juni kommt direkt vor dem Mai.", false],
  ["Ein Quadrat hat fünf Ecken.", false],
  ["Eine Minute hat 100 Sekunden.", false],
  ["Das Wort „Hund“ hat fünf Buchstaben.", false],
  ["Im Alphabet kommt das T vor dem S.", false],
  ["Ein Käfer hat acht Beine.", false],
  ["Ein Kilo hat 100 Gramm.", false],
  ["Linz ist die Hauptstadt von Österreich.", false],
  ["Die Sonne geht im Westen auf.", false],
  ["Ein Dutzend sind zehn.", false],
  ["Gestern kommt nach morgen.", false],
  ["Pinguine können gut fliegen.", false],
  ["Der Samstag kommt direkt nach dem Donnerstag.", false],
];

/** Wörter fürs „So oft tippen, wie das Wort Buchstaben hat“. */
export const TAP_WORDS: readonly string[] = ["Kipferl", "Sessel", "Topfen", "Kater", "Lampe", "Rodel", "Fenster", "Tür", "Schnee", "Kaktus", "Gurke", "Bus"];

/** Dinge zum Zählen; je Trio ähnlich in Farbe oder Form, damit man genau hinschauen muss. */
export const COUNTABLES: ReadonlyArray<ReadonlyArray<{ icon: string; plural: string }>> = [
  [
    { icon: "🍎", plural: "Äpfel" },
    { icon: "🍅", plural: "Paradeiser" },
    { icon: "🍓", plural: "Erdbeeren" },
  ],
  [
    { icon: "🐱", plural: "Katzen" },
    { icon: "🐶", plural: "Hunde" },
    { icon: "🐭", plural: "Mäuse" },
  ],
  [
    { icon: "🚗", plural: "Autos" },
    { icon: "🚜", plural: "Traktoren" },
    { icon: "🚲", plural: "Fahrräder" },
  ],
  [
    { icon: "⚽", plural: "Fußbälle" },
    { icon: "🏀", plural: "Basketbälle" },
    { icon: "🎾", plural: "Tennisbälle" },
  ],
  [
    { icon: "🍋", plural: "Zitronen" },
    { icon: "🍌", plural: "Bananen" },
    { icon: "🧀", plural: "Käsestücke" },
  ],
  [
    { icon: "🔑", plural: "Schlüssel" },
    { icon: "🔔", plural: "Glocken" },
    { icon: "🏆", plural: "Pokale" },
  ],
];

/** Gut unterscheidbare Zeichen für Raster-Aufgaben. */
export const ICONS: readonly string[] = ["🐸", "🚀", "🎲", "🌵", "🎩", "🍕", "⛄", "🎈", "🦊", "🎁", "🌙", "🍄"];
