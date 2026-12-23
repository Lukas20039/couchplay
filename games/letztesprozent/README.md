# Das letzte Prozent (`games/letztesprozent`)

Logikquiz auf einer Leiter: Die Rätsel werden immer schwerer, von „schaffen 90 von 100“ bis „schafft einer von 100“.

## Ablauf (Server, `src/server/index.ts`)

`intro → (step → question → reveal)×Stufen → final → ctx.end()`

- **step**: Ansage der Stufe. Leitern: 8, 11 oder 15 Stufen (`LADDERS` in `src/constants.ts`).
- **question**: Alle lösen dasselbe Rätsel, antippen oder eintippen. Endet vorzeitig, wenn alle Verbundenen fertig sind.
  Ab 20 % gibt es die Hälfte mehr Zeit.
- **reveal**: Lösung mit Erklärung, dazu wer es geschafft hat.

## Punkte, Leben, Topf

- Richtig: 100 minus Prozent (90 % → 10 Punkte, 1 % → 99).
- Falsch oder keine Antwort: ein Leben weg und 50 Punkte in den Topf. Wer getrennt war, verliert nichts.
- Ohne Leben spielt man weiter, aber nur für halbe Punkte.
- Joker: ab 50 %, einmal, nicht beim letzten Prozent. Rätsel auslassen, ohne ein Leben zu verlieren.
- Wer mit Leben das letzte Prozent löst, bekommt den Topf (mehrere teilen). Schafft es niemand, verfällt er.

## Rätsel (`src/data/questions/*.ts`)

152 Rätsel, mindestens 10 je Stufe, Format siehe `src/data/schema.ts`. Die Nummer `n` ist die feste ID: nie neu vergeben.
**Die Prozentwerte sind geschätzt**, nicht durch eine Umfrage erhoben. Erweist sich ein Rätsel als leichter oder
schwerer, einfach `p` ändern. Mit `v` bekommt ein Rätsel ein Bild: Raster, Textzeilen oder eine Linienzeichnung.

Getippte Antworten prüft `src/server/check.ts`: Groß/klein und Artikel egal, Zahlen auch als Wort. Tippfehler gelten
nicht, weil bei Buchstabenrätseln „fast richtig“ oft eine andere Lösung wäre.

## Vorschau

```
npx vite --config games/letztesprozent/preview/vite.config.ts    # http://127.0.0.1:5227/?scene=tv-question&id=lp-058
node games/letztesprozent/preview/shots.mjs                      # Screenshots nach .jait/shots/, prüft jedes Rätsel auf Überlauf
```
