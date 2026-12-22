// Themengruppe „Länder & Städte“. Staaten: 193 UN-Mitglieder; Vatikanstadt, Palästina, Kosovo, Taiwan & Co. gelten zusätzlich.
import type { RawCategory } from "../schema.js";

const EUROPA = `Albanien; Andorra; Belgien; Bosnien und Herzegowina=Bosnien-Herzegowina=Bosnien; Bulgarien; Dänemark; Deutschland; Estland; Finnland; Frankreich; Griechenland; Irland; Island; Italien; Kroatien; Lettland; Liechtenstein; Litauen; Luxemburg; Malta; Moldau=Moldawien=Republik Moldau; Monaco; Montenegro
Niederlande=Holland; Nordmazedonien=Mazedonien; Norwegen; Österreich; Polen; Portugal; Rumänien; Russland; San Marino; Schweden; Schweiz; Serbien; Slowakei; Slowenien; Spanien; Tschechien=Tschechische Republik; Ukraine; Ungarn; Vereinigtes Königreich=Großbritannien=UK=England; Weißrussland=Belarus`;
const AFRIKA = `Ägypten; Algerien; Angola; Äquatorialguinea; Äthiopien; Benin; Botsuana=Botswana; Burkina Faso; Burundi; Dschibuti=Djibouti; Elfenbeinküste=Côte d’Ivoire=Cote d'Ivoire; Eritrea; Eswatini=Swasiland; Gabun; Gambia; Ghana; Guinea; Guinea-Bissau; Kamerun; Kap Verde=Cabo Verde=Kapverden; Kenia=Kenya; Komoren
Demokratische Republik Kongo=DR Kongo=Kongo-Kinshasa=Kongo Kinshasa; Republik Kongo=Kongo-Brazzaville=Kongo Brazzaville; Lesotho; Liberia; Libyen; Madagaskar; Malawi; Mali; Marokko; Mauretanien; Mauritius; Mosambik; Namibia; Niger; Nigeria; Ruanda; Sambia; São Tomé und Príncipe=Sao Tome=São Tomé; Senegal; Seychellen; Sierra Leone; Simbabwe=Zimbabwe; Somalia; Südafrika; Sudan; Südsudan; Tansania; Togo; Tschad; Tunesien; Uganda; Zentralafrikanische Republik=Zentralafrika`;
const ASIEN = `Afghanistan; Armenien; Aserbaidschan; Bahrain; Bangladesch; Bhutan; Brunei; China=Volksrepublik China; Georgien; Indien; Indonesien; Irak; Iran; Israel; Japan; Jemen; Jordanien; Kambodscha; Kasachstan; Katar=Qatar; Kirgisistan=Kirgistan=Kirgisien; Kuwait; Laos; Libanon; Malaysia; Malediven; Mongolei; Myanmar=Burma=Birma; Nepal; Nordkorea; Oman; Osttimor=Timor-Leste; Pakistan; Philippinen; Saudi-Arabien; Singapur; Sri Lanka; Südkorea; Syrien; Tadschikistan; Thailand; Türkei; Turkmenistan; Usbekistan; Vereinigte Arabische Emirate=VAE=Emirate; Vietnam; Zypern`;
const AMERIKA = `Antigua und Barbuda=Antigua; Argentinien; Bahamas; Barbados; Belize; Bolivien; Brasilien; Chile; Costa Rica; Dominica; Dominikanische Republik; Ecuador; El Salvador; Grenada; Guatemala; Guyana; Haiti; Honduras; Jamaika; Kanada; Kolumbien; Kuba; Mexiko; Nicaragua; Panama; Paraguay; Peru
St. Kitts und Nevis=St. Kitts=Saint Kitts und Nevis=St. Christopher und Nevis; St. Lucia=Saint Lucia=Santa Lucia; St. Vincent und die Grenadinen=St. Vincent=Saint Vincent; Suriname=Surinam; Trinidad und Tobago=Trinidad; Uruguay; Vereinigte Staaten=USA=Vereinigte Staaten von Amerika=US=Amerika; Venezuela`;
const OZEANIEN = `Australien; Fidschi=Fiji; Kiribati; Marshallinseln; Mikronesien=Föderierte Staaten von Mikronesien; Nauru; Neuseeland; Palau; Papua-Neuguinea; Salomonen=Salomoninseln; Samoa; Tonga; Tuvalu; Vanuatu`;

const HAUPTSTAEDTE_EUROPA = `Tirana; Andorra la Vella; Brüssel; Sarajevo; Sofia; Kopenhagen; Berlin; Tallinn; Helsinki; Paris; Athen; Dublin; Reykjavík; Rom; Zagreb; Riga; Vaduz; Vilnius=Wilna; Luxemburg=Luxemburg-Stadt; Valletta=La Valletta; Chișinău=Chisinau=Kischinau; Monaco; Podgorica; Amsterdam; Skopje; Oslo; Wien; Warschau; Lissabon; Bukarest; Moskau; San Marino; Stockholm; Bern; Belgrad; Bratislava=Pressburg; Laibach=Ljubljana; Madrid; Prag; Kiew=Kyjiw=Kyiv; Budapest; London; Minsk`;

const welt: RawCategory[] = [
  {
    id: "wel-001",
    title: "Hauptstädte in Europa",
    hint: "Ganz Europa, nicht nur EU",
    level: 1,
    items: HAUPTSTAEDTE_EUROPA,
    extra: `Vatikanstadt=Vatikan; Pristina=Prishtina; Nikosia; Ankara; Tiflis; Jerewan=Eriwan; Baku; Astana; Tórshavn; Gibraltar; Douglas; Edinburgh; Cardiff; Belfast`,
  },
  {
    id: "wel-002",
    title: "Länder in Europa",
    level: 1,
    items: EUROPA,
    extra: `Vatikanstadt=Vatikan=Vatikanstaat; Kosovo; Türkei; Zypern; Georgien; Armenien; Aserbaidschan; Kasachstan`,
  },
  {
    id: "wel-003",
    title: "Mitgliedsländer der EU",
    hint: "Stand Dezember 2026",
    level: 1,
    items: `Belgien; Bulgarien; Dänemark; Deutschland; Estland; Finnland; Frankreich; Griechenland; Irland; Italien; Kroatien; Lettland; Litauen; Luxemburg; Malta; Niederlande=Holland; Österreich; Polen; Portugal; Rumänien; Schweden; Slowakei; Slowenien; Spanien; Tschechien=Tschechische Republik; Ungarn; Zypern`,
  },
  {
    id: "wel-004",
    title: "Länder mit dem Euro als Währung",
    hint: "Stand Dezember 2026",
    level: 2,
    items: `Belgien; Bulgarien; Deutschland; Estland; Finnland; Frankreich; Griechenland; Irland; Italien; Kroatien; Lettland; Litauen; Luxemburg; Malta; Niederlande=Holland; Österreich; Portugal; Slowakei; Slowenien; Spanien; Zypern`,
    extra: `Andorra; Monaco; San Marino; Vatikanstadt=Vatikan; Kosovo; Montenegro`,
  },
  { id: "wel-005", title: "Länder in Afrika", level: 2, items: AFRIKA, extra: `Westsahara; Somaliland` },
  { id: "wel-006", title: "Länder in Asien", level: 2, items: ASIEN, extra: `Palästina; Taiwan; Russland; Ägypten` },
  { id: "wel-007", title: "Länder in Nord-, Mittel- und Südamerika", hint: "Auch die Karibik zählt", level: 2, items: AMERIKA },
  {
    id: "wel-008",
    title: "Länder der Erde",
    level: 1,
    items: [EUROPA, AFRIKA, ASIEN, AMERIKA, OZEANIEN].join("\n"),
    extra: `Vatikanstadt=Vatikan=Vatikanstaat; Kosovo; Palästina; Taiwan; Westsahara; Cookinseln; Niue; Grönland; Schottland; Wales; Nordirland`,
  },
  {
    id: "wel-009",
    title: "Hauptstädte außerhalb Europas",
    level: 3,
    places: true,
    items: `Kairo; Algier; Luanda; Malabo=Ciudad de la Paz; Addis Abeba; Porto-Novo; Gaborone; Ouagadougou=Wagadugu; Gitega=Bujumbura; Dschibuti; Yamoussoukro; Asmara; Mbabane=Lobamba; Libreville; Banjul; Accra; Conakry; Bissau; Yaoundé=Jaunde; Praia; Nairobi; Moroni; Kinshasa; Brazzaville; Maseru; Monrovia; Tripolis; Antananarivo; Lilongwe; Bamako; Rabat; Nouakchott; Port Louis; Maputo; Windhoek=Windhuk; Niamey; Abuja; Kigali; Lusaka; São Tomé; Dakar; Victoria; Freetown; Harare; Mogadischu; Pretoria=Tshwane; Khartum; Juba=Dschuba; Dodoma; Lomé; N’Djamena; Tunis; Kampala; Bangui
Kabul; Jerewan=Eriwan; Baku; Manama; Dhaka; Thimphu; Bandar Seri Begawan; Peking=Beijing; Tiflis=Tbilissi; Neu-Delhi=Delhi=New Delhi; Jakarta; Bagdad; Teheran; Jerusalem; Tokio=Tokyo; Sanaa; Amman; Phnom Penh; Astana=Nur-Sultan; Doha; Bischkek; Kuwait-Stadt=Kuwait; Vientiane; Beirut; Kuala Lumpur; Malé; Ulaanbaatar=Ulan Bator=Ulan-Bator; Naypyidaw; Kathmandu; Pjöngjang; Maskat; Dili; Islamabad; Manila; Riad; Singapur; Colombo=Sri Jayewardenepura Kotte=Kotte; Seoul; Damaskus; Duschanbe; Bangkok; Ankara; Aschgabat; Taschkent; Abu Dhabi; Hanoi; Nikosia
St. John’s; Buenos Aires; Nassau; Bridgetown; Belmopan; Sucre=La Paz; Brasília=Brasilia; Santiago de Chile=Santiago; San José; Roseau; Santo Domingo; Quito; San Salvador; St. George’s; Guatemala-Stadt; Georgetown; Port-au-Prince; Tegucigalpa; Kingston; Ottawa; Bogotá; Havanna; Mexiko-Stadt; Managua; Panama-Stadt; Asunción; Lima; Basseterre; Castries; Kingstown; Paramaribo; Port of Spain; Montevideo; Washington=Washington, D.C.=Washington DC; Caracas
Canberra; Suva; Tarawa=South Tarawa; Majuro; Palikir; Yaren; Wellington; Ngerulmud=Melekeok; Port Moresby; Honiara; Apia; Nukuʻalofa; Funafuti; Port Vila`,
    extra: `Taipeh; Ramallah; Kapstadt; Bloemfontein; Den Haag; Nuuk; El Aaiún`,
  },
  {
    id: "wel-010",
    title: "Bundesländer Deutschlands",
    level: 1,
    items: `Baden-Württemberg; Bayern; Berlin; Brandenburg; Bremen; Hamburg; Hessen; Mecklenburg-Vorpommern; Niedersachsen; Nordrhein-Westfalen=NRW; Rheinland-Pfalz; Saarland; Sachsen; Sachsen-Anhalt; Schleswig-Holstein; Thüringen`,
  },
  {
    id: "wel-011",
    title: "Kantone der Schweiz",
    hint: "Halbkantone einzeln",
    level: 3,
    items: `Aargau; Appenzell Ausserrhoden=Ausserrhoden; Appenzell Innerrhoden=Innerrhoden; Basel-Landschaft=Baselland; Basel-Stadt; Bern; Freiburg=Fribourg; Genf; Glarus; Graubünden; Jura; Luzern; Neuenburg=Neuchâtel; Nidwalden; Obwalden; Schaffhausen; Schwyz; Solothurn; St. Gallen; Tessin=Ticino; Thurgau; Uri; Waadt=Vaud; Wallis; Zug; Zürich`,
  },
  {
    id: "wel-012",
    title: "Bundesstaaten der USA",
    level: 2,
    items: `Alabama; Alaska; Arizona; Arkansas; Colorado; Connecticut; Delaware; Florida; Georgia; Hawaii; Idaho; Illinois; Indiana; Iowa; Kalifornien=California; Kansas; Kentucky; Louisiana; Maine; Maryland; Massachusetts; Michigan; Minnesota; Mississippi; Missouri; Montana; Nebraska; Nevada; New Hampshire; New Jersey; New Mexico=Neu-Mexiko; New York; North Carolina; North Dakota; Ohio; Oklahoma; Oregon; Pennsylvania=Pennsylvanien; Rhode Island; South Carolina; South Dakota; Tennessee; Texas; Utah; Vermont; Virginia; Washington; West Virginia; Wisconsin; Wyoming`,
  },
  {
    id: "wel-013",
    title: "Länder am Mittelmeer",
    level: 2,
    items: `Ägypten; Albanien; Algerien; Bosnien und Herzegowina=Bosnien-Herzegowina=Bosnien; Frankreich; Griechenland; Israel; Italien; Kroatien; Libanon; Libyen; Malta; Marokko; Monaco; Montenegro; Slowenien; Spanien; Syrien; Tunesien; Türkei; Zypern`,
    extra: `Palästina; Gibraltar; Nordzypern`,
  },
  {
    id: "wel-014",
    title: "Nachbarländer Deutschlands",
    level: 1,
    items: `Belgien; Dänemark; Frankreich; Luxemburg; Niederlande=Holland; Österreich; Polen; Schweiz; Tschechien=Tschechische Republik`,
  },
];

export default welt;
