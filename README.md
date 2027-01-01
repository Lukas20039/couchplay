# CouchPlay

[![CI](https://github.com/Lukas20039/couchplay/actions/workflows/ci.yml/badge.svg)](https://github.com/Lukas20039/couchplay/actions/workflows/ci.yml)
[![Docker](https://github.com/Lukas20039/couchplay/actions/workflows/docker.yml/badge.svg)](https://github.com/Lukas20039/couchplay/actions/workflows/docker.yml)
[![APK](https://github.com/Lukas20039/couchplay/actions/workflows/apk.yml/badge.svg)](https://github.com/Lukas20039/couchplay/actions/workflows/apk.yml)
[![Lizenz: MIT](https://img.shields.io/badge/Lizenz-MIT-blue.svg)](LICENSE)

**Der Fernseher ist die Spielkonsole, die Smartphones sind die Controller.**
Partyspiele für 1–8 Personen auf dem Android TV, gesteuert mit dem eigenen Handy,
ganz ohne App-Installation am Handy. Vorbild: Netflix Games und Jackbox.

![Quiz-Demo im Android-TV-Emulator](docs/screenshots/demo-quiz.gif)

## So funktioniert's

1. **TV-App starten** – oder ohne Fernseher `/host` im Browser öffnen. Der große Bildschirm zeigt einen
   6-stelligen Code und einen QR-Code.
2. **Handy beitreten.** QR-Code scannen (Kamera-App oder direkt in der PWA) oder den Code eintippen,
   Namen und Avatar wählen. Läuft im Browser auf iPhone und Android und lässt sich als PWA
   auf den Home-Bildschirm legen.
3. **Spielen.** Wer zuerst beitritt, ist Host und wählt Spiel und Einstellungen –
   am Handy oder mit der TV-Fernbedienung. Der Host kann am Handy Mitspieler entfernen und die
   Host-Rolle weitergeben, auch mitten im Spiel.

| TV: Lobby mit Code und QR | Handy: Beitreten |
|---|---|
| ![TV-Lobby](docs/screenshots/tv-lobby.png) | <img src="docs/screenshots/phone-join.png" width="220" alt="Beitreten am Handy"> <img src="docs/screenshots/phone-profile.png" width="220" alt="Name und Avatar"> |

## Spiele

### 🧠 Allgemeinwissen-Quiz · 1–8 Spieler

Rund 1 570 deutsche Fragen in 8 Kategorien (je ca. 195, leicht bis schwer). Jedes Handy merkt sich,
welche Fragen es schon gesehen hat – gestellt werden bevorzugt Fragen, die noch keiner der Mitspieler
kennt, auch über Räume und Server-Neustarts hinweg. Frage und Countdown am TV, vier farbige Antworttasten am
Handy – Farbe **und** Form, damit es auch bei Farbenblindheit funktioniert. Wer schneller
richtig antwortet, bekommt mehr Punkte. Nach jeder Frage Auflösung und Zwischenstand,
am Ende ein Podium.

| Frage am TV | Auflösung am TV | Handy |
|---|---|---|
| ![Quizfrage](docs/screenshots/tv-quiz-question.png) | ![Auflösung](docs/screenshots/tv-quiz-reveal.png) | <img src="docs/screenshots/phone-quiz.png" width="180" alt="Antworttasten"> <img src="docs/screenshots/phone-quiz-correct.png" width="180" alt="Richtig beantwortet"> |

### 🎰 Alles oder nichts · 1–8 Spieler

Knifflige Fragen mit vier Antworten, die alle richtig sein könnten – „Wie schreibt man …?“, Fremdwörter,
Geografie, Geschichte und mehr. Alle tippen geheim eine Antwort oder enthalten sich. Dann rast am TV ein
Lauflicht über die Antworten, wird langsamer, zögert – und streicht eine falsche. Wessen Antwort noch steht,
entscheidet am Handy: **aussteigen** und +1 (nach der zweiten Runde +2) sichern oder **weiterzocken**. Wer bis
zum Schluss durchhält, bekommt +3 (als Einziger +1 Bonus); fliegt die eigene Antwort raus, gibt es −1, −2
oder −3. Rund 1 560 Fragen in 8 Kategorien, Wiederholungsschutz je Handy wie beim Quiz.

| Elimination am TV | Handy |
|---|---|
| ![Alles oder nichts am TV](docs/screenshots/tv-allesodernichts.png) | <img src="docs/screenshots/phone-allesodernichts.png" width="220" alt="Aussteigen oder weiter am Handy"> |

### 🪤 Reingefallen! · 1–8 Spieler

Schnelle Aufgaben mit Haken: „Drück einen Knopf, der weder Violett noch Grün ist“, „Drück nur, wenn das stimmt“,
Fangfragen, Ampeln und Zahlenreihen. Alle lösen dieselbe Aufgabe gleichzeitig am Handy, und die Zeit wird immer
knapper. Wer genau liest und flott ist, bekommt bis zu 150 Punkte, wer hudelt, sitzt in der Falle und verliert 25.
15 Aufgabentypen und 214 Fangfragen, am Ende gibt es Titel wie „Fallen-Stammgast“.

| Aufgabe am TV | Handy |
|---|---|
| ![Reingefallen! am TV](docs/screenshots/tv-reingefallen.png) | <img src="docs/screenshots/phone-reingefallen.png" width="220" alt="Farbe drücken am Handy"> |

### 💡 Das letzte Prozent · 1–8 Spieler

Das 1-%-Logikquiz: Die Rätsel beginnen kinderleicht („schaffen 90 von 100“) und werden immer schwerer, bis zu dem
einen, das nur einer von 100 schafft. Je schwerer, desto mehr Punkte. Falsch kostet ein Leben und füllt den Topf, ohne
Leben spielt man für halbe Punkte weiter. Ab 50 % darf jeder einmal den Joker ziehen. Wer mit Leben das letzte
Prozent löst, räumt den Topf ab. 152 Rätsel mit Erklärung zu jeder Lösung, in drei Längen; die Prozentwerte sind
geschätzt. Schon gestellte Rätsel merkt sich jedes Handy.

| Rätsel am TV | Handy |
|---|---|
| ![Das letzte Prozent am TV](docs/screenshots/tv-letztesprozent.png) | <img src="docs/screenshots/phone-letztesprozent.png" width="220" alt="Rätsel lösen am Handy"> |

### 🃏 Blackjack · 1–8 Spieler

Alle gemeinsam gegen den Dealer: Am Handy Chips setzen, zwei Karten bekommen und möglichst nah an 21 kommen. Alle
entscheiden gleichzeitig (Karte, Halten, Verdoppeln oder ein Paar teilen), danach deckt der Dealer am Fernseher auf und
zieht bis 17. Blackjack zahlt 3 zu 2. Wer pleite ist, bekommt Chips vom Haus und spielt weiter, am Ende gewinnt, wer
die meisten hat. Gespielt wird nur um Spielchips, nicht um Geld.

| Tisch am TV | Handy |
|---|---|
| ![Blackjack am TV](docs/screenshots/tv-blackjack.png) | <img src="docs/screenshots/phone-blackjack.png" width="220" alt="Eigene Hand am Handy"> |

### 💬 Wie gut kennst du mich? · 2–8 Spieler

Das Kennenlernspiel: Reihum ist eine Person dran und beantwortet am Handy ehrlich eine Frage über sich –
„Wie mag Anna Pommes am liebsten?“ –, alle anderen raten gleichzeitig, was sie gewählt hat. Richtig
geraten bringt 100 Punkte, die Person selbst bekommt 50 für jeden, der sie richtig einschätzt. 640 Fragen
in 8 Kategorien (Alltag, Essen & Trinken, Freizeit, Reisen, Persönlichkeit, Was wäre wenn …, Kindheit &
Erinnerungen, Entweder – oder); wie beim Quiz merkt sich jedes Handy, welche Fragen es schon hatte.

| TV | Handy |
|---|---|
| ![Wie gut kennst du mich? am TV](docs/screenshots/tv-kennstdu.png) | <img src="docs/screenshots/phone-kennstdu.png" width="220" alt="Raten am Handy"> |

### 🎨 Zeichnen & Raten · 2–8 Spieler

Reihum zeichnet eine Person am Handy einen Begriff (Auswahl aus drei), der Fernseher zeigt die Zeichnung
live. Alle anderen raten per Texteingabe – Tippfehler und Umlaute verzeiht der Vergleich, bei „knapp
daneben“ gibt es einen privaten Hinweis. Falsche Tipps fliegen als Sprechblasen über den TV, nach der
Hälfte der Zeit werden Buchstaben aufgedeckt. Wer schneller rät, bekommt mehr Punkte, der Zeichner
für jeden Treffer. 800 Begriffe in 8 Kategorien und drei Schwierigkeitsstufen.

| TV | Handy des Zeichners |
|---|---|
| ![Zeichnen & Raten am TV](docs/screenshots/tv-zeichnen.png) | <img src="docs/screenshots/phone-zeichnen.png" width="220" alt="Zeichnen am Handy"> |

### ✉️ Kritzelpost · 3–8 Spieler

Stille Post mit Stift: Alle schreiben einen Satz und reichen den Brief weiter. Wer ihn bekommt, zeichnet den
Satz, die nächste Person beschreibt nur die Zeichnung – und so weiter. Am Schluss stellt der Fernseher jeden
Brief Station für Station zu, und alle vergeben am Handy einen Stempel für den besten Beitrag. Wer die meisten
Stempel sammelt, gewinnt. Wem nichts einfällt, dem hilft das Postamt mit einer Idee.

| Zustellung am TV | Handy |
|---|---|
| ![Kritzelpost am TV](docs/screenshots/tv-kritzelpost.png) | <img src="docs/screenshots/phone-kritzelpost.png" width="220" alt="Satz zeichnen am Handy"> |

### 🎭 Ausdruckssache · 3–8 Spieler

Eine Person steht auf der Bühne und bringt den anderen in 60 Sekunden möglichst viele Begriffe bei: **erklären**,
ohne drei verbotene Wörter zu sagen, am Handy **zeichnen** oder stumm **vorspielen**. Je schwerer die gewählte Stufe,
desto mehr Punkte. Ab vier Personen spielen zwei Teams gegeneinander, und ein Aufpasser der Gegenseite meldet
verbotene Wörter; sonst spielt jeder gegen jeden. Im Finale zählt alles doppelt, wer hinten liegt, bekommt mehr Zeit.
Fast 1 170 Begriffe in 12 Kategorien, von der Almhütte bis zum Zwiebelturm.

| Zeichnen am TV | Handy |
|---|---|
| ![Ausdruckssache am TV](docs/screenshots/tv-ausdruckssache.png) | <img src="docs/screenshots/phone-ausdruckssache.png" width="220" alt="Begriff erklären am Handy"> |

### 🎯 Schätzen! · 1–8 Spieler

Schätzfragen mit Zahlenantwort – „Wie tief ist der Baikalsee?“, „In welchem Jahr begann der Erste
Weltkrieg?“. Alle tippen gleichzeitig über ein großes Ziffernfeld, wer am nächsten dran ist, gewinnt;
ein Volltreffer bringt Bonus. Die Auflösung am TV zeigt alle Tipps als Avatare auf einem Zahlenstrahl,
dann fährt die Lösung ein – dazu ein kurzer Fakt. 480 geprüfte Fragen in 8 Kategorien, getrennt vom
Allgemeinwissen-Quiz.

| Auflösung am TV | Handy |
|---|---|
| ![Schätzen am TV](docs/screenshots/tv-schaetzen.png) | <img src="docs/screenshots/phone-schaetzen.png" width="220" alt="Ziffernfeld am Handy"> |

### ↕️ Drüber oder drunter · 1–8 Spieler

Ein Wert ist bekannt, der nächste verdeckt: Liegt er drüber oder drunter? Alle tippen gleichzeitig am Handy, dann
fährt am TV der Lift hinauf oder hinunter, und der neue Wert wird zum nächsten Vergleich. Treffer in Folge bringen
Bonuspunkte, einmal pro Runde darf man verdoppeln. 49 Themen mit rund 810 Werten in 8 Kategorien – von Bergen und
Seen in Österreich bis zu Filmen und Kalorien.

| Vergleich am TV | Handy |
|---|---|
| ![Drüber oder drunter am TV](docs/screenshots/tv-drueberdrunter.png) | <img src="docs/screenshots/phone-drueberdrunter.png" width="220" alt="Drüber oder drunter tippen am Handy"> |

### 📊 Sortiert! · 1–8 Spieler

Bring 4–6 Dinge in die richtige Reihenfolge – nicht nur nach Jahreszahlen, sondern auch nach Preis,
Verkaufszahlen, Größe, Kalorien oder Tempo: „Welche Konsole wurde am häufigsten verkauft?“, „Was
kostet beim Monopoly am meisten?“. Am Handy tippt man die Karten der Reihe nach an. Punkte gibt es je
Karte am richtigen Platz, halbe für knapp daneben und einen Bonus für die perfekte Reihenfolge. Am TV
baut sich die Lösung mit allen Werten Karte für Karte auf. 150 Sets in 6 Kategorien: Zeitstrahl, Preise &
Kosten, Meistverkauft, Größe & Gewicht, Mengen & Zahlen, Tempo & Dauer.

| Auflösung am TV | Handy |
|---|---|
| ![Sortiert am TV](docs/screenshots/tv-sortiert.png) | <img src="docs/screenshots/phone-sortiert.png" width="220" alt="Karten sortieren am Handy"> |

### 🤥 Flunkern · 2–8 Spieler

Das Bluff-Spiel: Zu einer kuriosen Frage („Wie hieß Google ursprünglich?“) denkt sich jeder am Handy
eine glaubwürdige Lüge aus. Danach stehen alle Lügen und die Wahrheit gemischt da – wer die Wahrheit
findet, bekommt 500 Punkte, für jeden, der auf die eigene Lüge reinfällt, gibt es 250. Lügen, die zu nah
an der Wahrheit sind, lehnt das Spiel ab; bei wenigen Spielern füllen Hauslügen auf. Die Auflösung deckt
am TV Lüge für Lüge auf, wer wen reingelegt hat – die Wahrheit kommt zuletzt. Die letzte Runde zählt
doppelt. 240 geprüfte Fragen in 6 Kategorien.

| Auflösung am TV | Handy |
|---|---|
| ![Flunkern am TV](docs/screenshots/tv-flunkern.png) | <img src="docs/screenshots/phone-flunkern.png" width="220" alt="Lüge schreiben am Handy"> |

### 🪙 Zweifelmünze · 2–8 Spieler

Alle tippen ihre Antwort auf dieselbe Frage, aber eine Antwort bleibt verdeckt: per Zufall, reihum, oder jemand
sucht aus, wen es trifft. Weiß die Person es wirklich, oder blufft sie? Wer ihr nicht glaubt, setzt eine Münze: War die
Antwort falsch, gibt es eine dazu, sonst gehört die Münze der verdeckten Person. Wer mit einer falschen Antwort
durchkommt, kassiert fürs Bluffen. Am Ende gewinnt, wer die meisten Münzen hat. 240 Fragen in 8 Kategorien,
kleine Tippfehler zählen nicht.

| Verdeckte Antwort am TV | Handy |
|---|---|
| ![Zweifelmünze am TV](docs/screenshots/tv-zweifelmuenze.png) | <img src="docs/screenshots/phone-zweifelmuenze.png" width="220" alt="Glauben oder zweifeln am Handy"> |

### 🙋 Wer würde eher …? · 3–8 Spieler

Der lockere Einstieg in den Abend: „Wer würde eher eine Nacht im Baumarkt verbringen?“ Alle stimmen am
Handy für einen Mitspieler (auch sich selbst), der TV zählt die Stimmen aus und krönt den Gewinner.
Punkte bekommt, wer mit der Mehrheit lag – also die Gruppe gut einschätzt. Im Finale bekommt jeder
seinen Titel. Abstimmung offen oder anonym, 300 Aussagen in 6 Kategorien.

| Auflösung am TV | Handy |
|---|---|
| ![Wer würde eher am TV](docs/screenshots/tv-wuerdeeher.png) | <img src="docs/screenshots/phone-wuerdeeher.png" width="220" alt="Abstimmen am Handy"> |

### 🏙️ Stadt, Land, Fluss · 2–8 Spieler

Der Klassiker fürs Sofa: Am TV rattert die Walze, bis der Buchstabe steht – dann tippen alle am Handy
Stadt, Land, Fluss, Name, Beruf und Tier (oder „Essen & Trinken“, „Popkultur“ und „Quatsch“ mit Kategorien
wie „Ausrede fürs Zuspätkommen“). Wer alles hat, ruft „Stopp!“ – dann bleiben allen nur noch fünf Sekunden.
Danach wird gemeinsam geprüft: Falscher Anfangsbuchstabe fliegt automatisch raus, fragwürdige Antworten
streicht die Mehrheit per Daumen runter. Einzigartig 10 Punkte, doppelt 5, als Einziger in der Kategorie 20.

| Prüfung am TV | Handy |
|---|---|
| ![Stadt, Land, Fluss am TV](docs/screenshots/tv-stadtland.png) | <img src="docs/screenshots/phone-stadtland.png" width="220" alt="Antworten tippen am Handy"> |

### 🪑 Einer bleibt übrig · 2–8 Spieler

Reihum aufzählen, bis nur noch ein Sessel besetzt ist: Hauptstädte, Mehlspeisen, Wiener Bezirke, Hunderassen …
Wer dran ist, tippt am Handy einen Eintrag, der noch nicht gefallen ist. Falsches und Doppeltes kostet nur Zeit,
aber wer sie ablaufen lässt oder aufgibt, verliert ein Leben. Einmal pro Spiel gibt der Joker den Zug an jemand
anderen weiter. Tippfehler werden verziehen, und nach jeder Runde zeigt der TV, was noch möglich gewesen wäre.
95 Kategorien in 9 Themen.

| TV | Handy |
|---|---|
| ![Einer bleibt übrig am TV](docs/screenshots/tv-einerbleibt.png) | <img src="docs/screenshots/phone-einerbleibt.png" width="220" alt="Eintrag tippen am Handy"> |

### 🕵️ Wer ist der Spion? · 3–8 Spieler

Alle kennen das geheime Wort – nur einer nicht. Die Rollenkarte am Handy zeigt sich nur, solange man sie
hält. Reihum gibt jeder ein Hinweiswort, das am TV erscheint, dann zeigen alle gleichzeitig auf den
Verdächtigen (bei Gleichstand Stichwahl). Der enttarnte Spion darf noch das Wort raten und so trotzdem
gewinnen. Im Undercover-Modus bekommt der Spion ein ähnliches Wort und weiß selbst nicht, dass er es ist.
240 Wörter in 8 Kategorien.

| Auflösung am TV | Handy |
|---|---|
| ![Wer ist der Spion? am TV](docs/screenshots/tv-spion.png) | <img src="docs/screenshots/phone-spion.png" width="220" alt="Geheime Rollenkarte am Handy"> |

### ⭕ TicTacToe · 1–2 Spieler

Allein gegen den Computer (leicht, mittel oder unbesiegbar) oder zu zweit Handy gegen Handy,
mit Revanche und Serienstand. Der „unbesiegbare“ Computer spielt perfekt – getestet über alle
16 752 möglichen Spielverläufe.

| TV | Handy |
|---|---|
| ![TicTacToe am TV](docs/screenshots/tv-tictactoe.png) | <img src="docs/screenshots/phone-tictactoe.png" width="220" alt="TicTacToe am Handy"> |

### 🌻 Wortgarten · 1–8 Spieler

Gemütliches Wortsuch-Battle: Alle suchen gleichzeitig Wörter im selben Buchstabenraster und wischen
dafür am Handy über benachbarte Buchstaben – waagrecht, senkrecht und **schräg**. Lange Wörter,
Goldfelder und schnelle Serien (Combo) bringen Multiplikatoren, Wörter, die sonst niemand gefunden hat,
zählen doppelt. Am TV wächst dabei für jedes Wort eine Blume im eigenen Beet, die Wörter bleiben bis zur
Ernte geheim. Mit jedem Spiel wächst der Garten und schaltet nach und nach Tipps, 5 × 5- und 6 × 6-Raster,
Goldfelder sowie Blitz- und Langwort-Modus frei. Rund 410 000 deutsche Wortformen
([LanguageTool](https://github.com/languagetool-org/german-pos-dict), CC BY-SA 4.0).

| TV | Handy |
|---|---|
| ![Wortgarten am TV](docs/screenshots/tv-wortgarten.png) | <img src="docs/screenshots/phone-wortgarten.png" width="220" alt="Wortgarten am Handy"> |

### 🚢 Schiffe versenken · 1–2 Spieler

Der Klassiker, wie gemacht für CouchPlay: Jeder stellt seine Flotte **geheim am Handy** auf (antippen,
verschieben, drehen oder zufällig verteilen), dann wird abwechselnd gefeuert. Am TV sehen alle beide
Gewässer mit Treffern, Wasser und versenkten Schiffen – die Flotten selbst erst, wenn sie versenkt sind
oder das Spiel entschieden ist. Allein gegen den Computer (leicht, mittel oder schwer – der schwere
rechnet mit einer Wahrscheinlichkeitskarte) oder zu zweit, mit Revanche und Serienstand. Einstellbar:
klassische (5 Schiffe) oder große Flotte (10 Schiffe), Zusatzschuss nach Treffer und ob sich Schiffe berühren dürfen.

| TV | Handy |
|---|---|
| ![Schiffe versenken am TV](docs/screenshots/tv-schiffe.png) | <img src="docs/screenshots/phone-schiffe.png" width="220" alt="Schiffe versenken am Handy"> |

### 🔴 Vier gewinnt · 1–2 Spieler

Spalte am Handy antippen, der Stein schwebt am TV darüber, nochmal tippen – und er fällt ins Brett.
Best of 1, 3 oder 5 mit wechselndem Startspieler, optional mit Zugzeit (15/30 s) und auf größerem Brett
(8 × 7, 9 × 7). Allein gegen den Computer in drei Stufen; „schwer“ rechnet bis zu sieben Züge voraus.

| TV | Handy |
|---|---|
| ![Vier gewinnt am TV](docs/screenshots/tv-viergewinnt.png) | <img src="docs/screenshots/phone-viergewinnt.png" width="220" alt="Spalte wählen am Handy"> |

### 🧱 Blockblast · 1–8 Spieler (Vorschau)

Block-Puzzle im Versus-Modus: Alle spielen gleichzeitig am eigenen 8 × 8-Feld und ziehen Teile aus ihrer
Hand (drei Stück) aufs Brett – volle Reihen und Spalten verschwinden, Serien geben Combo-Multiplikatoren.
Alle bekommen dieselbe Teile-Reihenfolge, entscheidend ist also nur, wie man legt. Wer mehrere Linien auf
einmal oder eine Combo schafft, schickt dem Führenden Steine aufs Feld. Wer kein Teil mehr unterbringt, ist
raus; nach 2, 3 oder 5 Minuten gewinnt die höchste Punktzahl. Am TV laufen alle Bretter live mit.
Noch ein Proof of Concept (siehe [`games/blockblast/README.md`](games/blockblast/README.md)).

| TV | Handy |
|---|---|
| ![Blockblast am TV](docs/screenshots/tv-blockblast.png) | <img src="docs/screenshots/phone-blockblast.png" width="220" alt="Blockblast am Handy: Teil wird aufs Feld gezogen"> |

### 🏆 Spieleabend (auch in Teams)

Mehrere Spiele hintereinander mit Gesamtwertung: Der Host stellt am Handy oder TV die Spiele in
Reihenfolge zusammen und wählt „Jeder für sich“ oder 2–4 Teams (🔥 Feuer, 🌊 Welle, 🌵 Kaktus, ⚡ Blitz).
Die Teams werden ausgelost, bis zum ersten Spiel kann jeder am Handy wechseln. Nach jedem Spiel gibt
es Abendpunkte nach Platz (10, 7, 5, 4, 3, 2, 1) – Teams nach dem Durchschnittsplatz ihrer Mitspieler –,
das Finale zählt auf Wunsch doppelt. Am Ende Siegerehrung mit Konfetti.

| Lobby mit Teams | Ergebnis mit Abendwertung | Team wählen |
|---|---|---|
| ![Spieleabend-Lobby](docs/screenshots/tv-evening-lobby.png) | ![Abendwertung](docs/screenshots/tv-evening-results.png) | <img src="docs/screenshots/phone-evening-teams.png" width="180" alt="Team wählen am Handy"> |

**Weiter ⏭:** Auflösungen, Zwischenstände und Podien laufen automatisch weiter – wer nicht warten
will, drückt am TV OK oder tippt als Host am Handy auf „Weiter“. Antwort- und Spielzeiten lassen sich
nie überspringen.

### 🎵 Musik

Der Fernseher spielt Hintergrundmusik: ein eigenes Stück für die Lobby, jedes Spiel und den
Ergebnis-Bildschirm, mit weichen Übergängen. Die Handys bleiben stumm. Lautstärke in der Lobby über
**„Musik: …“** (Aus, Leise, Mittel, Laut), die Einstellung merkt sich der Fernseher. Alle Stücke sind
CC0 ([Herkunft](tv-web/public/music/CREDITS.md)).

### Ergebnis

| TV | Host-Handy in der Lobby |
|---|---|
| ![Podium](docs/screenshots/tv-results.png) | <img src="docs/screenshots/phone-lobby-host.png" width="220" alt="Host wählt Spiel und Einstellungen"> |

## Installation

### Server (Docker)

Bei jedem Push auf `main` und bei jedem Release baut GitHub Actions ein Multi-Arch-Image
(amd64/arm64) und veröffentlicht es in der GitHub Container Registry:

```bash
docker run -d --name couchplay -p 8080:8080 \
  -e PUBLIC_URL=https://play.example.com \
  -e TRUST_PROXY=1 \
  ghcr.io/lukas20039/couchplay:latest
```

| Tag | Inhalt |
|---|---|
| `latest` | aktueller Stand von `main` (nur nach grünen Tests) |
| `0.1.0`, `0.1` | feste Release-Versionen |
| `sha-…` | einzelner Commit |

**HTTPS ist Pflicht für den Produktivbetrieb:** iOS installiert die PWA nur über HTTPS.
Beispiele für Caddy, Traefik und nginx, alle Umgebungsvariablen und die Sicherheits-Limits
stehen in [`docs/deploy.md`](docs/deploy.md). Fürs Heimnetz ohne Domain reicht auch
`http://<IP-des-Servers>:8080`.

### Ohne Fernseher: im Browser hosten

`https://<deine-Adresse>/host` am Laptop oder PC öffnen (oder auf der Startseite **Spiel auf diesem Bildschirm hosten** wählen) – derselbe
Bildschirm wie am Fernseher, mit Maus oder Tastatur bedienbar und mit Vollbild-Knopf. Es braucht nichts Zusätzliches,
der Container liefert die Seite mit aus. Per HDMI oder Bildschirmübertragung kommt sie auch auf jeden anderen Schirm.

### Android TV

Die signierte APK hängt an jedem [Release](https://github.com/Lukas20039/couchplay/releases).
Auf dem TV z. B. mit der App *Downloader* öffnen oder per `adb install couchplay-tv-*.apk`.
Die App erscheint im Android-TV-Launcher. Die Server-Adresse ist voreingestellt und lässt sich
in der App unter **Einstellungen** ändern (langer Druck auf Zurück, Menütaste oder langer Druck auf OK).
Ist der Server beim ersten Start nicht erreichbar, fragt die App die Adresse direkt ab.

**Updates kommen danach von selbst:** Beim Start prüft die App das neueste GitHub-Release und bietet
die neue Version an; alternativ *Einstellungen → Nach Updates suchen*. Beim ersten Update fragt
Android einmalig, ob CouchPlay Apps installieren darf. (Versionen bis 0.1.2 haben das noch nicht und
müssen einmal von Hand aktualisiert werden.)

<details>
<summary>Screenshot aus dem Android-TV-Emulator</summary>

![Android TV Emulator](docs/screenshots/android-tv-emulator.png)
</details>

### Handys

Nichts installieren: QR-Code am TV scannen. Wer die PWA schon offen hat, tippt dort auf den Scan-Knopf; die
Live-Kamera braucht HTTPS, sonst geht ein Foto vom Code. Optional über *Teilen → Zum Home-Bildschirm*
(iOS) bzw. *App installieren* (Android) als App ablegen.

## Architektur

```
┌──────────────┐  WebSocket  ┌──────────────────────┐  WebSocket  ┌──────────────┐
│ Android TV   │◄───────────►│ Game-Server (Node)   │◄───────────►│ Handy-PWA    │
│ Kotlin-Hülle │             │ Räume, Codes,        │             │ Controller   │
│ + WebView    │             │ Spiellogik, Katalog  │             │ iOS/Android  │
└──────────────┘             └──────────────────────┘             └──────────────┘
```

- **Server** (Fastify + `ws`, TypeScript) entscheidet alles: Die Spiellogik läuft nur dort,
  Handys senden nur Eingaben. Er liefert auch TV-Oberfläche und PWA aus.
- **TV-App** ist eine schlanke Kotlin-Hülle (75 KB) mit Vollbild-WebView; die Oberfläche kommt
  vom Server, neue Spiele brauchen also kein App-Update.
- **Spiele** sind Pakete aus Manifest, Serverlogik, TV-Ansicht und Controller-Ansicht
  ([`packages/game-sdk`](packages/game-sdk)).

| Pfad | Inhalt |
|---|---|
| [`server/`](server) | Game-Server, Räume, Rate-Limits, Auslieferung der Web-Apps |
| [`tv-web/`](tv-web) | TV-Oberfläche (Preact), komplett per Fernbedienung bedienbar |
| [`controller-pwa/`](controller-pwa) | Handy-Controller als PWA |
| [`android-tv/`](android-tv) | Android-TV-App (Kotlin) |
| [`games/quiz/`](games/quiz), [`games/allesodernichts/`](games/allesodernichts), [`games/kennstdu/`](games/kennstdu), [`games/zeichnen/`](games/zeichnen), [`games/schaetzen/`](games/schaetzen), [`games/sortiert/`](games/sortiert), [`games/flunkern/`](games/flunkern), [`games/zweifelmuenze/`](games/zweifelmuenze), [`games/wuerdeeher/`](games/wuerdeeher), [`games/stadtland/`](games/stadtland), [`games/spion/`](games/spion), [`games/tictactoe/`](games/tictactoe), [`games/wortgarten/`](games/wortgarten), [`games/schiffe/`](games/schiffe), [`games/viergewinnt/`](games/viergewinnt), [`games/kritzelpost/`](games/kritzelpost), [`games/drueberdrunter/`](games/drueberdrunter), [`games/ausdruckssache/`](games/ausdruckssache), [`games/reingefallen/`](games/reingefallen), [`games/letztesprozent/`](games/letztesprozent), [`games/blackjack/`](games/blackjack), [`games/einerbleibt/`](games/einerbleibt), [`games/blockblast/`](games/blockblast) | die Spiele |
| [`packages/protocol/`](packages/protocol) | WebSocket-Protokoll (zod-Schemas) |
| [`packages/game-sdk/`](packages/game-sdk) | Schnittstelle und Laufzeit für Spiele |
| [`e2e/`](e2e) | End-to-End-Tests im Browser und im Android-TV-Emulator |

Details: [Architektur](docs/architecture.md) · [Protokoll](docs/protocol.md) ·
[Deployment](docs/deploy.md) · [Regeln für Beiträge](AGENTS.md)

## Entwicklung

Voraussetzungen: Node 22, für die TV-App zusätzlich Java 21 und das Android SDK.

```bash
npm install --include=dev
npm run build      # Server-Bundle + TV-Oberfläche + PWA
npm start          # http://localhost:8080 – TV: /tv/, Handy: /
```

Mit Live-Reload: `npm run dev` (Server, Port 8080), `npm run dev:tv` (5173),
`npm run dev:controller` (5174). TV-App bauen: `cd android-tv && ./gradlew assembleDebug`
(Server-Adresse per `-Pcouchplay.serverUrl=http://<IP>:8080`, Default ist der Host aus
Sicht des Emulators).

### Tests

| Befehl | Was |
|---|---|
| `npm run typecheck` | TypeScript in allen Paketen |
| `npm test` | ~500 Unit- und Integrationstests (Vitest, echte WebSocket-Clients) |
| `npm run test:e2e` | Playwright: TV in Chromium, bis zu 8 Handys in Chromium (Pixel 7) und WebKit (iPhone 13) – QR-Join, komplette Spiele, Verbindungsabbrüche |
| `npm run test:emulator` | Android-TV-Emulator: APK installieren, Bedienung per Fernbedienungs-Tasten, QR aus dem Bildschirmfoto, Spiele mit echten Handy-Browsern (nur lokal) |

Einzelheiten und Fehlerbehebung: [`e2e/README.md`](e2e/README.md).

## Release

Ein Versions-Tag veröffentlicht alles auf einmal:

```bash
git tag v0.2.0
git push origin v0.2.0
```

- **Docker** → `ghcr.io/lukas20039/couchplay:0.2.0` und `:0.2` (nur nach grünen Tests und
  erfolgreichem Smoke-Test des Containers).
- **APK** → signierte Release-APK samt SHA-256-Prüfsumme am GitHub-Release, mit
  Installationshinweisen und automatisch erzeugten Änderungsnotizen.
  `versionName` kommt aus dem Tag, `versionCode` = Major·10⁶ + Minor·10³ + Patch.

Einmalige Einrichtung im Repository (*Settings → Secrets and variables → Actions*):

| Name | Art | Zweck |
|---|---|---|
| `ANDROID_KEYSTORE_BASE64` | Secret | Release-Keystore, base64-kodiert |
| `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD` | Secret | Zugang zum Schlüssel |
| `COUCHPLAY_SERVER_URL` | Variable | voreingestellte Server-Adresse der TV-App, z. B. `https://play.example.com` |

Ohne Signatur-Secrets bricht ein Tag-Build bewusst ab: Eine mit wechselndem Debug-Schlüssel
signierte APK ließe sich später nicht mehr aktualisieren.

## Lizenz

[MIT](LICENSE) © 2026 Lukas Grundtner. Übernommene Agent- und Skill-Dateien unter
`.claude/` stehen unter ihren eigenen Lizenzen (MIT bzw. Apache 2.0), siehe
`.claude/SOURCES.txt`. Die Wortliste von Wortgarten stammt aus dem LanguageTool-Wörterbuch und steht
unter CC BY-SA 4.0, siehe [`games/wortgarten/DATA-LICENSE.md`](games/wortgarten/DATA-LICENSE.md).
Die Hintergrundmusik stammt von OpenGameArt.org und steht unter CC0, Titel und Urheber siehe
[`tv-web/public/music/CREDITS.md`](tv-web/public/music/CREDITS.md).
