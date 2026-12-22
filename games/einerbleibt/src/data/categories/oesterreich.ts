// Themengruppe „Österreich“.
import type { RawCategory } from "../schema.js";
import { STAEDTE } from "./staedte.js";

const oesterreich: RawCategory[] = [
  {
    id: "oes-001",
    title: "Bundesländer Österreichs",
    level: 1,
    items: `Burgenland; Kärnten; Niederösterreich=NÖ; Oberösterreich=OÖ; Salzburg=Salzburger Land; Steiermark; Tirol; Vorarlberg; Wien`,
  },
  {
    id: "oes-002",
    title: "Landeshauptstädte Österreichs",
    hint: "Auch Wien zählt",
    level: 1,
    items: `Wien; Eisenstadt; Klagenfurt=Klagenfurt am Wörthersee; St. Pölten=Sankt Pölten; Linz; Salzburg=Stadt Salzburg; Graz; Innsbruck; Bregenz`,
  },
  {
    id: "oes-003",
    title: "Wiener Gemeindebezirke",
    hint: "Mit Namen, nicht mit Nummer",
    level: 2,
    items: `Innere Stadt; Leopoldstadt; Landstraße; Wieden; Margareten; Mariahilf; Neubau; Josefstadt; Alsergrund; Favoriten; Simmering; Meidling
Hietzing; Penzing; Rudolfsheim-Fünfhaus=Rudolfsheim=Fünfhaus; Ottakring; Hernals; Währing; Döbling; Brigittenau; Floridsdorf; Donaustadt; Liesing`,
  },
  {
    id: "oes-004",
    title: "Regierungschefs der Zweiten Republik",
    hint: "Österreich seit 1945",
    level: 3,
    persons: true,
    items: `Karl Renner; Leopold Figl; Julius Raab; Alfons Gorbach; Josef Klaus; Bruno Kreisky; Fred Sinowatz; Franz Vranitzky; Viktor Klima; Wolfgang Schüssel
Alfred Gusenbauer; Werner Faymann; Christian Kern; Sebastian Kurz; Brigitte Bierlein; Alexander Schallenberg; Karl Nehammer; Christian Stocker`,
    extra: `Reinhold Mitterlehner; Hartwig Löger`,
  },
  {
    id: "oes-005",
    title: "Bundespräsidenten seit 1945",
    hint: "Österreich",
    level: 2,
    persons: true,
    items: `Karl Renner; Theodor Körner; Adolf Schärf; Franz Jonas; Rudolf Kirchschläger; Kurt Waldheim; Thomas Klestil; Heinz Fischer; Alexander Van der Bellen=VdB=Bellen`,
  },
  {
    id: "oes-006",
    title: "Nachbarländer Österreichs",
    level: 1,
    items: `Deutschland; Tschechien=Tschechische Republik; Slowakei; Ungarn; Slowenien; Italien; Schweiz; Liechtenstein`,
  },
  {
    id: "oes-007",
    title: "Seen in Österreich",
    hint: "Auch Stau- und Bergseen",
    level: 2,
    items: `Neusiedler See=Neusiedlersee; Bodensee; Attersee; Traunsee; Wörthersee; Mondsee; Millstätter See; Ossiacher See; Hallstätter See; Achensee; Wolfgangsee=Abersee
Weißensee; Zeller See; Faaker See; Wallersee; Grundlsee; Fuschlsee; Altausseer See; Plansee; Obertrumer See=Trumer See; Mattsee; Irrsee=Zeller See (Irrsee); Heiterwanger See
Keutschacher See; Klopeiner See; Lunzer See; Erlaufsee; Toplitzsee; Vorderer Gosausee=Gosausee; Walchsee; Wiesensee; Hintersee; Pressegger See; Längsee
Turnersee; Afritzer See; Brennsee=Feldsee; Turracher See; Falkertsee; Grüner See; Leopoldsteiner See; Schwarzensee; Offensee; Almsee; Langbathseen=Langbathsee=Vorderer Langbathsee
Hintersteiner See; Schwarzsee; Pillersee; Reintaler See; Krummsee; Berglsteiner See; Natterer See; Lanser See; Möserer See; Wildsee; Seefelder Wildsee; Piburger See; Haldensee; Vilsalpsee; Traualpsee; Urisee
Formarinsee; Lünersee; Spullersee; Körbersee; Kalbelesee; Silvretta-Stausee=Silvrettasee; Vermuntstausee; Kopsstausee=Kopssee; Zeinissee; Gepatschspeicher=Gepatsch-Stausee
Grabensee; Holzöstersee; Höllerersee; Ibmer See=Heratinger See; Eibensee; Nussensee; Laudachsee; Gleinkersee; Ödensee; Lahngangsee=Vorderer Lahngangsee; Steirischer Bodensee; Schwarzensee (Steiermark)=Schwarzer See; Riesachsee; Giglachsee=Giglachseen; Duisitzkarsee; Spiegelsee; Mittersee; Obersee; Hechtsee; Stimmersee; Thiersee; Pfrillsee; Längsee (Kufstein)
Prebersee; Tappenkarsee; Jägersee; Krimmler Achensee; Hintersee (Mittersill); Zicksee; Lange Lacke; Neufelder See; Stubenbergsee; Schwarzlsee; Packer Stausee; Hirzmann-Stausee; Ottensteiner Stausee=Stausee Ottenstein=Ottenstein; Dobra-Stausee=Dobrastausee; Thurnberger Stausee; Wienerwaldsee; Alte Donau; Neue Donau
Mooserboden=Stausee Mooserboden; Wasserfallboden; Margaritzenstausee; Weißsee; Tauernmoossee; Großer Mühldorfer See; Kölnbreinsperre=Kölnbreinspeicher; Schlegeisspeicher=Schlegeisstausee; Zillergründl=Speicher Zillergründl; Durlaßboden=Speicher Durlaßboden; Tristacher See; Obersee (Defereggen)=Obersee am Staller Sattel; Dorfer See; Rauschelesee; Hafnersee; Baßgeigensee; Magdalenensee; Silbersee; Vassacher See; Leonharder See; Aichwaldsee; Goggausee; Maltschacher See; Hörzendorfer See; Gösselsdorfer See; Sonnegger See; Forstsee`,
  },
  {
    id: "oes-008",
    title: "Berge und Gipfel in Österreich",
    hint: "Einzelne Berge, keine Gebirgszüge",
    level: 3,
    items: `Großglockner=Glockner; Wildspitze; Weißkugel; Großvenediger=Venediger; Kleinglockner; Hintere Schwärze; Similaun; Großes Wiesbachhorn=Wiesbachhorn; Rainerhorn; Hochfeiler; Dachstein=Hoher Dachstein; Hochkönig; Watzespitze; Olperer; Zuckerhütl; Parseierspitze; Piz Buin=Großer Piz Buin; Schrankogel; Mösele=Großer Möseler
Hoher Sonnblick=Sonnblick; Ankogel; Hochalmspitze; Hafner=Großer Hafner; Großer Löffler; Schwarzenstein; Ahornspitze; Hintertuxer Gefrorene Wand=Gefrorene Wand; Großer Geiger; Johannisberg; Glocknerwand; Hocharn; Schareck; Kitzsteinhorn; Hoher Tenn; Rötspitze; Dreiherrnspitze; Hochgall; Hochschober; Petzeck; Schober=Großer Schober
Zugspitze; Hochwanner; Birkkarspitze; Großer Solstein=Solstein; Hafelekarspitze=Hafelekar; Patscherkofel; Serles; Habicht; Nockspitze; Glungezer; Lamsenspitze; Rofanspitze; Guffert=Guffertspitze; Hochiss; Pendling; Hohe Salve; Kitzbüheler Horn; Hahnenkamm; Wilder Kaiser=Ellmauer Halt; Totenkirchl; Fleischbank; Großer Rettenstein; Wildseeloder; Steinplatte; Hohe Munde; Muttler; Hoher Riffler; Valluga; Hoher Ifen=Ifen; Widderstein=Großer Widderstein; Biberkopf; Zimba; Schesaplana; Drei Türme=Großer Turm; Sulzfluh; Rote Wand; Kanisfluh; Zitterklapfen; Pfänder; Hochjoch; Karren; Hoher Freschen=Freschen; Diedamskopf; Mohnenfluh; Braunarlspitze; Damülser Mittagsspitze=Mittagsspitze; Fluchthorn; Augstenberg; Dreiländerspitze; Hohes Rad
Schafberg; Traunstein; Hochlecken; Höllengebirge=Großer Höllkogel; Großer Priel; Spitzmauer; Warscheneck; Hoher Nock; Großer Pyhrgas; Bosruck; Krippenstein; Sarstein=Hoher Sarstein; Loser; Trisselwand; Sandling; Zwölferhorn; Schober (Fuschl); Drachenwand; Kasberg; Feuerkogel; Erlakogel; Katrin; Pöstlingberg; Plöckenstein; Sternstein; Lichtenberg
Untersberg; Gaisberg; Kapuzinerberg; Mönchsberg; Hoher Göll; Schmittenhöhe; Bischofsmütze=Große Bischofsmütze; Raucheck; Bleikogel; Birnhorn; Großes Ochsenhorn; Schwarzwand; Preber; Hochgolling; Hoher Zinken; Speiereck; Mosermandl; Weißeck; Schuhflicker; Hundstein; Asitz=Asitzkogel; Schattberg; Zwölferkogel
Schneeberg=Klosterwappen; Rax=Heukuppe; Ötscher; Hochkar; Dürrenstein; Göller; Gippel; Unterberg; Hochwechsel=Wechsel; Sonnwendstein; Hohe Wand; Anninger; Schöpfl; Kahlenberg; Leopoldsberg; Hermannskogel; Bisamberg; Nebelstein; Jauerling; Peilstein; Muckenkogel; Reisalpe; Türnitzer Höger; Gemeindealpe; Tirolerkogel; Hutsaulberg; Voralpe; Braunsberg; Hundsheimer Berg; Tischberg; Großer Peilstein
Schöckl=Schöckel; Hochschwab; Hochtor; Planspitze; Großer Ödstein=Ödstein; Großer Buchstein; Admonter Reichenstein; Eisenerzer Reichenstein; Erzberg; Hohe Veitsch=Veitsch; Schneealpe=Windberg; Stuhleck; Bürgeralpe; Grimming; Scheichenspitze; Stoderzinken; Hauser Kaibling; Planai; Hochwurzen; Reiteralm; Greimberg; Zirbitzkogel; Hochreichart; Seckauer Zinken; Plesch; Hohe Rannach; Gleinalpe=Speikkogel; Ameringkogel; Koralpe=Großer Speikkogel; Hochlantsch; Rennfeld; Eisenhut; Kreischberg; Polster; Triebenstein; Bösenstein=Großer Bösenstein
Dobratsch=Villacher Alpe; Mittagskogel; Hochstuhl; Hochobir=Obir; Petzen=Feistritzer Spitze; Gerlitzen; Goldeck; Reißkogel=Reißeck; Kreuzeck; Polinik; Hohe Warte; Kellerspitze; Gartnerkofel; Nassfeld; Koschuta; Rosennock=Großer Rosennock; Königstuhl; Magdalensberg; Ulrichsberg; Pyramidenkogel; Saualpe=Ladinger Spitz; Dreiländereck; Ferlacher Horn; Vertatscha; Kornock; Falkert; Mirnock; Wöllaner Nock; Trogkofel; Säuleck; Törlkopf; Spitzegel; Reisskofel
Große Sandspitze=Sandspitze; Spitzkofel; Laserzwand; Hochstein; Zettersfeld; Böses Weibl; Hochstadel; Eggenkofel; Geschriebenstein; Brentenriegel; Hirschenstein`,
  },
  {
    id: "oes-009",
    title: "Flüsse in Österreich",
    hint: "Auch größere Bäche und Achen",
    level: 2,
    items: `Donau; Inn; Mur; Drau; Enns; Salzach; Traun; Ybbs; March; Thaya; Leitha; Rhein=Alpenrhein; Ill; Lech; Kamp; Krems; Steyr; Raab; Gail; Gurk; Lavant; Möll; Lieser; Malta; Mürz; Isel; Ziller; Sill; Ötztaler Ache; Pitze=Pitzbach; Sanna; Trisanna; Rosanna; Isar; Loisach; Saalach; Lammer
Erlauf; Pielach; Traisen; Triesting; Piesting; Schwarza; Pitten; Fischa; Schwechat; Wien=Wienfluss; Liesing; Göllersbach; Schmida; Pulkau; Zaya; Weidenbach; Russbach=Rußbach; Lainsitz; Große Krems; Kleine Krems; Weitenbach; Zwettl; Melk; Url; Kleine Ybbs; Große Erlauf; Gölsen; Lunzer Seebach
Ager; Alm; Vöckla; Aist; Naarn; Gusen; Große Mühl=Mühl; Kleine Mühl; Steinerne Mühl; Rodl=Große Rodl; Pram; Antiesen; Mattig; Ach; Aschach; Innbach; Trattnach; Teichl; Ischl; Waldaist; Feldaist; Sarmingbach; Ranna; Osterbach; Schwemmbach; Dürre Ager; Laudach; Krumme Steyrling; Reichramingbach
Fritzbach; Gasteiner Ache; Rauriser Ache; Fuscher Ache; Kapruner Ache; Krimmler Ache; Taugl=Tauglbach; Königsseeache=Königsseer Ache=Berchtesgadener Ache=Alm (Salzburg); Fischach; Oichten; Moosach; Großarler Ache=Großarlbach; Glemmbach; Mandling; Urslau; Mühlbach; Obersulzbach; Untersulzbach; Hollersbach; Felberache; Stubache; Taurach
Lafnitz; Feistritz; Safen; Ilz; Kainach; Sulm; Laßnitz; Schwarze Sulm; Weiße Sulm; Saggau; Weizbach; Rabnitz; Palten; Salza; Pinka; Pöls; Ingering; Granitzenbach; Vordernbergerbach; Thörlbach; Stübing; Gössgraben; Triebenbach; Sölk=Sölkbach; Grimmingbach; Gulling; Schöttlbach; Ranten; Gosaubach; Hartberger Safen; Ritschein; Andritzbach; Schöcklbach; Teigitsch; Rettenbach
Wulka; Strem; Güns; Zöbernbach; Stooberbach; Tauchenbach; Zickenbach; Leithakanal
Glan; Görtschitz; Metnitz; Olsa; Vellach; Gailitz; Wimitz; Tiebel; Treffner Bach; Weißenbach; Loiblbach; Feistritz (Kärnten)=Feistritzbach; Wölfnitz; Fleiß; Fragant; Kremsbach; Glanfurt; Schwarzbach; Gössering; Granitzbach
Brixentaler Ache; Kelchsauer Ache; Wildschönauer Ache; Kitzbüheler Ache=Großache=Kössener Ache=Tiroler Ache; Fieberbrunner Ache; Brandenberger Ache; Achenbach; Gerlos=Gerlosbach; Tuxbach; Zemmbach=Zemm; Stillupp; Schmirnbach; Navisbach; Gschnitzbach; Ruetz; Melach; Fagge=Faggenbach; Venter Ache; Gurgler Ache; Vils; Rotlech; Schwarzach; Villgratenbach; Kalserbach; Tauernbach; Schwarzach (Osttirol)=Schwarzachbach; Schnanner Bach; Leutascher Ache; Rißbach; Gurglbach; Weißache; Sellrainbach; Voldertalbach; Wattenbach; Karwendelbach
Bregenzer Ach=Bregenzerach=Bregenzer Ache; Dornbirner Ach=Dornbirnerach; Frutz; Alfenz; Lutz; Litz; Suggadin=Suggadinbach; Meng; Samina; Leiblach; Subersach; Weißach; Rotach; Bolgenach; Breitach; Alvier; Rellsbach; Frödisch; Ehbach; Koblacher Kanal`,
  },
  {
    id: "oes-010",
    title: "Statutarstädte Österreichs",
    hint: "Städte mit eigenem Statut, also ohne Bezirkshauptmannschaft",
    level: 3,
    places: true,
    items: `Wien; Eisenstadt; Rust; Klagenfurt am Wörthersee; Villach; Krems an der Donau; St. Pölten; Waidhofen an der Ybbs; Wiener Neustadt; Linz; Steyr; Wels; Salzburg; Graz; Innsbruck`,
  },
  { id: "oes-011", title: "Städte in Österreich", hint: "Gemeinden mit Stadtrecht – Marktgemeinden zählen nicht", level: 1, places: true, items: STAEDTE },
  {
    id: "oes-012",
    title: "Gesetzliche Feiertage in Österreich",
    level: 1,
    items: `Neujahr=Neujahrstag; Heilige Drei Könige=Dreikönigstag=Drei Könige=Epiphanie; Ostermontag; Staatsfeiertag=Tag der Arbeit=1. Mai=Erster Mai; Christi Himmelfahrt=Himmelfahrt; Pfingstmontag; Fronleichnam
Mariä Himmelfahrt=Maria Himmelfahrt; Nationalfeiertag=26. Oktober; Allerheiligen; Mariä Empfängnis=Maria Empfängnis=8. Dezember; Christtag=Erster Weihnachtsfeiertag=1. Weihnachtsfeiertag=Weihnachten; Stefanitag=Stephanitag=Zweiter Weihnachtsfeiertag=2. Weihnachtsfeiertag`,
    extra: `Karfreitag; Heiliger Abend=Heiligabend; Silvester; Ostersonntag=Ostern; Pfingstsonntag=Pfingsten`,
  },
  {
    id: "oes-013",
    title: "Österreichische Küchenwörter im EU-Beitrittsvertrag",
    hint: "23 Ausdrücke, die in EU-Texten gleichberechtigt neben den deutschen stehen",
    level: 3,
    noun: true,
    items: `Beiried; Eierschwammerl; Erdäpfel; Faschiertes; Fisolen; Grammeln; Hüferl; Karfiol; Kohlsprossen; Kren; Lungenbraten; Marillen; Melanzani; Nuss
Obers=Schlagobers; Paradeiser; Powidl; Ribisel; Rostbraten; Schlögel; Topfen; Vogerlsalat; Weichseln`,
  },
];

export default oesterreich;
