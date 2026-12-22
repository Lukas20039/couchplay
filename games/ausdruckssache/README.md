# @couchplay/game-ausdruckssache – „Ausdruckssache“

Begriffe erklären, zeichnen oder stumm vorspielen, 3–8 Spieler, alle im selben Zimmer. Ablauf: `intro` (11 s) → je
Auftritt `choose` (12 s) → `ready` (4 s) → `play` (Zugzeit) → `summary` (9 s) → … → `final` (10 s) → `ctx.end`.
Überspringbar (`skippable`) sind nur Zusammenfassung und Finale – das Intro nicht, weil die Handys darin ihre
gespielten Begriffe melden.

- **Teams** (ab 4 Personen, Setting `mode`): zufällig und gleichmäßig ausgelost („Team Loge“/„Team Balkon“). Auftritte
  laufen paarweise: je Paar tritt jedes Team einmal auf, beide mit derselben Art. Bei ungerader Zahl treten beide Teams
  gleich oft auf, im kleineren ist dann jemand öfter dran.
- **Jeder gegen jeden** (immer bei 3 Personen): Der Darsteller tippt nach „Erraten!“ an, wer es wusste; beide bekommen
  die Punkte. Hier gibt es keinen Aufpasser, weil er den Begriff kennen müsste und nicht mitraten könnte.
- **Auftritt:** Der Darsteller wählt Schwierigkeit 1/2/3 (ohne Wahl: 1), jeder erratene Begriff bringt so viele Punkte.
  „Weiter“ geht dreimal. Beim Zeichnen beginnt mit jedem Begriff ein neues Blatt.
- **Aufpasser** (Teams, Erklären): Ein verbundener Gegner sieht Begriff und verbotene Wörter. „Verboten gesagt!“
  verwirft den laufenden Begriff; einen eben gewerteten kann er noch 6 s lang beanstanden (Punkte wieder weg).
- **Finale** (letztes Paar bzw. letzte Runde): Wer führt, beginnt, wer zurückliegt, tritt zuletzt auf. Je Punkt Rückstand
  gibt es 1 s mehr Zeit (höchstens 20 s), alle Punkte zählen doppelt. Weil die Zahl der Begriffe offen ist, kann die
  letzte Seite immer noch gewinnen. Spielt jeder gegen jeden nur eine Runde, gilt die Reihenfolge samt Extra-Zeit, aber
  keine Verdopplung (sie beträfe alle Auftritte gleich).
- **Verlassen/Reconnect:** Geht der Darsteller vor dem Auftritt, springt sein Team ein; währenddessen endet der Auftritt,
  die Punkte bleiben. Ein Team mit nur einer Person bekommt Verstärkung aus dem größeren (ab 3 Leuten); geht das nicht,
  spielen alle einzeln mit dem Stand ihres Teams eine Finalrunde. Unter 3 Personen: Finale.
- **Eingaben** tragen die Begriffsnummer `n`; Doppeltipps und Striche vom vorigen Blatt verfallen dadurch.
- **Anzeige:** Punktestand als kleine Bühnen, deren Vorhang sich mit den Punkten öffnet (`curtainOpen`). Der laufende
  Begriff steht nur in den Ansichten von Darsteller und Aufpasser, übersprungene erscheinen erst in der Zusammenfassung.
- **Begriffe** (`src/data/terms/*.ts`): eine Zeile je Begriff, Format in `src/data/schema.ts`. Neue Zeilen nur anhängen
  (die ID ist die Zeilennummer). `test/data.test.ts` prüft Mengen, Doppelte und eine Sperrliste nur in Deutschland
  üblicher Wörter und Marken. Gedächtnis je Handy: `src/seen.ts`, `couchplay.ausdruckssache.seen`.
- Vorschau: `npx vite --config games/ausdruckssache/preview/vite.config.ts` →
  `http://127.0.0.1:5224/?scene=tv-explain&n=8&mode=solo`; Screenshots: `node games/ausdruckssache/preview/shots.mjs`.
