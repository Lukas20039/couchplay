// Rätsel von 50 % bis 30 %. Format siehe ../schema.ts.
import { clock, raster, type QuestionRow } from "../schema.js";

export const MITTEL: readonly QuestionRow[] = [
  // ------------------------------------------------------------ 50 %
  { n: 41, p: 50, q: "Bei welchem Wort stehen die Buchstaben in der Reihenfolge des Alphabets?", a: "BEIL", o: ["BROT", "HAUS", "TISCH"], e: "B, E, I, L kommen im Alphabet genau in dieser Reihenfolge." },
  { n: 42, p: 50, q: "Frau Huber hat vier Töchter. Jede Tochter hat genau einen Bruder. Wie viele Kinder hat Frau Huber?", a: "5", e: "Alle vier haben denselben Bruder: vier Töchter und ein Sohn." },
  { n: 43, p: 50, q: "Wie viele Rechtecke siehst du insgesamt? Quadrate zählen auch als Rechtecke.", v: raster(3, 1), a: "6", e: "Drei einzelne, zwei Zweierpaare und das ganze: 3 + 2 + 1." },
  { n: 44, p: 50, q: "Wie geht die Reihe weiter?", v: { grid: ["1 4 9 16 ?"] }, a: "25", e: "1×1, 2×2, 3×3, 4×4 und dann 5×5." },
  { n: 45, p: 50, q: "Welches Wort passt hinter das erste und vor das zweite?", v: { lines: ["HAUS … KLINKE"] }, a: "Tür", also: ["Tor", "Haustür", "Türklinke"], e: "Haustür und Türklinke. Das Tor gilt auch: Haustor und Torklinke." },
  { n: 46, p: 50, q: "Welcher Buchstabe kommt als Nächstes?", v: { grid: ["E Z D V F S ?"] }, a: "S", e: "Eins, Zwei, Drei, Vier, Fünf, Sechs und dann Sieben." },
  { n: 47, p: 50, q: "Du siehst diese Uhr im Spiegel. Wie spät ist es wirklich?", v: clock({ h: 3, m: 0 }), a: "9 Uhr", o: ["3 Uhr", "6 Uhr", "12 Uhr"], e: "Der Spiegel vertauscht links und rechts: Aus der 9 wird scheinbar die 3." },
  { n: 48, p: 50, q: "Jeder Buchstabe wurde durch den nächsten im Alphabet ersetzt, aus A wurde also B. Welches Wort war es?", v: { grid: ["I B V T"] }, a: "Haus", e: "Einen Buchstaben zurück: I→H, B→A, V→U, T→S." },
  { n: 49, p: 50, q: "Welcher Buchstabe macht aus allen dreien ein richtiges Wort?", v: { lines: ["_AUS", "_ASE", "_OF"] }, a: "H", e: "Haus, Hase und Hof." },
  { n: 50, p: 50, q: "Wie viele Stunden liegen zwischen Montag 20 Uhr und Mittwoch 8 Uhr?", a: "36", e: "Bis Dienstag 20 Uhr sind es 24 Stunden, dann noch 12." },

  // ------------------------------------------------------------ 45 %
  { n: 51, p: 45, q: "In der Lade liegen 5 schwarze und 5 weiße Socken durcheinander. Wie viele musst du im Dunkeln mindestens nehmen, damit sicher zwei gleichfarbige dabei sind?", a: "3", e: "Zwei können verschieden sein. Die dritte passt dann sicher zu einer davon." },
  { n: 52, p: 45, q: "Zwei Väter und zwei Söhne essen zusammen drei Kugeln Eis, jeder genau eine. Wer sitzt am Tisch?", a: "Großvater, Vater und Sohn", o: ["Vier Leute, einer isst nichts", "Zwei Väter mit je einem Sohn", "Zwei Brüder und ihr Vater"], e: "Der mittlere ist gleichzeitig Vater und Sohn. Es sind also nur drei Leute." },
  { n: 53, p: 45, q: "Wie geht die Reihe weiter?", v: { grid: ["2 3 5 7 11 ?"] }, a: "13", e: "Das sind die Primzahlen: nur durch 1 und sich selbst teilbar." },
  { n: 54, p: 45, q: "In diesem Satz versteckt sich ein Gegenstand, in den man Blumen stellt. Welcher?", v: { lines: ["Gib Eva Semmeln!"] }, a: "Vase", e: "Gib EVA SEmmeln: Über die Wortgrenze hinweg steht dort VASE." },
  { n: 55, p: 45, q: "Es ist dreiviertel drei. Wie spät ist es eine halbe Stunde später?", a: "3:15 Uhr", o: ["2:15 Uhr", "3:45 Uhr", "4:15 Uhr"], e: "Dreiviertel drei ist 2:45. Eine halbe Stunde später ist es 3:15." },
  { n: 56, p: 45, q: "Was kommt heraus?", v: { lines: ["10 − 9 + 8 − 7 + 6", "− 5 + 4 − 3 + 2 − 1"] }, a: "5", e: "Immer zwei Zahlen zusammen ergeben 1: (10 − 9) + (8 − 7) und so weiter, fünfmal." },
  { n: 57, p: 45, q: "Lisa steht in einer Reihe. Von links gezählt ist sie die Fünfte, von rechts die Achte. Wie viele Leute stehen in der Reihe?", a: "12", e: "Links von ihr stehen 4, rechts 7, dazu Lisa selbst." },
  { n: 58, p: 45, q: "Hier versteckt sich ein Wort mit neun Buchstaben. Es beginnt links oben und windet sich zur Mitte. Welches?", v: { grid: ["M A R", "D E M", "A L E"] }, a: "Marmelade", e: "Außen im Uhrzeigersinn herum und zum Schluss in die Mitte: MARMELADE." },
  { n: 59, p: 45, q: "Bei welcher Zahl kommt gleich viel heraus, egal ob du sie mal 3 nimmst oder 8 dazuzählst?", a: "4", e: "4 × 3 = 12 und 4 + 8 = 12." },
  { n: 60, p: 45, q: "Zwei gleiche Würfel stehen aufeinander am Tisch. Wie viele Würfelflächen kannst du sehen, wenn du rundherum gehst und auch von oben schaust?", a: "9", e: "Je vier Seiten und einmal oben: 4 + 4 + 1." },

  // ------------------------------------------------------------ 40 %
  { n: 61, p: 40, q: "Auf einem Spielwürfel ergeben gegenüberliegende Seiten immer 7. Drei Würfel zeigen oben 1, 3 und 5. Wie viele Augen liegen zusammen unten?", a: "12", e: "Unten liegen 6, 4 und 2." },
  { n: 62, p: 40, q: "Tom ist doppelt so alt wie Eva. In fünf Jahren sind sie zusammen 25. Wie alt ist Eva heute?", a: "5", e: "Heute sind sie zusammen 15, weil beide je 5 Jahre dazubekommen: Tom ist 10, Eva 5." },
  { n: 63, p: 40, q: "Auf wie viele verschiedene Arten können sich drei Leute nebeneinander auf eine Bank setzen?", a: "6", e: "Drei Möglichkeiten für den ersten Platz, zwei für den zweiten, eine für den letzten: 3 × 2 × 1." },
  { n: 64, p: 40, q: "Seerosen verdoppeln jeden Tag ihre Fläche. Nach 10 Tagen ist der Teich ganz voll. Nach wie vielen Tagen war er halb voll?", a: "9", e: "Einen Tag vorher war genau die Hälfte bedeckt." },
  { n: 65, p: 40, q: "Wie viele Dreiecke siehst du insgesamt, kleine und große?", v: { fig: { w: 120, h: 90, s: [["line", 60, 5, 5, 85], ["line", 60, 5, 42, 85], ["line", 60, 5, 78, 85], ["line", 60, 5, 115, 85], ["line", 5, 85, 115, 85]] } }, a: "6", e: "Drei einzelne, zwei aus je zwei Teilen und das ganze: 3 + 2 + 1." },
  { n: 66, p: 40, q: "Wie geht die Reihe weiter?", v: { grid: ["3 4 6 9 13 ?"] }, a: "18", e: "Es kommen 1, 2, 3, 4 und dann 5 dazu." },
  { n: 67, p: 40, q: "Eines dieser Wörter ergibt rückwärts gelesen ein anderes richtiges Wort. Welches?", a: "REGAL", o: ["TISCH", "KASTEN", "SESSEL"], e: "REGAL wird rückwärts zum LAGER." },
  { n: 68, p: 40, q: "Welche Zahl gehört zum Fragezeichen?", v: { grid: ["1 2 3", "4 5 9", "5 7 ?"] }, a: "12", e: "Die dritte Zahl ist immer die Summe der ersten zwei, waagrecht und senkrecht." },
  { n: 69, p: 40, q: "Diese Reihe hat mit dem Kalender zu tun. Wie geht sie weiter?", v: { grid: ["31 28 31 30 ?"] }, a: "31", e: "So viele Tage haben Jänner, Februar, März, April und Mai." },
  { n: 70, p: 40, q: "Jede Zahl steht für einen Buchstaben, A ist 1, B ist 2 und so weiter. Welcher Name ist das?", v: { grid: ["12 5 15"] }, a: "Leo", e: "Der 12. Buchstabe ist L, der 5. ist E, der 15. ist O." },

  // ------------------------------------------------------------ 35 %
  { n: 71, p: 35, q: "Ein Ziegel wiegt ein Kilo und dazu noch einen halben Ziegel. Wie viel Kilo wiegt der Ziegel?", a: "2", e: "Der eine halbe Ziegel ist das Kilo, der andere halbe also auch: zusammen 2 Kilo." },
  { n: 72, p: 35, q: "Welche Zahl passt nicht zu den anderen?", v: { grid: ["8 27 64 100 125"] }, a: "100", o: ["8", "27", "64", "125"], e: "Die anderen sind 2×2×2, 3×3×3, 4×4×4 und 5×5×5." },
  { n: 73, p: 35, q: "Im Stall sind Hendln und Hasen. Du zählst 5 Köpfe und 14 Beine. Wie viele Hasen sind es?", a: "2", e: "Fünf Hendln hätten 10 Beine. Die 4 übrigen Beine gehören zu zwei Hasen." },
  { n: 74, p: 35, q: "Fünf Leute treffen sich, jeder gibt jedem einmal die Hand. Wie viele Händedrücke sind das?", a: "10", e: "4 + 3 + 2 + 1: Jeder neue Händedruck zählt für beide." },
  { n: 75, p: 35, q: "Drei Katzen fangen in drei Minuten drei Mäuse. Wie viele Minuten brauchen 100 Katzen für 100 Mäuse?", a: "3", e: "Jede Katze braucht für ihre Maus drei Minuten, und alle jagen gleichzeitig." },
  { n: 76, p: 35, q: "Wie geht die Reihe weiter?", v: { grid: ["2 3 5 9 17 ?"] }, a: "33", e: "Der Abstand verdoppelt sich: 1, 2, 4, 8 und dann 16." },
  { n: 77, p: 35, q: "Wie viel sind alle drei Früchte zusammen?", v: { lines: ["🍎 + 🍌 = 7", "🍌 + 🍇 = 9", "🍎 + 🍇 = 8", "🍎 + 🍌 + 🍇 = ?"] }, a: "12", e: "Alle drei Rechnungen zusammen ergeben 24, und darin steckt jede Frucht zweimal." },
  { n: 78, p: 35, q: "Stell alle Buchstaben um. Welcher Baum kommt heraus?", v: { grid: ["A M P E L"] }, a: "Palme", e: "Aus der AMPEL wird die PALME." },
  { n: 79, p: 35, q: "Vorgestern war der Tag nach Montag. Welcher Tag ist morgen?", a: "Freitag", o: ["Mittwoch", "Donnerstag", "Samstag"], e: "Vorgestern war Dienstag, heute ist Donnerstag, morgen Freitag." },
  { n: 80, p: 35, q: "Was bedeutet der Stern? Welche Zahl fehlt?", v: { lines: ["3 ⭐ 2 = 7", "4 ⭐ 5 = 21", "2 ⭐ 6 = 13", "5 ⭐ 3 = ?"] }, a: "16", e: "Malnehmen und 1 dazu: 5 × 3 + 1." },

  // ------------------------------------------------------------ 30 %
  { n: 81, p: 30, q: "In einer der drei Schachteln ist der Preis. Nur eines der drei Schilder sagt die Wahrheit. Wo ist der Preis?", v: { lines: ["A: „Der Preis ist hier.“", "B: „Der Preis ist nicht hier.“", "C: „Der Preis ist nicht in A.“"] }, a: "in B", o: ["in A", "in C", "Das kann man nicht wissen."], e: "Wäre er in A, stimmten A und B. Wäre er in C, stimmten B und C. In B stimmt nur Schild C." },
  { n: 82, p: 30, q: "Wie viele Quadrate siehst du insgesamt, in allen Größen?", v: raster(3, 3), a: "14", e: "Neun kleine, vier mittlere und das große: 9 + 4 + 1." },
  { n: 83, p: 30, q: "Heute ist Montag. Welcher Wochentag ist in 100 Tagen?", a: "Mittwoch", e: "98 Tage sind genau 14 Wochen, dann ist wieder Montag. Zwei Tage später ist Mittwoch." },
  { n: 84, p: 30, q: "Wie geht die Reihe weiter?", v: { grid: ["3 1 4 2 5 3 ?"] }, a: "6", e: "Immer abwechselnd 2 weg und 3 dazu." },
  { n: 85, p: 30, q: "Von 30 Kindern spielen 18 Fußball und 15 Tennis. 5 Kinder spielen keines von beiden. Wie viele spielen beides?", a: "8", e: "25 Kinder spielen etwas. 18 + 15 sind 33, also wurden 8 doppelt gezählt." },
  { n: 86, p: 30, q: "Denk dir eine Zahl. Verdopple sie, zähl 10 dazu, nimm davon die Hälfte und zieh deine erste Zahl ab. Was kommt heraus?", a: "5", e: "Deine Zahl fällt weg. Übrig bleibt immer die Hälfte von 10." },
  { n: 87, p: 30, q: "Welche Zahl hat als Wort genauso viele Buchstaben, wie sie wert ist?", a: "4", e: "V-I-E-R hat vier Buchstaben. Bei keiner anderen Zahl geht sich das aus." },
  { n: 88, p: 30, q: "Ein großer Würfel besteht aus 27 kleinen. Er wird außen rot angemalt und dann zerlegt. Wie viele kleine Würfel haben gar keine rote Seite?", a: "1", e: "Nur der eine ganz in der Mitte bekommt keine Farbe ab." },
  { n: 89, p: 30, q: "Auf alten Handytasten stehen je drei oder vier Buchstaben. Welches Tier tippst du mit 4-8-6-3, jede Taste einmal?", v: { lines: ["2 ABC   3 DEF   4 GHI", "5 JKL   6 MNO   7 PQRS", "8 TUV   9 WXYZ"] }, a: "Hund", e: "H liegt auf der 4, U auf der 8, N auf der 6 und D auf der 3." },
  { n: 90, p: 30, q: "Die Hälfte von einem Drittel einer Zahl ist 3. Wie heißt die Zahl?", a: "18", e: "Ein Drittel ist 6, die ganze Zahl also 18." },
  { n: 91, p: 30, q: "Diese Buchstaben hast du oft vor dir. Welcher fehlt?", v: { grid: ["Q W E R T Z U ? O P"] }, a: "I", e: "Das ist die obere Buchstabenreihe der Tastatur." },
];
