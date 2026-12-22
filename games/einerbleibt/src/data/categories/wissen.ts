// Themengruppe „Wissen & Technik“.
import type { RawCategory } from "../schema.js";

const wissen: RawCategory[] = [
  {
    id: "wis-001",
    title: "Chemische Elemente",
    hint: "Alle 118, ausgeschrieben",
    level: 2,
    items: `Wasserstoff=Hydrogenium; Helium; Lithium; Beryllium; Bor; Kohlenstoff; Stickstoff; Sauerstoff; Fluor; Neon; Natrium; Magnesium; Aluminium=Alu; Silicium=Silizium; Phosphor; Schwefel; Chlor; Argon; Kalium; Calcium=Kalzium; Scandium; Titan; Vanadium=Vanadin; Chrom; Mangan; Eisen; Cobalt=Kobalt; Nickel; Kupfer; Zink; Gallium; Germanium; Arsen; Selen; Brom; Krypton; Rubidium; Strontium; Yttrium; Zirconium=Zirkonium; Niob; Molybdän; Technetium; Ruthenium; Rhodium; Palladium; Silber; Cadmium=Kadmium; Indium; Zinn; Antimon; Tellur; Iod=Jod; Xenon; Caesium=Cäsium; Barium; Lanthan; Cer; Praseodym; Neodym; Promethium; Samarium; Europium; Gadolinium; Terbium; Dysprosium; Holmium; Erbium; Thulium; Ytterbium; Lutetium; Hafnium; Tantal; Wolfram; Rhenium; Osmium; Iridium; Platin; Gold; Quecksilber; Thallium; Blei; Bismut=Wismut; Polonium; Astat; Radon; Francium; Radium; Actinium; Thorium; Protactinium; Uran; Neptunium; Plutonium; Americium; Curium; Berkelium; Californium; Einsteinium; Fermium; Mendelevium; Nobelium; Lawrencium; Rutherfordium; Dubnium; Seaborgium; Bohrium; Hassium; Meitnerium; Darmstadtium; Roentgenium; Copernicium; Nihonium; Flerovium; Moscovium; Livermorium; Tenness=Tennessine; Oganesson`,
  },
  {
    id: "wis-002",
    title: "Buchstaben des griechischen Alphabets",
    level: 2,
    strict: true,
    items: `Alpha; Beta; Gamma; Delta; Epsilon; Zeta; Eta; Theta=Teta; Iota=Jota; Kappa; Lambda=Lamda; My=Mu; Ny=Nu; Xi; Omikron=Omicron; Pi; Rho=Ro; Sigma; Tau; Ypsilon=Upsilon; Phi=Fi; Chi; Psi; Omega`,
  },
  {
    id: "wis-003",
    title: "Wörter des internationalen Funkalphabets",
    hint: "So wird im Flugfunk buchstabiert",
    level: 2,
    items: `Alfa=Alpha; Bravo; Charlie=Charly; Delta; Echo; Foxtrot=Foxtrott; Golf; Hotel; India=Indien; Juliett=Juliet=Julia; Kilo; Lima; Mike; November; Oscar=Oskar; Papa; Quebec; Romeo; Sierra; Tango; Uniform; Victor=Viktor; Whiskey=Whisky; X-Ray; Yankee; Zulu`,
  },
  {
    id: "wis-004",
    title: "Maßeinheiten mit eigenem Namen im SI",
    hint: "7 Basiseinheiten und 22 abgeleitete",
    level: 3,
    items: `Meter; Kilogramm; Sekunde; Ampere; Kelvin; Mol; Candela; Radiant; Steradiant; Hertz; Newton; Pascal; Joule; Watt; Coulomb; Volt; Farad; Ohm; Siemens; Weber; Tesla; Henry; Grad Celsius=Celsius; Lumen; Lux; Becquerel; Gray; Sievert; Katal`,
    extra: `Gramm; Tonne; Liter; Minute; Stunde; Tag; Bar; Elektronvolt; Hektar; Dezibel=Bel`,
  },
  {
    id: "wis-005",
    title: "Knochen des Menschen",
    hint: "Deutsch oder lateinisch",
    level: 3,
    noun: true,
    items: `Schädel=Schädelknochen=Cranium; Stirnbein=Os frontale; Scheitelbein=Os parietale; Schläfenbein=Os temporale; Hinterhauptbein=Hinterhauptsbein=Os occipitale; Keilbein=Os sphenoidale; Siebbein=Os ethmoidale; Nasenbein; Jochbein=Wangenknochen=Backenknochen; Tränenbein; Gaumenbein; Pflugscharbein=Vomer; Oberkiefer=Oberkieferknochen=Maxilla; Unterkiefer=Unterkieferknochen=Mandibula=Kiefer; Zungenbein=Hyoid; Hammer=Malleus; Amboss=Incus; Steigbügel=Stapes; Untere Nasenmuschel=Nasenmuschel
Atlas; Axis; Halswirbel; Brustwirbel; Lendenwirbel; Wirbel=Wirbelsäule; Kreuzbein=Sacrum; Steißbein=Os coccygis; Brustbein=Sternum; Rippe; Schlüsselbein=Clavicula; Schulterblatt=Scapula
Oberarmknochen=Oberarm=Humerus; Elle=Ulna; Speiche=Radius; Kahnbein=Skaphoid; Mondbein; Dreiecksbein; Erbsenbein; Großes Vieleckbein=Vieleckbein=Trapezbein; Kleines Vieleckbein=Trapezoid; Kopfbein; Hakenbein; Handwurzelknochen=Handwurzel; Mittelhandknochen=Mittelhand; Fingerknochen=Fingerglied=Phalanx=Finger
Hüftbein=Hüftknochen; Darmbein=Ilium; Sitzbein=Ischium; Schambein=Pubis; Becken=Beckenknochen; Oberschenkelknochen=Oberschenkel=Femur; Kniescheibe=Patella; Schienbein=Tibia; Wadenbein=Fibula; Sprungbein=Talus; Fersenbein=Calcaneus; Würfelbein; Fußwurzelknochen=Fußwurzel; Mittelfußknochen=Mittelfuß; Zehenknochen=Zehenglied=Zehe; Sesambein`,
  },
  {
    id: "wis-006",
    title: "Körperteile und Organe",
    hint: "Außen und innen",
    level: 1,
    noun: true,
    items: `Kopf; Haar; Kopfhaut; Stirn; Schläfe; Auge; Augenbraue; Wimper; Augenlid=Lid; Pupille; Iris; Netzhaut; Hornhaut; Linse; Ohr; Ohrläppchen; Ohrmuschel; Trommelfell; Hammer; Amboss; Steigbügel; Schnecke; Nase; Nasenloch; Nasenflügel; Nasenrücken; Wange=Backe; Mund; Lippe; Oberlippe; Unterlippe; Zahn; Zahnfleisch; Zunge; Gaumen; Zäpfchen; Mandel; Kinn; Kiefer; Unterkiefer; Oberkiefer; Bart; Gesicht; Hals; Nacken=Genick; Kehlkopf; Adamsapfel; Kehle; Rachen; Speiseröhre; Luftröhre; Schilddrüse; Stimmband; Speicheldrüse
Schulter; Achsel=Achselhöhle; Arm; Oberarm; Ellbogen=Ellenbogen; Unterarm; Handgelenk; Hand; Handfläche; Handrücken; Finger; Daumen; Zeigefinger; Mittelfinger; Ringfinger; Kleiner Finger; Fingernagel=Nagel; Fingerkuppe; Faust; Knöchel=Fußknöchel; Brust; Busen; Brustwarze; Brustkorb; Bauch; Bauchnabel=Nabel; Rücken; Kreuz; Taille; Hüfte; Becken; Leiste; Po=Popo=Hintern=Gesäß; Bein; Oberschenkel; Knie; Kniekehle; Kniescheibe; Unterschenkel; Wade; Schienbein; Fuß; Ferse; Fußsohle=Sohle; Rist; Zehe=Zeh; Große Zehe=Großer Zeh; Zehennagel; Achillessehne
Gehirn=Hirn; Kleinhirn; Großhirn; Rückenmark; Nerv; Herz; Lunge; Lungenflügel; Bronchie; Zwerchfell; Magen; Darm; Dünndarm; Dickdarm; Zwölffingerdarm; Blinddarm; Mastdarm; After; Leber; Gallenblase=Galle; Bauchspeicheldrüse=Pankreas; Milz; Niere; Nebenniere; Harnblase=Blase; Harnleiter; Harnröhre; Gebärmutter; Eierstock; Eileiter; Scheide=Vagina; Vulva; Penis; Hoden; Prostata; Vorhaut; Klitoris; Thymusdrüse=Thymus; Hypophyse; Lymphknoten; Blut; Ader=Blutgefäß; Vene; Arterie=Schlagader; Aorta; Kapillare; Haut; Muskel; Bizeps; Trizeps; Sehne; Band; Kreuzband; Meniskus; Bandscheibe; Knorpel; Gelenk; Knochen; Knochenmark; Skelett; Wirbel; Wirbelsäule; Rippe; Schlüsselbein; Schulterblatt; Brustbein; Schädel; Elle; Speiche; Steißbein; Kreuzbein; Wadenbein; Fersenbein; Nebenhöhle=Nasennebenhöhle; Augapfel; Sehnerv; Zahnwurzel; Rumpf; Schweißdrüse; Pore`,
  },
  {
    id: "wis-007",
    title: "Geometrische Formen und Körper",
    level: 2,
    noun: true,
    items: `Punkt; Gerade; Strecke; Strahl; Linie; Winkel; Kreis; Halbkreis; Kreisring; Kreisbogen; Kreissektor=Kreisausschnitt; Kreissegment=Kreisabschnitt; Ellipse; Oval; Dreieck; Gleichseitiges Dreieck; Gleichschenkeliges Dreieck=Gleichschenkliges Dreieck; Rechtwinkeliges Dreieck=Rechtwinkliges Dreieck; Viereck; Quadrat; Rechteck; Parallelogramm; Raute=Rhombus; Trapez; Deltoid=Drachenviereck=Drache; Fünfeck=Pentagon; Sechseck=Hexagon; Siebeneck=Heptagon; Achteck=Oktogon; Neuneck; Zehneck; Zwölfeck; Vieleck=Polygon; Stern=Pentagramm; Hexagramm; Herz; Sichel; Spirale; Parabel; Hyperbel; Kreuz; Pfeil
Würfel=Kubus=Hexaeder; Quader; Kugel; Halbkugel; Zylinder; Hohlzylinder; Kegel; Kegelstumpf; Pyramide; Pyramidenstumpf; Dreiseitige Pyramide; Prisma; Dreiecksprisma; Sechsecksprisma; Tetraeder; Oktaeder; Dodekaeder; Ikosaeder; Torus=Ring; Ellipsoid; Paraboloid; Hyperboloid; Rhomboeder; Rhomboid; Parallelepiped=Spat; Antiprisma; Kuboktaeder; Kugelkappe=Kugelkalotte; Kugelsegment; Kugelsektor; Obelisk; Keil; Helix=Schraubenlinie; Möbiusband=Möbiusschleife; Polyeder; Kleinsche Flasche; Tesserakt=Hyperwürfel; Zykloide; Astroide; Kardioide; Fraktal; Simplex`,
  },
  {
    id: "wis-008",
    title: "Schulfächer",
    hint: "Was auf einem Stundenplan stehen kann",
    level: 1,
    items: `Mathematik=Mathe; Deutsch; Englisch; Französisch; Italienisch; Spanisch; Russisch; Latein; Altgriechisch=Griechisch; Tschechisch; Slowenisch; Kroatisch=Bosnisch/Kroatisch/Serbisch=BKS; Ungarisch; Türkisch; Chinesisch; Polnisch; Portugiesisch; Slowakisch; Arabisch; Biologie=Bio=Biologie und Umweltbildung=Biologie und Umweltkunde; Physik; Chemie; Geschichte=Geschichte und Politische Bildung; Politische Bildung=Politik; Geografie=Geographie=Erdkunde=Geografie und wirtschaftliche Bildung=GWK=Geografie und Wirtschaftskunde; Wirtschaft=Wirtschaftskunde; Musik=Musikerziehung; Kunst=Kunst und Gestaltung=Bildnerische Erziehung=Zeichnen; Werken=Technik und Design=Technisches Werken; Textiles Werken=Handarbeiten; Turnen=Bewegung und Sport=Sport=Leibesübungen; Religion; Ethik; Sachunterricht; Lesen; Schreiben; Rechnen; Informatik; Digitale Grundbildung; Psychologie=Psychologie und Philosophie; Philosophie; Darstellende Geometrie=DG; Geometrisches Zeichnen=GZ; Technisches Zeichnen; Kochen=Ernährung und Haushalt=Ernährung; Hauswirtschaft; Berufsorientierung; Rechnungswesen=Buchhaltung; Betriebswirtschaft=Betriebswirtschaftslehre=BWL; Volkswirtschaft=Volkswirtschaftslehre=VWL; Recht=Rechtskunde; Maschinschreiben=Textverarbeitung=Tastaturschreiben; Stenografie; Elektrotechnik; Elektronik; Maschinenbau; Mechanik; Programmieren; Werkstätte; Labor=Laboratorium; Theater=Darstellendes Spiel=Theaterspiel; Chor; Instrumentalunterricht; Verkehrserziehung; Soziales Lernen; Pädagogik; Didaktik; Gesundheitslehre; Servieren=Service=Servierkunde; Schach; Schwimmen; Förderunterricht; Deutsch als Zweitsprache; Kreatives Schreiben; Medienbildung=Medienkunde; Astronomie; Projektmanagement; Marketing; Naturwissenschaften; Gebärdensprache`,
  },
];

export default wissen;
