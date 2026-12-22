# Drüber oder drunter (`games/drueberdrunter`)

Am TV steht ein Eintrag mit bekanntem Wert, der nächste steckt verdeckt in der Liftkabine. Alle tippen
gleichzeitig am Handy: liegt er drüber oder drunter? Dann zählt der Wert hoch und der Lift fährt hinauf oder
hinunter. Der aufgedeckte Eintrag wird zum neuen bekannten Wert.

## Ablauf (Server, `src/server/index.ts`)

`intro → (topic → (tip → reveal)×Vergleiche → standings)* → final → ctx.end()`

- **intro**: nicht überspringbar, die Handys melden ihre schon gespielten Themen (`src/seen.ts`).
- **tip** (Bedenkzeit aus den Settings): ein Tipp ist sofort fix. Endet vorzeitig, wenn alle verbundenen
  Spieler getippt haben. Der verdeckte Wert steht erst in den Zuständen der Phase `reveal`.
- **topic / reveal / standings / final**: überspringbare Wartezeiten.

## Punkte (`src/scoring.ts`)

- Richtig: 100. Serie: je weiterem Treffer in Folge +20 Bonus, höchstens +100. Die Serie beginnt jede Runde neu.
- „Verdoppeln“ einmal je Runde vor dem Tippen: richtig zählt doppelt (samt Bonus), falsch −100, nie unter 0.
- Kein Tipp: 0 Punkte, Serie zu Ende.

## Kette (`src/server/chain.ts`)

Benachbarte Werte unterscheiden sich um mindestens 4 % bzw. 3 Jahre. Die Schwierigkeit steuert der Rangabstand
im Thema: anfangs rund die Hälfte des Themas, am Ende nur wenige Plätze.

## Themen (`src/data/sets/*.ts`)

49 Themen in 8 Gruppen mit je mindestens 14 Einträgen, Format siehe `src/data/schema.ts`. Quelle und Stand
stehen als Kommentar über jedem Thema. Einwohnerzahlen veralten: Stand 2025/26, bei Bedarf aktualisieren.

## Preview

```
npx vite --config games/drueberdrunter/preview/vite.config.ts     # http://127.0.0.1:5222/?scene=tv-count-8&live=1
node games/drueberdrunter/preview/shots.mjs                       # Screenshots nach .jait/shots/
```
