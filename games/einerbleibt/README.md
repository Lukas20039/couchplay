# Einer bleibt übrig (`einerbleibt`)

Server-authoritatives Partyspiel für 2–8 Personen: Alle sitzen im Sesselkreis und zählen reihum auf, was zur Kategorie
passt. Wem nichts mehr einfällt, der verliert Leben und am Ende den Sessel. Der TV zeigt Kreis, Uhr und alle genannten
Antworten, getippt wird am Handy.

## Ablauf

`intro → (category → (turn → beat)* → roundEnd)* → final`

| Phase | Inhalt | überspringbar |
|---|---|---|
| `intro` | Regeln; die Handys melden inzwischen ihre schon gespielten Kategorien | nein |
| `category` | Kategorie und wer beginnt (jede Runde jemand anderer) | ja |
| `turn` | Eine Person tippt | nein |
| `beat` | kurze Pause mit dem Ergebnis des Zugs | nein |
| `roundEnd` | Punkte, bis zu 12 nicht genannte Einträge | ja |
| `final` | Podium und Auszeichnungen | ja |

- **Zug**: Falsche, mehrdeutige oder schon genannte Antworten kosten nur Zeit, man darf gleich nochmal. Zeit um oder
  „Mir fällt nichts ein“ kostet ein Leben. Ohne Leben ist der Sessel weg, und man setzt bis zur nächsten Runde aus.
- **Zugzeit**: je vollem Umlauf 1 s kürzer, aber nie unter 60 % der Einstellung und nie unter 8 s.
- **Joker „weitergeben“**: einmal pro Spiel den eigenen Zug an eine beliebige sitzende Person abgeben. Sie bekommt die
  volle Zeit, darf nicht erneut weitergeben und kassiert für die richtige Antwort Konter-Punkte; scheitert sie, verliert
  sie das Leben. Danach geht es nach der weitergebenden Person weiter.
- **Rundenende**: Nur noch eine Person sitzt, oder die Liste ist komplett – dann gewinnen alle, die noch sitzen.

## Punkte

Am Rundenende bekommt jede Person

- **10** für jede Person, die vor ihr ausgeschieden ist,
- **+20**, wenn sie noch sitzt,
- **+10** je Konter (auch wenn sie später ausscheidet).

Beispiel zu viert ohne Konter: 0 / 10 / 20 / 50. Wer das Spiel verlässt, behält die Punkte früherer Runden.

## Einstellungen (`manifest.json`)

`groups` (9 Themen), `level` (leicht = Stufe 1, knifflig = Stufe 2–3, gemischt = alle), `rounds` 2–8 (Standard 4),
`lives` 1–3 (2), `turnSeconds` 10–30 (20).

## Eingaben (`game.input.data`, Schema `src/server/input.ts`)

| `type` | Felder | wann |
|---|---|---|
| `answer` | `turn`, `text` (roh ≤ 200, ausgewertet ≤ 60 Zeichen) | eigener Zug |
| `pass` | `turn`, `to` | eigener Zug, Joker vorhanden, Zug nicht selbst weitergegeben |
| `giveup` | `turn` | eigener Zug |
| `seen` | `ids` (`{ oes: [1, 4] }`) | jederzeit, sinnvoll im Intro |

`turn` ist die Nummer des Zugs: Verspätete Eingaben treffen nie den nächsten Zug. Die Antwortliste verlässt den Server
nicht; TV und Handys sehen nur Genanntes und die Zahl der offenen Einträge, nicht Genanntes erst am Rundenende am TV.

**Verbindung**: Wer im eigenen Zug nicht verbunden ist, hat noch 6 s; bei Rückkehr gilt wieder das ursprüngliche Ende.
Wer geht, zählt als ausgeschieden. Mit weniger als zwei Personen endet das Spiel nach der laufenden Runde.

## Kategorien (`src/data/categories/`)

95 Kategorien: Österreich 13, Länder & Städte 14, Tiere & Natur 10, Wissen & Technik 8, Essen & Trinken 9, Sport 10,
Musik & Kultur 10, Geschichte 9, Alltag & Sprache 12.

- Eine Zeile pro Liste: `Eintrag=andere Schreibweise=…; nächster Eintrag`. Angezeigt wird die erste Schreibweise,
  österreichisch; deutsche Varianten zählen als Antwort (`Paradeiser=Tomate`).
- `extra`: gilt als Antwort, fehlt aber nicht, wenn sie niemand nennt (Grenzfälle wie Kosovo bei „Länder in Europa“).
- Abgeschlossene Listen haben in `test/data.test.ts` eine Soll-Anzahl. Offene Listen (Tiere, Obst, Berufe …) sind breit
  angelegt, können aber nie vollständig sein.
- **Stand veränderlicher Fakten: Dezember 2026** (EU, Eurozone, Regierungsämter, Titelträger, Nobelpreise). Beim
  Aktualisieren auch den `hint` der Kategorie anpassen.
- Mit Quelle abgeglichen (Wikipedia, Websuche): österreichische Städte, Sternbilder, Literaturnobelpreis,
  Fußball-Weltmeister, Eurozone. Die übrigen Listen stammen aus Allgemeinwissen und wurden nur auf Anzahl und
  Doppelte geprüft.

### Prüfung (`src/server/check.ts`)

Groß-/Kleinschreibung, Umlaute (`ä`/`ae`/`a`), Akzente, Artikel und Satzzeichen sind egal. Kurzformen (Nachname, „Krems“,
„St.“/„Sankt“) und Mehrzahl gelten. Tippfehler: 1 ab 5, 2 ab 9 Zeichen, aber nur, wenn genau ein Eintrag am nächsten liegt
und das Getippte nicht selbst ein Eintrag einer anderen Liste ist („Island“ ist kein vertipptes „Irland“). Passt eine
Eingabe auf mehrere Einträge, fragt das Spiel nach, statt zu raten.

## Entwicklung

- Tests: `npx vitest run` im Paketordner.
- Vorschau: `npx vite --config preview/vite.config.ts` im Paketordner (Port 5221), Szenen per `?scene=…`
  (`preview/main.tsx`). Screenshots mit Layoutprüfung: `node games/einerbleibt/preview/shots.mjs` im Repo-Root →
  `.jait/shots/einerbleibt-*.png`.
