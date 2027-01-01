# Blackjack (`games/blackjack`)

1–8 Personen spielen am selben Tisch gegen den Dealer. Nur Spielchips, kein Geld.

## Ablauf (Server, `src/server/index.ts`)

`intro → (bet → deal → play → dealer → result)×Runden → final → ctx.end()`

- **bet**: Alle setzen gleichzeitig. Wer nichts setzt, setzt aus. Setzt niemand, folgt die nächste Runde.
- **deal**: Zwei Karten für alle. Hat der Dealer einen Blackjack, wird sofort aufgedeckt.
- **play**: Alle entscheiden gleichzeitig. Wer zu lange braucht, hält; nach jeder eigenen Entscheidung bleiben
  mindestens 10 Sekunden.
- **dealer**: Karte für Karte, aber nur, wenn noch eine Hand auf ihn wartet.

## Regeln

- 6 Pakete, neu gemischt, sobald weniger als ein Viertel übrig ist.
- Der Dealer zieht bis 16 und hält auf jeder 17.
- Blackjack zahlt 3:2, sonst 1:1, bei Gleichstand gibt es den Einsatz zurück.
- Verdoppeln mit den ersten zwei Karten, auch nach dem Teilen. Teilen einmal je Runde, bei gleichem Kartenwert.
- Geteilte Asse bekommen je eine Karte; 21 nach dem Teilen ist kein Blackjack.
- Keine Versicherung, kein Aufgeben.
- Wer den Mindesteinsatz (10) nicht mehr hat, bekommt 100 Chips vom Haus.

Die verdeckte Karte steht in keinem Zustand, bevor der Dealer sie umdreht.

## Grafik

Alles als SVG im Code: Karten (`src/ui/card.tsx`), Jetons (`src/ui/chip.tsx`), Croupier (`src/tv/croupier.tsx`).

## Vorschau

```
npx vite --config games/blackjack/preview/vite.config.ts    # http://127.0.0.1:5228/?scene=tv-play-8 (alle Karten: ?scene=cards)
node games/blackjack/preview/shots.mjs                      # Screenshots nach .jait/shots/, prüft auf Überlauf
```
