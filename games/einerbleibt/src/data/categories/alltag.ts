// Themengruppe „Alltag & Sprache“. Angezeigt wird die österreichische Form, die deutsche gilt immer mit.
import type { RawCategory } from "../schema.js";

const alltag: RawCategory[] = [
  { id: "all-001", title: "Monate", level: 1, items: `Jänner=Januar; Februar=Feber; März; April; Mai; Juni; Juli; August; September; Oktober; November; Dezember` },
  {
    id: "all-002",
    title: "Sternzeichen",
    level: 1,
    items: `Widder; Stier; Zwillinge=Zwilling; Krebs; Löwe; Jungfrau; Waage; Skorpion; Schütze; Steinbock; Wassermann; Fische=Fisch`,
    extra: `Schlangenträger`,
  },
  {
    id: "all-003",
    title: "Tiere im chinesischen Kalender",
    hint: "Die zwölf Jahreszeichen",
    level: 2,
    items: `Ratte=Maus; Büffel=Ochse=Rind=Stier; Tiger; Hase=Kaninchen; Drache; Schlange; Pferd; Ziege=Schaf; Affe; Hahn=Huhn; Hund; Schwein=Wildschwein`,
    extra: `Katze`,
  },
  {
    id: "all-004",
    title: "Farben",
    level: 1,
    items: `Rot; Blau; Gelb; Grün; Orange; Violett; Lila; Rosa; Pink; Magenta; Braun; Schwarz; Weiß; Grau; Beige; Türkis; Cyan; Gold; Silber; Bronze; Kupfer; Purpur; Bordeaux=Bordeauxrot; Weinrot; Karminrot=Karmin; Scharlachrot=Scharlach; Zinnoberrot=Zinnober; Rubinrot; Blutrot; Feuerrot; Kirschrot; Ziegelrot; Rostrot=Rost; Korallenrot=Koralle; Lachs=Lachsrosa; Altrosa; Hellrot; Dunkelrot; Fuchsia; Himbeerrot; Erdbeerrot; Signalrot; Hellblau; Dunkelblau; Himmelblau; Königsblau; Marineblau=Navy; Ultramarin; Kobaltblau; Azurblau=Azur; Babyblau; Eisblau; Stahlblau; Nachtblau; Taubenblau; Indigo; Petrol; Aquamarin; Kornblumenblau; Blaugrün; Preußischblau; Hellgrün; Dunkelgrün; Olivgrün=Oliv; Grasgrün; Moosgrün; Waldgrün; Tannengrün; Smaragdgrün=Smaragd; Mintgrün=Mint; Limettengrün=Limette; Apfelgrün; Neongrün; Giftgrün; Jadegrün=Jade; Khaki; Flaschengrün; Lindgrün; Salbeigrün=Salbei; Pistaziengrün=Pistazie; Gelbgrün; Zitronengelb; Sonnengelb; Senfgelb=Senf; Ocker; Neongelb; Maisgelb; Honiggelb; Bernstein; Safrangelb=Safran; Vanille; Creme; Elfenbein; Champagner; Sand; Eierschale; Perlweiß; Schneeweiß; Cremeweiß; Apricot=Marille=Aprikose; Pfirsich; Terrakotta; Mandarin; Umbra; Sepia; Siena; Schokoladenbraun=Schokobraun; Nussbraun; Haselnuss; Kastanienbraun=Kastanie; Karamell; Mokka; Cognac; Mahagoni; Taupe; Camel; Kaffeebraun; Hellbraun; Dunkelbraun; Anthrazit; Hellgrau; Dunkelgrau; Silbergrau; Mausgrau; Schiefergrau; Asphaltgrau; Aschgrau; Betongrau; Steingrau; Pechschwarz; Tiefschwarz; Flieder; Lavendel; Aubergine=Melanzani; Pflaume; Mauve; Malve; Veilchenblau; Brombeere; Blond; Neonpink; Neonorange; Orangerot; Blaugrau; Graublau; Rotbraun; Hautfarbe=Hautfarben; Bunt; Transparent; Rotviolett; Blauviolett; Greige; Ecru`,
  },
  {
    id: "all-005",
    title: "Möbelstücke",
    level: 1,
    noun: true,
    items: `Tisch; Sessel; Stuhl; Hocker=Stockerl; Barhocker; Bank; Eckbank; Sitzbank; Sofa=Couch; Schlafsofa=Schlafcouch=Bettcouch; Ecksofa=Eckcouch; Fauteuil=Lehnsessel=Ohrensessel; Schaukelstuhl; Liegestuhl; Liege; Chaiselongue; Diwan; Ottomane; Sitzsack; Pouf; Fußhocker=Schemel; Klappsessel=Klappstuhl; Bürosessel=Bürostuhl=Drehstuhl; Gartensessel; Hollywoodschaukel; Hängesessel; Hochstuhl=Kinderhochstuhl; Thron; Freischwinger; Kirchenbank; Klavierhocker
Bett; Doppelbett; Einzelbett; Stockbett=Etagenbett; Hochbett; Gitterbett=Kinderbett; Wasserbett; Himmelbett; Klappbett; Boxspringbett; Beistellbett; Futon; Wiege; Feldbett; Tagesbett; Lattenrost; Hängematte
Kasten=Schrank=Kleiderkasten=Kleiderschrank; Küchenkasten=Küchenschrank; Wandschrank; Schuhkasten=Schuhschrank; Einbauschrank=Einbaukasten; Wohnwand=Schrankwand; Vitrine; Kommode; Sideboard=Anrichte; Lowboard; Highboard; Kredenz; Buffet; Nachtkästchen=Nachttisch=Nachtkasterl; Regal=Stellage; Bücherregal; Wandregal; Schuhregal; Bücherschrank=Bücherkasten; Weinregal; Truhe; Spind; Garderobe; Kleiderständer; Schirmständer; Hängeschrank=Hängekasten; Spiegelschrank; Waffenschrank; Aktenschrank; Rollcontainer=Container; Badezimmerschrank; Medikamentenschrank; Apothekerschrank; Hutablage; Eckschrank; TV-Bank=Fernsehtisch=TV-Möbel=Fernsehkasten; Raumteiler; Paravent; Kleiderstange; Zeitungsständer; Tresor
Schreibtisch; Esstisch; Couchtisch; Küchentisch; Beistelltisch; Stehtisch; Bartisch; Schminktisch; Waschtisch; Wickeltisch=Wickelkommode; Computertisch; Klapptisch; Gartentisch; Ausziehtisch; Konsole=Konsolentisch; Sekretär; Stehpult; Pult; Schulbank; Bar=Theke; Servierwagen; Kücheninsel; Werkbank; Spieltisch; Blumenhocker; Konferenztisch; Wandtisch; Biertisch; Bierbank; Heurigenbank; Laufstall=Gehschule; Bank mit Truhe=Truhenbank; Spiegel; Standspiegel; Bettkasten`,
  },
  {
    id: "all-006",
    title: "Werkzeuge",
    level: 1,
    noun: true,
    items: `Hammer; Vorschlaghammer; Gummihammer; Holzhammer; Schlosserhammer; Fäustel; Schraubenzieher=Schraubendreher; Kreuzschraubenzieher; Schlitzschraubenzieher; Akkuschrauber; Schraubenschlüssel=Gabelschlüssel; Ringschlüssel; Rollgabelschlüssel=Engländer; Steckschlüssel; Ratsche=Knarre; Drehmomentschlüssel; Inbusschlüssel=Imbusschlüssel=Sechskantschlüssel; Torx=Torxschlüssel; Bit; Zange; Kombizange; Beißzange=Kneifzange; Seitenschneider; Spitzzange; Rohrzange; Wasserpumpenzange; Crimpzange; Abisolierzange; Flachzange; Gripzange; Lochzange; Nietzange; Bolzenschneider; Blechschere; Schere; Heckenschere; Gartenschere=Rosenschere; Astschere
Säge; Handsäge; Fuchsschwanz; Bügelsäge; Kreissäge; Stichsäge; Kettensäge=Motorsäge; Metallsäge=Eisensäge; Laubsäge; Bandsäge; Säbelsäge; Kappsäge; Gehrungssäge; Lochsäge; Fliesenschneider; Glasschneider; Rohrschneider; Bohrer; Bohrmaschine; Schlagbohrmaschine; Bohrhammer; Handbohrer; Zwickbohrer; Bohrkrone; Schlagbohrer; Winkelschleifer=Flex; Schleifmaschine; Schwingschleifer; Bandschleifer; Exzenterschleifer; Schleifstein; Schleifpapier=Schmirgelpapier; Schleifblock; Feile; Raspel; Hobel; Elektrohobel; Fräse=Oberfräse; Drehbank=Drehmaschine; Stemmeisen=Stechbeitel=Beitel; Meißel; Körner; Durchschlag; Ahle; Reißnadel; Brecheisen=Brechstange; Nageleisen; Kuhfuß; Axt; Beil=Hacke; Spaltkeil=Keil; Machete; Cutter=Teppichmesser=Stanleymesser=Cuttermesser; Messer; Taschenmesser; Schnitzmesser
Maßband=Rollmaßband=Rollmeter; Zollstock=Meterstab=Gliedermaßstab; Lineal; Winkel=Anschlagwinkel; Geodreieck; Schublehre=Messschieber; Mikrometer; Wasserwaage; Laser=Kreuzlinienlaser; Lot=Senklot; Zirkel; Schlagschnur; Leitungssucher; Phasenprüfer=Spannungsprüfer; Multimeter; Stoppuhr; Thermometer; Schraubzwinge=Zwinge; Schraubstock; Klemme; Wagenheber; Flaschenzug; Hebel; Seilwinde; Sackrodel; Leiter; Werkbank
Spachtel; Kelle=Maurerkelle; Traufel=Glättkelle; Reibebrett; Pinsel; Farbroller=Malerrolle; Bürste=Drahtbürste; Kartuschenpistole=Silikonspritze; Heißklebepistole; Heißluftföhn=Heißluftpistole; Lötkolben; Lötlampe; Schweißgerät; Nagelpistole; Tacker=Klammergerät; Nietpistole; Kompressor; Presslufthammer=Druckluftmeißel; Rührgerät=Mörtelrührer; Betonmischer=Mischmaschine; Mörtelkübel; Rüttelplatte; Lackierpistole=Spritzpistole; Saugheber; Abzieher; Amboss; Schaufel; Spaten; Krampen=Spitzhacke; Rechen=Harke; Heugabel; Mistgabel; Gartenhacke=Haue; Sense; Sichel; Schubkarre=Scheibtruhe; Unkrautstecher; Pflanzholz; Gewindebohrer=Gewindeschneider; Dremel=Multitool; Pinzette; Magnet; Ölkanne; Fettpresse; Schneidbrenner; Biegezange; Sappel=Sapie; Lupe`,
  },
  {
    id: "all-007",
    title: "Kleidungsstücke, Schuhe und Accessoires",
    level: 1,
    noun: true,
    items: `Hose; Jeans; Kurze Hose=Shorts; Leggings; Jogginghose=Trainingshose; Lederhose; Latzhose; Radlerhose; Stoffhose; Cordhose; Schlaghose; Caprihose; Bermudas=Bermudashorts; Hotpants; Chino; Skihose; Regenhose; Pumphose; Knickerbocker; Rock; Minirock; Faltenrock; Bleistiftrock; Hosenrock; Kilt; Petticoat; Tutu; Kleid; Abendkleid; Sommerkleid; Brautkleid=Hochzeitskleid; Ballkleid; Cocktailkleid; Strickkleid; Dirndl=Dirndlkleid; Tracht; Overall=Jumpsuit; Strampler; Body; Toga; Kimono; Sari; Kaftan; Dschellaba; Poncho; Talar
T-Shirt=Leiberl=Leiber; Hemd; Bluse; Poloshirt=Polo; Top; Tanktop; Trägershirt; Unterleiberl=Unterhemd; Pullover=Pulli; Sweatshirt; Hoodie=Kapuzenpullover=Kapuzenpulli; Rollkragenpullover=Rolli; Pullunder; Strickjacke=Weste=Cardigan; Gilet; Bolero; Trikot; Tunika; Longsleeve; Jacke; Lederjacke; Jeansjacke; Regenjacke; Winterjacke; Daunenjacke; Skijacke; Fleecejacke; Softshelljacke; Windjacke; Bomberjacke; Trainingsjacke; Sakko=Jackett; Blazer; Blouson; Anorak; Parka; Mantel; Wintermantel; Regenmantel; Trenchcoat; Pelzmantel; Umhang=Cape; Janker=Trachtenjanker; Loden=Lodenmantel; Anzug; Kostüm; Hosenanzug; Smoking; Frack; Trainingsanzug=Jogginganzug; Schneeanzug=Skianzug; Uniform; Arbeitsmantel=Kittel; Schürze; Neoprenanzug
Unterhose; Boxershorts; Slip; Tanga=String; Büstenhalter=BH; Sport-BH; Bustier; Korsett; Mieder; Negligé; Unterrock; Lange Unterhose; Socke; Kniestrumpf=Stutzen; Strumpf; Strumpfhose; Stulpen; Strumpfband; Pyjama=Schlafanzug; Nachthemd; Bademantel; Morgenmantel; Badeanzug; Bikini; Badehose; Tankini; Boardshorts; Burkini
Schuh; Turnschuh=Sneaker=Sportschuh; Laufschuh; Halbschuh; Stiefel; Gummistiefel; Winterstiefel; Stiefelette; Sandale; Flipflop=Flip-Flop; Schlapfen=Hausschuh=Pantoffel=Hauspatschen=Patschen; Stöckelschuh=High Heels=Pumps; Ballerina; Mokassin; Slipper; Loafer; Espadrille; Clog=Holzschuh; Wanderschuh=Bergschuh; Skischuh; Fußballschuh; Ballettschuh; Haferlschuh; Badeschuh; Sicherheitsschuh; Plateauschuh; Gamasche; Chucks
Haube=Mütze; Hut; Kappe=Kapperl=Baseballkappe; Zylinder; Baskenmütze=Barett; Strohhut; Sonnenhut; Cowboyhut; Trachtenhut; Pudelmütze; Kopftuch; Turban; Hidschab; Stirnband; Helm; Schal; Halstuch; Tuch=Seidentuch; Krawatte; Mascherl=Fliege; Stola; Kapuze; Handschuh; Fäustling; Gürtel; Krawattennadel; Manschettenknopf; Hosenträger; Einstecktuch; Haarband; Handtasche; Rucksack; Geldbörse; Brille; Sonnenbrille; Uhr=Armbanduhr; Ohrring; Kette=Halskette; Ring; Armband; Haarspange; Ohrenschützer; Maske; Sonnenschirm; Regenschirm; Schleier; Brosche; Fußkettchen; Bandana; Muff; Krone`,
  },
  {
    id: "all-008",
    title: "Dinge in der Küche",
    hint: "Geräte, Geschirr und Kochwerkzeug",
    level: 1,
    noun: true,
    items: `Herd; Backrohr=Backofen; Mikrowelle; Kühlschrank; Gefrierschrank=Tiefkühler; Gefriertruhe=Tiefkühltruhe; Geschirrspüler=Spülmaschine=Geschirrspülmaschine; Dunstabzug=Dunstabzugshaube; Kaffeemaschine; Espressomaschine; Espressokocher; Kaffeemühle; French Press; Wasserkocher; Toaster; Sandwichtoaster; Waffeleisen; Mixer; Handmixer; Stabmixer=Pürierstab; Standmixer; Küchenmaschine; Brotbackautomat; Brotschneidemaschine; Reiskocher; Eierkocher; Fritteuse; Heißluftfritteuse=Airfryer; Dampfgarer; Druckkochtopf=Kelomat=Schnellkochtopf; Griller=Kontaktgrill; Raclettegerät; Fonduetopf=Fondue; Entsafter; Eismaschine; Popcornmaschine; Fleischwolf=Faschiermaschine; Küchenwaage=Waage; Dörrautomat; Sodamaschine; Milchaufschäumer; Vakuumierer; Allesschneider; Crêpe-Platte; Getreidemühle
Topf; Kochtopf; Kasserolle; Pfanne; Bratpfanne; Wok; Reindl; Bräter; Auflaufform; Backblech; Backform; Springform; Gugelhupfform; Kastenform; Muffinform; Tortenring; Kuchengitter; Simperl; Deckel; Römertopf
Teller; Suppenteller; Dessertteller; Untertasse; Tasse; Häferl=Becher; Glas; Weinglas; Bierkrug; Schüssel; Schale; Salatschüssel; Suppenschüssel=Terrine; Platte; Krug; Karaffe; Kanne; Teekanne; Kaffeekanne; Thermoskanne; Zuckerdose; Eierbecher; Salzstreuer; Pfeffermühle; Butterdose; Brotkorb; Brotdose=Brotkasten; Tablett; Untersetzer; Jausenbox=Jausendose; Vorratsdose; Rexglas=Einmachglas=Einweckglas; Flasche; Schnapsglas=Stamperl; Sektglas; Milchkännchen; Sauciere; Tortenplatte; Etagere
Messer; Brotmesser; Küchenmesser; Kochmesser; Schälmesser; Buttermesser; Steakmesser; Wetzstahl=Messerschärfer; Gabel; Kuchengabel; Fleischgabel; Löffel; Suppenlöffel; Kaffeelöffel=Teelöffel; Kochlöffel; Schöpfer=Schöpflöffel=Schöpfkelle=Suppenschöpfer; Schaumlöffel=Lochschöpfer; Essstäbchen=Stäbchen; Schneebesen; Pfannenwender=Bratenwender; Teigschaber=Gummihund=Gummispachtel; Teigkarte; Nudelwalker=Nudelholz=Teigrolle; Schneidbrett; Reibe=Raffel; Muskatreibe; Käsereibe; Käsehobel; Gemüsehobel; Sparschäler=Schäler=Erdäpfelschäler=Kartoffelschäler; Knoblauchpresse; Zitronenpresse; Kartoffelpresse=Erdäpfelpresse; Erdäpfelstampfer=Kartoffelstampfer; Spätzlehobel=Nockerlhobel=Spätzlesieb; Passiergerät=Flotte Lotte; Schnitzelklopfer=Fleischklopfer; Dosenöffner; Flaschenöffner; Korkenzieher=Stoppelzieher; Nussknacker; Mörser; Stößel; Trichter; Sieb; Nudelsieb; Teesieb; Messbecher; Kochthermometer=Bratenthermometer; Eieruhr=Küchenwecker; Backpinsel; Dressiersack=Spritzsack; Ausstecher=Keksausstecher; Eisportionierer; Pizzaschneider=Pizzarad; Pizzastein; Salatschleuder; Salatbesteck; Eierschneider; Grillzange; Küchenschere; Apfelentkerner; Kirschentkerner; Holzspieß; Tortenheber; Zestenreißer; Austernmesser; Geflügelschere; Nudelmaschine
Geschirrtuch; Topflappen; Ofenhandschuh; Schürze; Schwamm; Abwaschbürste=Spülbürste; Geschirrständer=Abtropfgestell; Mistkübel=Mülleimer; Küchenrolle; Alufolie; Frischhaltefolie; Backpapier; Serviette; Abwasch=Spüle=Spülbecken; Wasserhahn; Gewürzregal; Kaffeefilter; Kochbuch; Tischtuch`,
  },
  {
    id: "all-009",
    title: "Fahrzeuge und Verkehrsmittel",
    hint: "Land, Wasser, Luft und Weltraum",
    level: 1,
    noun: true,
    items: `Auto=PKW=Personenkraftwagen=Automobil; Elektroauto=E-Auto; Sportwagen; Cabrio=Cabriolet; Kombi; Limousine; Geländewagen=Jeep; SUV; Kleinwagen; Oldtimer; Rennauto=Rennwagen; Taxi; Rettung=Rettungswagen=Krankenwagen; Polizeiauto=Streifenwagen; Feuerwehrauto; Leichenwagen; Lieferwagen; Kleinbus=Van; Campingbus=Campervan; Wohnmobil; Wohnwagen; Anhänger; Go-Kart=Kart; Quad; Buggy; Golfwagen=Golfcart; Bus=Autobus; Reisebus; Schulbus; Doppeldeckerbus; Linienbus; O-Bus=Oberleitungsbus; Lastwagen=LKW=Lastkraftwagen=Laster; Sattelschlepper; Tankwagen; Müllwagen=Mistwagen; Pick-up; Abschleppwagen; Bagger; Kran=Kranwagen; Planierraupe; Betonmischer; Walze=Straßenwalze; Radlader; Muldenkipper; Gabelstapler=Stapler; Traktor; Mähdrescher; Pistenraupe=Pistengerät; Schneepflug; Kehrmaschine; Panzer; Einsatzfahrzeug
Motorrad; Moped; Mofa; Motorroller=Vespa; Dreirad; Trike; Beiwagenmaschine; Fahrrad=Rad; E-Bike=Elektrofahrrad; Mountainbike; Rennrad; Lastenrad; Tandem; Einrad; Hochrad; Liegerad; Laufrad; BMX-Rad=BMX; Damenrad; Rikscha; Tuk-Tuk; Roller=Tretroller=Scooter; E-Scooter=E-Roller; Skateboard; Longboard; Rollschuh; Inlineskates=Inlineskater; Segway; Hoverboard; Bobby-Car=Rutschauto; Rollstuhl; Kinderwagen; Draisine; Tretauto; Seifenkiste; Leiterwagen; Schubkarre=Scheibtruhe; Einkaufswagen
Zug=Eisenbahn=Bahn; Schnellzug; Güterzug; Nachtzug; Regionalzug; S-Bahn=Schnellbahn; U-Bahn; Straßenbahn=Bim=Tram=Tramway; Lokomotive=Lok; Dampflok=Dampflokomotive; Elektrolok; Diesellok; Triebwagen; Waggon; Magnetschwebebahn; Einschienenbahn; Zahnradbahn; Standseilbahn; Schmalspurbahn; Hochgeschwindigkeitszug; Seilbahn; Gondel; Sessellift=Sesselbahn; Schlepplift; Aufzug=Lift; Rolltreppe; Bummelzug; Liliputbahn
Kutsche; Fiaker; Pferdewagen; Planwagen; Schlitten=Rodel; Pferdeschlitten; Hundeschlitten; Bob; Motorschlitten=Schneemobil=Skidoo; Ski=Schi; Snowboard; Streitwagen; Sänfte; Pferd; Kamel; Ochsenkarren; Esel; Elefant
Schiff; Boot; Ruderboot; Segelboot; Segelschiff; Motorboot; Schlauchboot; Elektroboot; Tretboot; Paddelboot; Kanu; Kajak; Floß; Fähre; Dampfschiff=Dampfer; Kreuzfahrtschiff; Frachtschiff=Frachter; Containerschiff; Tanker=Öltanker; Yacht=Jacht; Katamaran; Trimaran; Kutter=Fischkutter; Fischerboot; Rettungsboot; U-Boot=Unterseeboot; Eisbrecher; Flugzeugträger; Kriegsschiff; Hausboot; Raddampfer; Tragflügelboot=Tragflächenboot; Luftkissenboot=Hovercraft; Jetski=Wassermotorrad; Surfbrett; Windsurfer; Stand-up-Paddle-Board=SUP; Zille; Plätte; Schlepper; Schubverband; Galeere; Wikingerschiff; Ausflugsschiff; Lastkahn=Kahn; Einbaum
Flugzeug=Flieger; Passagierflugzeug; Düsenflugzeug=Düsenjet=Jet; Propellerflugzeug; Privatjet; Segelflugzeug; Wasserflugzeug; Doppeldecker; Löschflugzeug; Kampfjet=Kampfflugzeug; Frachtflugzeug; Hubschrauber=Helikopter; Rettungshubschrauber; Tragschrauber=Gyrocopter; Heißluftballon=Ballon; Zeppelin=Luftschiff; Paragleiter=Gleitschirm; Drachenflieger=Hängegleiter; Fallschirm; Ultraleichtflugzeug; Drohne; Flugtaxi; Jetpack; Rakete; Raumschiff; Raumfähre=Space Shuttle; Raumkapsel; Mondauto=Mondfahrzeug; Raumstation; Satellit; Marsrover; Ufo; Zipline=Flying Fox`,
  },
  {
    id: "all-010",
    title: "Amtssprachen der EU",
    hint: "Alle 24",
    level: 2,
    items: `Bulgarisch; Dänisch; Deutsch; Englisch; Estnisch; Finnisch; Französisch; Griechisch; Irisch=Gälisch; Italienisch; Kroatisch; Lettisch; Litauisch; Maltesisch; Niederländisch=Holländisch; Polnisch; Portugiesisch; Rumänisch; Schwedisch; Slowakisch; Slowenisch; Spanisch; Tschechisch; Ungarisch`,
  },
  {
    id: "all-011",
    title: "Währungen",
    hint: "Heutige und frühere",
    level: 2,
    noun: true,
    items: `Euro; US-Dollar=Dollar=Amerikanischer Dollar; Pfund=Britisches Pfund=Pfund Sterling; Schweizer Franken=Franken=Franc; Yen; Yuan=Renminbi; Won; Rupie; Rubel; Złoty; Tschechische Krone=Krone; Dänische Krone; Schwedische Krone; Norwegische Krone; Isländische Krone; Forint; Leu; Lew; Dinar; Kuna; Lek; Denar; Konvertible Mark; Hrywnja; Türkische Lira=Lira; Lari; Dram; Manat; Tenge; Som; Sum; Somoni; Schekel=Shekel; Rial; Riyal; Dirham; Libanesisches Pfund; Ägyptisches Pfund; Syrisches Pfund; Afghani; Taka; Ngultrum; Kyat; Baht; Kip; Riel; Dong; Ringgit; Rupiah; Tugrik; Rufiyaa; Pataca; Kanadischer Dollar; Australischer Dollar; Neuseeland-Dollar; Hongkong-Dollar; Singapur-Dollar; Taiwan-Dollar; Peso; Mexikanischer Peso; Argentinischer Peso; Real; Sol; Bolívar; Boliviano; Guaraní; Quetzal; Lempira; Córdoba; Colón; Balboa; Gourde; Rand; Naira; Cedi; Birr; Nakfa; Kenia-Schilling; Tansania-Schilling; Uganda-Schilling; CFA-Franc; Kwanza; Kwacha; Metical; Pula; Loti; Lilangeni; Dalasi; Leone; Ouguiya; Ariary; Escudo; Dobra; Jamaika-Dollar; Paʻanga; Tala; Vatu; Kina
Schilling=Österreichischer Schilling; D-Mark=Mark=Deutsche Mark; Reichsmark; Italienische Lira; Französischer Franc; Belgischer Franc; Gulden; Peseta; Drachme; Tolar; Slowakische Krone; Estnische Krone; Lats; Litas; Finnmark=Markka; Österreichische Krone; Dukat; Taler; Kreuzer; Groschen; Heller; Denarius; Sesterz; Talent; Dublone`,
    extra: `Bitcoin; Ether; Cent`,
  },
  {
    id: "all-012",
    title: "Pokerblätter",
    hint: "Vom höchsten bis zum niedrigsten",
    level: 3,
    items: `Royal Flush; Straight Flush; Vierling=Poker=Four of a Kind; Full House; Flush=Farbe; Straße=Straight; Drilling=Three of a Kind; Zwei Paare=Two Pair=Doppelpaar=Zwei Paar; Paar=Ein Paar=Pair=One Pair; Höchste Karte=High Card=Hohe Karte`,
    extra: `Fünfling=Five of a Kind`,
  },
];

export default alltag;
