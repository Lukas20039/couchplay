// Rätsel von 90 % bis 60 %. Format siehe ../schema.ts.
import { clock, raster, type QuestionRow } from "../schema.js";

export const LEICHT: readonly QuestionRow[] = [
  // ------------------------------------------------------------ 90 %
  { n: 1, p: 90, q: "Welche Farbe gehört zum Fragezeichen?", v: { grid: ["🔴 🔴 🔵 🔴 🔴 🔵 🔴 🔴 ?"] }, a: "Blau", o: ["Rot", "Grün", "Gelb"], e: "Auf zwei rote Punkte folgt immer ein blauer." },
  { n: 2, p: 90, q: "Welcher Name ist vorwärts und rückwärts gelesen gleich?", a: "Anna", o: ["Emil", "Lisa", "Paul"], e: "A-N-N-A bleibt auch von hinten A-N-N-A." },
  { n: 3, p: 90, q: "Was gehört zum Fragezeichen?", v: { grid: ["MO DI MI ? FR SA SO"] }, a: "DO", o: ["DA", "JO", "MA"], e: "Das sind die Wochentage. Zwischen Mittwoch und Freitag liegt der Donnerstag." },
  { n: 4, p: 90, q: "Was passt nicht zu den anderen?", v: { grid: ["🍎 🍌 🥕 🍐 🍇"] }, a: "Karotte", o: ["Apfel", "Banane", "Birne", "Weintrauben"], e: "Die Karotte ist Gemüse, alles andere ist Obst." },
  { n: 5, p: 90, q: "Ein Buchstabe ist anders als die anderen. Welcher?", v: { grid: ["E E E E E", "E E E F E", "E E E E E"] }, a: "F", o: ["B", "H", "L"], e: "In der mittleren Zeile steht an vierter Stelle ein F." },
  { n: 6, p: 90, q: "Heute ist der Tag nach Samstag. Welcher Tag ist heute?", a: "Sonntag", o: ["Montag", "Freitag", "Samstag"], e: "Nach dem Samstag kommt der Sonntag." },
  { n: 7, p: 90, q: "Eine Zahl von 1 bis 9 fehlt. Welche?", v: { grid: ["4 9 1", "6 2 8", "3 5 ?"] }, a: "7", e: "Alle Zahlen von 1 bis 9 sind da, nur die 7 nicht." },
  { n: 8, p: 90, q: "In welchem Beruf versteckt sich ein Tier?", v: { lines: ["PILOTIN", "SCHAFFNER", "GÄRTNER", "KELLNER"] }, a: "Schaffner", o: ["Pilotin", "Gärtner", "Kellner"], e: "Der SCHAFfner beginnt mit einem Schaf." },
  { n: 9, p: 90, q: "Welche dieser Formen hat keine einzige Ecke?", a: "Kreis", o: ["Quadrat", "Dreieck", "Raute"], e: "Der Kreis ist rundherum rund." },
  { n: 10, p: 90, q: "Es ist genau 3 Uhr. Auf welche Zahl zeigt der kleine Zeiger?", v: clock(undefined, true), a: "3", o: ["12", "6", "9"], e: "Der kleine Zeiger zeigt die Stunde, der große steht auf der 12." },

  // ------------------------------------------------------------ 80 %
  { n: 11, p: 80, q: "Wie geht die Reihe weiter?", v: { grid: ["20 17 14 11 ?"] }, a: "8", e: "Es werden immer 3 abgezogen." },
  { n: 12, p: 80, q: "Welches Getränk ergeben diese Buchstaben in der richtigen Reihenfolge?", v: { grid: ["L I M C H"] }, a: "Milch", e: "L-I-M-C-H umgestellt ergibt MILCH." },
  { n: 13, p: 80, q: "Wie viel ist eine Banane wert?", v: { lines: ["🍎 + 🍎 = 10", "🍎 + 🍌 = 8", "🍌 = ?"] }, a: "3", e: "Ein Apfel ist 5 wert. Auf 8 fehlen dann noch 3." },
  { n: 14, p: 80, q: "Welche Zahl passt nicht zu den anderen?", v: { grid: ["12 24 35 46 58"] }, a: "35", o: ["12", "24", "46", "58"], e: "35 ist die einzige ungerade Zahl." },
  { n: 15, p: 80, q: "Der Zug fährt um 9:50 Uhr ab und braucht 25 Minuten. Wann kommt er an?", a: "10:15 Uhr", o: ["10:05 Uhr", "10:25 Uhr", "10:35 Uhr"], e: "10 Minuten bis 10 Uhr, dann noch 15 Minuten." },
  { n: 16, p: 80, q: "Lies nur die Anfangsbuchstaben. Welches Wort ergeben sie?", v: { lines: ["Berg", "Auto", "Ring", "Tor"] }, a: "Bart", e: "Berg, Auto, Ring, Tor: B-A-R-T." },
  { n: 17, p: 80, q: "In jeder Zeile und jeder Spalte kommt jede Frucht genau einmal vor. Welche fehlt?", v: { grid: ["🍎 🍌 🍇", "🍌 🍇 🍎", "🍇 🍎 ?"] }, a: "Banane", o: ["Apfel", "Weintrauben", "Birne"], e: "In der letzten Zeile und Spalte fehlt jeweils nur die Banane." },
  { n: 18, p: 80, q: "Handschuh gehört zu Hand wie Socke zu …", a: "Fuß", o: ["Schuh", "Knie", "Wolle"], e: "Gesucht ist der Körperteil, der hineinkommt." },
  { n: 19, p: 80, q: "Gestern war Mittwoch. Welcher Tag ist morgen?", a: "Freitag", o: ["Donnerstag", "Samstag", "Dienstag"], e: "Heute ist Donnerstag, morgen also Freitag." },
  { n: 20, p: 80, q: "Wie viele Beine haben zwei Hunde und eine Ente zusammen?", a: "10", e: "Zweimal 4 Hundebeine plus 2 Entenbeine." },

  // ------------------------------------------------------------ 70 %
  { n: 21, p: 70, q: "Wie oft kommt der Buchstabe E in diesem Satz vor? Groß und klein zählen.", v: { lines: ["Der Esel geht gerne weg."] }, a: "7", e: "Der (1), Esel (2), geht (1), gerne (2), weg (1): zusammen 7." },
  { n: 22, p: 70, q: "Welches Wort passt hinter alle drei?", v: { lines: ["SCHNEE …", "HAMPEL …", "WEIHNACHTS …"] }, a: "Mann", e: "Schneemann, Hampelmann, Weihnachtsmann." },
  { n: 23, p: 70, q: "Wie spät ist es eine halbe Stunde nach dieser Uhrzeit?", v: clock({ h: 10, m: 45 }), a: "11:15 Uhr", o: ["10:15 Uhr", "11:00 Uhr", "11:45 Uhr"], e: "Die Uhr zeigt 10:45. Eine halbe Stunde später ist es 11:15." },
  { n: 24, p: 70, q: "In diesem Wort versteckt sich eine Zahl. Welche?", v: { lines: ["KLAVIER"] }, a: "4", e: "KLA-VIER endet mit der Zahl Vier." },
  { n: 25, p: 70, q: "Welches Instrument passt nicht zu den anderen?", a: "Trompete", o: ["Geige", "Gitarre", "Harfe", "Cello"], e: "Die Trompete hat als einzige keine Saiten." },
  { n: 26, p: 70, q: "Wie viele Quadrate siehst du insgesamt, kleine und große?", v: raster(2, 2), a: "5", e: "Vier kleine und das große außen herum." },
  { n: 27, p: 70, q: "Wie viele Erdbeeren wiegen so viel wie eine Melone?", v: { lines: ["🍉 = 🍎 🍎 🍎", "🍎 = 🍓 🍓"] }, a: "6", e: "Drei Äpfel, und jeder Apfel wiegt so viel wie zwei Erdbeeren." },
  { n: 28, p: 70, q: "Lies nur jeden zweiten Buchstaben. Welches Tier findest du?", v: { grid: ["A K B A C T D Z E E"] }, a: "Katze", e: "An 2., 4., 6., 8. und 10. Stelle stehen K-A-T-Z-E." },
  { n: 29, p: 70, q: "Welche Zahl ist um 1 kleiner als die Hälfte von 30?", a: "14", e: "Die Hälfte von 30 ist 15, eins weniger ist 14." },
  { n: 30, p: 70, q: "Du schaust nach Norden und drehst dich zweimal um je 90 Grad nach rechts. Wohin schaust du jetzt?", a: "Süden", o: ["Norden", "Osten", "Westen"], e: "Erst nach Osten, dann nach Süden." },

  // ------------------------------------------------------------ 60 %
  { n: 31, p: 60, q: "Wie geht die Reihe weiter?", v: { grid: ["1 1 2 3 5 8 ?"] }, a: "13", e: "Jede Zahl ist die Summe der beiden davor: 5 + 8 = 13." },
  { n: 32, p: 60, q: "Welcher Buchstabe fehlt?", v: { grid: ["J F M A M ?", "J A S O N D"] }, a: "J", e: "Das sind die Anfangsbuchstaben der Monate. Nach dem Mai kommt der Juni." },
  { n: 33, p: 60, q: "Leo ist 8 Jahre alt, seine Schwester ist halb so alt. Wie alt ist sie, wenn Leo 20 ist?", a: "16", e: "Sie ist jetzt 4, also vier Jahre jünger. Das bleibt immer so." },
  { n: 34, p: 60, q: "Welches Wort sieht auch im Spiegel genauso aus, wenn man es so groß schreibt?", v: { lines: ["ANNA", "EMMA", "OTTO", "HANNES"] }, a: "Otto", o: ["Anna", "Emma", "Hannes"], e: "O und T sind links und rechts gleich. Das N wäre verkehrt herum, das E auch." },
  { n: 35, p: 60, q: "Bei diesem europäischen Land wurden alle Selbstlaute (A, E, I, O, U) weggelassen. Welches ist es?", v: { grid: ["T L N"] }, a: "Italien", e: "I-T-A-L-I-E-N ohne I, A und E: T-L-N." },
  { n: 36, p: 60, q: "Wie geht die Reihe weiter?", v: { grid: ["1 3 6 10 ?"] }, a: "15", e: "Es kommen 2, dann 3, dann 4 und dann 5 dazu." },
  { n: 37, p: 60, q: "Welche Rechenzeichen machen die Rechnung richtig?", v: { grid: ["7 ? 3 ? 2 = 8"] }, a: "+ und −", o: ["− und +", "× und −", "+ und +"], e: "7 + 3 = 10, und 10 − 2 = 8." },
  { n: 38, p: 60, q: "Vorgestern war Dienstag. Welcher Tag ist übermorgen?", a: "Samstag", o: ["Donnerstag", "Freitag", "Sonntag"], e: "Heute ist Donnerstag, in zwei Tagen also Samstag." },
  { n: 39, p: 60, q: "A ist 1, B ist 2, C ist 3 und so weiter. Wie viel ergeben die Buchstaben zusammen?", v: { grid: ["D A C H"] }, a: "16", e: "D = 4, A = 1, C = 3, H = 8, zusammen 16." },
  { n: 40, p: 60, q: "Welche Zahl gehört zum Fragezeichen?", v: { grid: ["2 4 6", "3 6 9", "4 8 ?"] }, a: "12", e: "In der ersten Zeile geht es in Zweierschritten, dann in Dreier-, dann in Viererschritten." },
];
