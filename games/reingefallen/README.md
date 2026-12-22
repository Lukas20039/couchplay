# Reingefallen! (`games/reingefallen`)

Eine schnelle Folge kleiner Aufgaben mit Haken. Die Anweisung steht am TV und am Handy, gelöst wird am Handy,
jeder für sich und alle gleichzeitig. Wer hudelt, sitzt in der Falle. 1–8 Spieler.

## Ablauf (Server, `src/server/index.ts`)

`intro → (ready → [watch] → play → reveal → [standings])* → final → ctx.end()`

- **ready**: kurze Ansage des Aufgabentyps, nicht überspringbar (fängt zu spätes Tippen der vorigen Aufgabe ab).
- **watch**: nur bei „Kurz gesehen“ – die Dinge sind danach aus dem TV-Zustand verschwunden.
- **play**: endet mit der Zeit oder sobald alle Verbundenen abgegeben haben. Ein abgegebener Tipp ist fix.
  Aufgaben, bei denen Nichtstun richtig sein kann (`QUIET_KINDS`), laufen immer bis zum Ende, und der TV zeigt
  nicht, wer gedrückt hat.
- **reveal / standings / final**: überspringbare Wartezeiten; Zwischenstand alle 5 Aufgaben.

Lösung, Erklärung und Ergebnis stehen nur in den Zuständen der Phase `reveal`. Beim Licht kennt nur der Server den
Zeitpunkt von Grün; verschickt wird immer nur das aktuelle Licht.

## Punkte

| Ergebnis | Punkte |
|---|---|
| richtig | 100 + Tempobonus 0–50 |
| richtig durch Nichtstun | 100 + 25 fix |
| reingefallen | −25, nie unter 0 (Setting „Abzug“ aus: 0) |
| nichts getan / zu spät | 0 |

Die ersten 20 % der Zeit plus 0,4 s kosten keinen Tempobonus, nach dem angezeigten Ende zählen Eingaben noch 0,5 s.
Die letzte Aufgabe hat 68 % der Zeit der ersten. Titel im Finale: „Fallen-Stammgast“ (am öftesten
reingefallen), „Flinkster Finger“, „Kühler Kopf“ (längste Serie).

## Aufgaben

15 Typen (`KIND_IDS`). 14 davon erzeugt `src/server/tasks.ts` per `ctx.rng` aus Zahlen und den Bausteinen in
`src/data/pools.ts`; rund ein Drittel der Partie sind Fangfragen aus `src/data/questions/*.ts`.

Eine Fangfrage ist eine Zeile `[id, Frage, richtig, [falsch, falsch, (falsch)], Erklärung]`; gemischt wird im Spiel. IDs
nie neu vergeben: Die Handys merken sich gesehene Fragen (`src/seen.ts`), bevorzugt werden solche, die niemand kennt.

`test/solver.ts` löst jede Aufgabe nur aus dem öffentlichen Zustand. Die Tests vergleichen das mit der Lösung des
Servers – neue Typen brauchen dort eine eigene Regel.

Farben haben immer zusätzlich Name und feste Form (`COLOR_SHAPE`), das Licht trägt seinen Namen.

## Preview

```
npx vite --config games/reingefallen/preview/vite.config.ts   # http://127.0.0.1:5223/?scene=tv-reveal-farbe&n=8&seed=11
node games/reingefallen/preview/shots.mjs                     # Screenshots nach .jait/shots/, prüft auf Überlauf
```
