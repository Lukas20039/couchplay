// Themengruppe „Geschichte“.
import type { RawCategory } from "../schema.js";

const geschichte: RawCategory[] = [
  {
    id: "ges-001",
    title: "Präsidenten der USA",
    hint: "George Washington bis heute",
    level: 2,
    persons: true,
    items: `George Washington; John Adams; Thomas Jefferson; James Madison; James Monroe; John Quincy Adams; Andrew Jackson; Martin Van Buren; William Henry Harrison; John Tyler; James K. Polk; Zachary Taylor; Millard Fillmore; Franklin Pierce; James Buchanan; Abraham Lincoln; Andrew Johnson; Ulysses S. Grant; Rutherford B. Hayes; James A. Garfield; Chester A. Arthur; Grover Cleveland; Benjamin Harrison; William McKinley; Theodore Roosevelt=Teddy Roosevelt; William Howard Taft; Woodrow Wilson; Warren G. Harding; Calvin Coolidge; Herbert Hoover; Franklin D. Roosevelt=FDR=Franklin Roosevelt; Harry S. Truman=Harry Truman; Dwight D. Eisenhower=Dwight Eisenhower; John F. Kennedy=JFK; Lyndon B. Johnson=Lyndon Johnson=LBJ; Richard Nixon; Gerald Ford; Jimmy Carter; Ronald Reagan; George H. W. Bush=George Bush senior=Bush senior; Bill Clinton; George W. Bush=George Bush junior=Bush junior; Barack Obama; Donald Trump; Joe Biden`,
  },
  {
    id: "ges-002",
    title: "Kaiser des antiken Rom",
    hint: "Von Augustus bis zum Ende Westroms",
    level: 3,
    items: `Augustus=Octavian; Tiberius; Caligula; Claudius; Nero; Galba; Otho; Vitellius; Vespasian; Titus; Domitian; Nerva; Trajan; Hadrian; Antoninus Pius; Mark Aurel=Marc Aurel=Marcus Aurelius; Lucius Verus; Commodus; Pertinax; Didius Julianus; Septimius Severus; Caracalla; Geta; Macrinus; Elagabal=Heliogabal; Severus Alexander=Alexander Severus; Maximinus Thrax; Gordian I.=Gordian; Pupienus; Balbinus; Philippus Arabs=Philipp der Araber; Decius; Trebonianus Gallus; Aemilianus; Valerian; Gallienus; Claudius Gothicus; Quintillus; Aurelian; Tacitus; Florianus; Probus; Carus; Carinus; Numerian; Diokletian; Maximian; Constantius I.=Constantius Chlorus=Constantius; Galerius; Maxentius; Licinius; Maximinus Daia; Konstantin der Große=Konstantin=Konstantin I.=Constantin; Konstantin II.; Constans; Constantius II.; Julian=Julian Apostata; Jovian; Valentinian I.=Valentinian; Valens; Gratian; Valentinian II.; Theodosius I.=Theodosius=Theodosius der Große; Honorius; Valentinian III.; Petronius Maximus; Avitus; Majorian; Libius Severus; Anthemius; Olybrius; Glycerius; Julius Nepos; Romulus Augustulus=Romulus Augustus`,
    extra: `Gordian II.; Gordian III.; Hostilian; Volusianus; Postumus; Tetricus; Magnentius; Eugenius; Arcadius; Johannes; Constantius III.; Severus II.; Pescennius Niger; Clodius Albinus; Magnus Maximus; Theodosius II.; Leo I.; Zeno; Justinian; Diadumenianus; Victorinus; Macrianus; Carausius; Herennius Etruscus`,
  },
  {
    id: "ges-003",
    title: "Bundeskanzler Deutschlands",
    hint: "Seit 1949",
    level: 2,
    persons: true,
    items: `Konrad Adenauer; Ludwig Erhard; Kurt Georg Kiesinger; Willy Brandt; Helmut Schmidt; Helmut Kohl; Gerhard Schröder; Angela Merkel; Olaf Scholz; Friedrich Merz`,
  },
  {
    id: "ges-004",
    title: "Weltwunder",
    hint: "Die sieben der Antike und die sieben „neuen“ von 2007",
    level: 3,
    items: `Pyramiden von Gizeh=Pyramiden=Cheops-Pyramide=Cheopspyramide=Große Pyramide; Hängende Gärten der Semiramis=Hängende Gärten=Hängende Gärten von Babylon; Tempel der Artemis=Artemistempel=Tempel der Artemis in Ephesos; Zeusstatue des Phidias=Zeusstatue=Zeus-Statue=Statue des Zeus=Zeusstatue in Olympia; Mausoleum von Halikarnassos=Mausoleum; Koloss von Rhodos=Koloss; Leuchtturm von Alexandria=Leuchtturm=Pharos
Chichén Itzá=Chichen Itza; Chinesische Mauer; Christusstatue in Rio=Cristo Redentor=Christusstatue=Christus-Statue=Christus Erlöser; Kolosseum; Machu Picchu; Petra=Felsenstadt Petra; Taj Mahal=Tadsch Mahal`,
  },
  {
    id: "ges-005",
    title: "Päpste seit 1800",
    hint: "Mit Nummer, wenn es mehrere gab",
    level: 3,
    strict: true,
    items: `Pius VII.; Leo XII.; Pius VIII.; Gregor XVI.; Pius IX.; Leo XIII.; Pius X.; Benedikt XV.=Benedict XV.; Pius XI.; Pius XII.; Johannes XXIII.; Paul VI.; Johannes Paul I.; Johannes Paul II.=Karol Wojtyla; Benedikt XVI.=Benedict XVI.=Joseph Ratzinger=Ratzinger; Franziskus=Franz=Papst Franziskus=Franciscus; Leo XIV.`,
  },
  {
    id: "ges-006",
    title: "Staaten, die aus der Sowjetunion entstanden sind",
    level: 2,
    items: `Armenien; Aserbaidschan; Estland; Georgien; Kasachstan; Kirgisistan=Kirgistan=Kirgisien; Lettland; Litauen; Moldau=Moldawien=Republik Moldau; Russland; Tadschikistan; Turkmenistan; Ukraine; Usbekistan; Weißrussland=Belarus`,
  },
  {
    id: "ges-007",
    title: "Kronländer im österreichischen Teil der Monarchie",
    hint: "Cisleithanien um 1900",
    level: 3,
    items: `Böhmen; Bukowina; Dalmatien; Galizien=Galizien und Lodomerien; Görz und Gradisca=Görz; Istrien; Kärnten; Krain; Mähren; Niederösterreich; Oberösterreich; Österreichisch-Schlesien=Schlesien; Salzburg; Steiermark; Tirol; Triest; Vorarlberg`,
    extra: `Küstenland=Österreichisches Küstenland`,
  },
  {
    id: "ges-008",
    title: "Generalsekretäre der Vereinten Nationen",
    hint: "1946 bis 2026",
    level: 3,
    persons: true,
    items: `Trygve Lie; Dag Hammarskjöld; Sithu U Thant=U Thant; Kurt Waldheim; Javier Pérez de Cuéllar=Perez de Cuellar=Cuellar; Boutros Boutros-Ghali=Boutros-Ghali=Ghali; Kofi Annan; Ban Ki-moon=Ban; António Guterres`,
    extra: `Gladwyn Jebb`,
  },
  {
    id: "ges-009",
    title: "Entdecker und Forschungsreisende",
    hint: "See, Land, Eis und Berge",
    level: 1,
    persons: true,
    items: `Christoph Kolumbus=Columbus; Vasco da Gama; Ferdinand Magellan; James Cook; Marco Polo; Amerigo Vespucci; Roald Amundsen; Robert Falcon Scott=Robert Scott; Ernest Shackleton; Fridtjof Nansen; Robert Peary; David Livingstone; Henry Morton Stanley; Alexander von Humboldt; Francis Drake; Hernán Cortés; Francisco Pizarro; Leif Eriksson=Leif Erikson; Erik der Rote; Bartolomeu Dias; Abel Tasman; Willem Barents=Barentsz; Vitus Bering; Henry Hudson; Jacques Cartier; Samuel de Champlain; John Cabot; Heinrich der Seefahrer; Zheng He; Ibn Battuta; Edmund Hillary; Tenzing Norgay; Sven Hedin; Julius Payer=Julius von Payer; Carl Weyprecht; Ludwig Leichhardt; Heinrich Barth; Mungo Park; Richard Francis Burton=Richard Burton; John Hanning Speke; Meriwether Lewis; William Clark; Charles Darwin; Pedro Álvares Cabral; Juan Sebastián Elcano; Hernando de Soto; Vasco Núñez de Balboa; Francisco de Orellana; Juan Ponce de León; Walter Raleigh; John Franklin; James Clark Ross; Jean-François de La Pérouse=La Pérouse; Louis Antoine de Bougainville; Matthew Flinders; William Dampier; George Vancouver; Alexander Mackenzie; Adolf Erik Nordenskiöld; Knud Rasmussen; Frederick Cook; Umberto Nobile; Richard Byrd; Vivian Fuchs; Jacques Piccard; Jacques Cousteau; Thor Heyerdahl; Neil Armstrong; Juri Gagarin; Heinrich Harrer; Reinhold Messner; Wilhelm Filchner; Alfred Wegener; Erich von Drygalski; Douglas Mawson; Ida Pfeiffer; Isabella Bird; Gertrude Bell; Alexandra David-Néel; Mary Kingsley; Jeanne Baret; Freya Stark; Hans Meyer; Samuel Teleki; Gerhard Rohlfs; Georg Schweinfurth; Gustav Nachtigal; René Caillié; Nikolai Prschewalski; Semjon Deschnjow; Georg Forster; Adelbert von Chamisso; Otto von Kotzebue; Adam Johann von Krusenstern; Pytheas; Hanno der Seefahrer=Hanno; Wilhelm von Rubruk; Matthias Zurbriggen; Percy Fawcett; Hiram Bingham; Aurel Stein; Joseph Rock; Oscar Baumann; Emil Holub; Theodor Koch-Grünberg; Aimé Bonpland; Richard Lander; Hugh Clapperton; Robert O’Hara Burke; Edward John Eyre; John McDouall Stuart; Robert McClure; William Edward Parry; William Baffin; Martin Frobisher`,
  },
];

export default geschichte;
