# @couchplay/game-kritzelpost – „Kritzelpost“

Stille Post mit Stift, 3–8 Spieler. Ablauf: `intro` (9 s) → `work` je Station → je Brief `deliver` → `vote` (20 s) →
`stamps` (5 s) → `final` (9 s) → `ctx.end`. Überspringbar sind nur Intro, Zustellung, Auszählung und Finale.

- **Weiterreichen:** Alle Briefe laufen gleichzeitig im selben zufälligen Kreis. Station 0 schreiben, danach abwechselnd
  zeichnen und beschreiben; Stationen = `min(Einstellung, Spielerzahl)`. So bearbeitet niemand einen Brief zweimal.
  Jedes Handy bekommt nur die unmittelbar vorige Station, der TV zeigt Inhalte erst bei der Zustellung.
- **Zeit:** Der Server wartet nach dem angezeigten Ende noch 1,5 s (`graceMs`); in dieser Zeit wirft das Handy den Entwurf
  automatisch ein. Zeichnungen liegen ohnehin laufend am Server. Weiter geht es, sobald alle Verbundenen fertig sind.
- **Nichts abgegeben:** Fehlt ein Text, schreibt das Postamt einen Satz (`src/server/ideas.ts`), fehlt eine Zeichnung,
  bleibt das Blatt leer. Beides kann keine Stempel bekommen (`missing`).
- **Punkte:** Je Brief ein Stempel pro Person für den besten fremden Beitrag, 1 Stempel = 1 Punkt. Der Zwischenstand der
  Abstimmung bleibt geheim.
- **Zeichnen:** Zeichenfläche und Renderer stammen aus „Zeichnen & Raten“ (Spiele importieren einander nicht). Grenzen
  sind niedriger (4000 Punkte, 15 Füllungen), weil der TV bis zu vier Zeichnungen auf einmal bekommt; er rendert jede nur einmal.
- Vorschau: `npx vite --config games/kritzelpost/preview/vite.config.ts` → `http://127.0.0.1:5220/?scene=tv-vote&n=8`;
  Screenshots: `node games/kritzelpost/preview/shots.mjs`.
