# Zweifelmünze (`games/zweifelmuenze`)

Alle beantworten dieselbe Frage, eine Antwort bleibt verdeckt. Die anderen entscheiden: glauben oder eine Münze setzen.

## Ablauf (Server, `src/server/index.ts`)

`intro → (answer → [pick] → draw → doubt → flip → result)×Runden → final → ctx.end()`

- **answer**: Antwort tippen oder „Weiß ich nicht“. Endet vorzeitig, wenn alle Verbundenen fertig sind.
- **pick**: nur bei „Jemand wählt aus“. Reihum wählt eine Person (nie sich selbst) oder drückt „Zufall“. Nach
  15 s oder bei Verbindungsverlust wird ausgelost. Bleibt nur eine Person zur Wahl, wird abgewechselt.
- **draw**: Der TV zeigt, wen es trifft. In Frage kommen alle, die geantwortet oder gepasst haben. Der Zufall ist
  gewichtet: Wer schon öfter verdeckt war, kommt seltener dran, ist aber nie ausgeschlossen.
- **doubt**: Die anderen Antworten liegen offen (ohne Wertung). Wer nicht entscheidet, glaubt. Getrennte zählen nicht.
- **flip / result**: Karte umdrehen, dann Lösung und Münzen.

## Münzen (`COINS` in `src/constants.ts`)

- Eigene Antwort richtig: +2.
- Zu Recht gezweifelt: +1. Zu Unrecht: −1, die Münze bekommt die verdeckte Person.
- Falsche verdeckte Antwort: +1 je Person, die sie geglaubt hat.
- Wer mit 0 Münzen in eine Runde geht, bekommt eine geschenkt.

## Fragen (`src/data/questions/*.ts`)

240 Fragen, 30 je Kategorie, Format siehe `src/data/schema.ts`. Neue Fragen nur anhängen, die ID ist die Zeilennummer.
Prüfung in `src/server/check.ts`: Schreibweise und kleine Tippfehler egal, Zahlen auch als Wort.

## Vorschau

```
npx vite --config games/zweifelmuenze/preview/vite.config.ts     # http://127.0.0.1:5226/?scene=tv-doubt-8
node games/zweifelmuenze/preview/shots.mjs                       # Screenshots nach .jait/shots/
```
