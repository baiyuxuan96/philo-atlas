// Gazetteer additions: Europe (Greek world, Iberia, Italy, Central and Eastern Europe). Same row format as places.mjs.

const P = (id, name, modern, lat, lon, region, extra = {}) => [id, name, modern, lat, lon, region, extra];

const IBERIA_CASTILE = [[1085, 1479, 'Crown of Castile'], [1479, null, 'Spanish Monarchy']];
const PL_LT = [[1569, 1795, 'Polish–Lithuanian Commonwealth'], [1795, null, 'Russian Empire']];

export default [
  // —— Greek world ——
  P('acragas', 'Acragas', 'Agrigento, Sicily, Italy', 37.31, 13.58, 'europe', { names: [[null, -210, 'Akragas'], [-210, null, 'Agrigentum']], ctx: 'Greek polis in Sicily' }),
  P('leontini', 'Leontini', 'Lentini, Sicily, Italy', 37.29, 15.00, 'europe', { ctx: 'Greek polis in Sicily' }),
  P('abdera', 'Abdera', 'Avdira, Xanthi, Greece', 40.94, 24.98, 'europe', { ctx: 'Ionian colony in Thrace' }),
  P('larissa', 'Larissa', 'Larissa, Thessaly, Greece', 39.64, 22.42, 'europe', { ctx: 'Thessalian polis' }),
  P('elis', 'Elis', 'Ilida, Peloponnese, Greece', 37.89, 21.38, 'europe', { ctx: 'Greek polis (Peloponnese)' }),
  P('eresos', 'Eresos', 'Eresos, Lesbos, Greece', 39.17, 25.93, 'europe', { ctx: 'Greek polis on Lesbos' }),
  P('corinth', 'Corinth', 'Ancient Corinth, Greece', 37.91, 22.88, 'europe', { ctx: [[null, -146, 'Greek polis of Corinth'], [-44, 395, 'Roman colony (capital of Achaea)']] }),
  P('rhodes', 'Rhodes', 'Rhodes, Greece', 36.43, 28.22, 'europe', { ctx: 'Independent Rhodian republic / Roman ally', about: 'Island republic and Hellenistic centre of rhetoric and Stoicism (Panaetius, Posidonius), where Cicero studied.' }),
  P('chaeronea', 'Chaeronea', 'Chaironeia, Boeotia, Greece', 38.49, 22.84, 'europe', { ctx: 'Roman province of Achaea' }),
  P('delphi', 'Delphi', 'Delphi, Phocis, Greece', 38.48, 22.50, 'europe', { ctx: 'Roman province of Achaea (sanctuary of Apollo)' }),
  P('candia', 'Candia', 'Heraklion, Crete, Greece', 35.34, 25.13, 'europe', { ctx: [[1211, 1669, 'Venetian Crete (Kingdom of Candia)'], [1669, null, 'Ottoman Crete']] }),
  // —— Italy ——
  P('arpinum', 'Arpinum', 'Arpino, Lazio, Italy', 41.65, 13.61, 'europe', { ctx: 'Roman Republic' }),
  P('formiae', 'Formiae', 'Formia, Lazio, Italy', 41.26, 13.61, 'europe', { ctx: 'Roman Republic' }),
  P('macerata', 'Macerata', 'Macerata, Marche, Italy', 43.30, 13.45, 'europe', { ctx: 'Papal States' }),
  P('ravenna', 'Ravenna', 'Ravenna, Italy', 44.42, 12.20, 'europe', { ctx: 'Papal States / Venetian Romagna' }),
  P('seminara', 'Seminara', 'Seminara, Calabria, Italy', 38.33, 15.87, 'europe', { ctx: 'Kingdom of Naples (Angevin)' }),
  P('messina', 'Messina', 'Messina, Sicily, Italy', 38.19, 15.55, 'europe', { ctx: 'Kingdom of Sicily (Angevin / Aragonese)' }),
  P('monopoli', 'Monopoli', 'Monopoli, Apulia, Italy', 40.95, 17.30, 'europe', { ctx: 'Venetian Apulia' }),
  P('trieste', 'Trieste', 'Trieste, Italy', 45.65, 13.78, 'europe', { ctx: 'Austrian Empire (Littoral)' }),
  // —— Iberia ——
  P('lisbon', 'Lisbon', 'Lisbon, Portugal', 38.72, -9.14, 'europe', { ctx: [[1147, 1580, 'Kingdom of Portugal'], [1580, 1640, 'Iberian Union'], [1640, null, 'Kingdom of Portugal']] }),
  P('porto', 'Porto', 'Porto, Portugal', 41.15, -8.61, 'europe', { ctx: 'Iberian Union / Kingdom of Portugal' }),
  P('barcelona', 'Barcelona', 'Barcelona, Spain', 41.39, 2.17, 'europe', { ctx: [[988, 1137, 'County of Barcelona'], [1137, 1479, 'Crown of Aragon'], [1479, null, 'Spanish Monarchy']] }),
  P('girona', 'Girona', 'Girona, Catalonia, Spain', 41.98, 2.82, 'europe', { ctx: 'Crown of Aragon', about: 'Catalan town whose Jewish quarter was a centre of early Kabbalah (Naḥmanides, Azriel, Ezra).' }),
  P('tortosa', 'Tortosa', 'Tortosa, Catalonia, Spain', 40.81, 0.52, 'europe', { ctx: 'Crown of Aragon' }),
  P('leon', 'León', 'León, Spain', 42.60, -5.57, 'europe', { ctx: IBERIA_CASTILE }),
  P('guadalajara', 'Guadalajara', 'Guadalajara, Spain', 40.63, -3.17, 'europe', { ctx: IBERIA_CASTILE }),
  P('avila', 'Ávila', 'Ávila, Spain', 40.66, -4.70, 'europe', { ctx: IBERIA_CASTILE }),
  P('arevalo', 'Arévalo', 'Arévalo, Ávila, Spain', 41.06, -4.72, 'europe', { ctx: IBERIA_CASTILE }),
  P('sahagun', 'Sahagún', 'Sahagún, León, Spain', 42.37, -5.03, 'europe', { ctx: IBERIA_CASTILE }),
  P('medina-del-campo', 'Medina del Campo', 'Medina del Campo, Valladolid, Spain', 41.31, -4.91, 'europe', { ctx: IBERIA_CASTILE }),
  P('montilla', 'Montilla', 'Montilla, Córdoba, Spain', 37.59, -4.64, 'europe', { ctx: 'Spanish Monarchy' }),
  // —— France, Low Countries, Germany ——
  P('troyes', 'Troyes', 'Troyes, Aube, France', 48.30, 4.08, 'europe', { ctx: 'County of Champagne' }),
  P('amboise', 'Amboise', 'Amboise, Indre-et-Loire, France', 47.41, 0.98, 'europe', { ctx: 'French Second Republic / Empire' }),
  P('middelburg', 'Middelburg', 'Middelburg, Zeeland, Netherlands', 51.50, 3.61, 'europe', { ctx: 'Dutch Republic' }),
  P('worms', 'Worms', 'Worms, Rhineland-Palatinate, Germany', 49.63, 8.36, 'europe', { ctx: 'Holy Roman Empire (Imperial city)', about: 'One of the three ShUM communities of the Rhineland, whose yeshivas trained Rashi.' }),
  P('oldenburg', 'Oldenburg', 'Oldenburg, Lower Saxony, Germany', 53.14, 8.21, 'europe', { ctx: 'Grand Duchy of Oldenburg' }),
  P('coswig', 'Coswig (Anhalt)', 'Coswig, Saxony-Anhalt, Germany', 51.88, 12.45, 'europe', { ctx: 'Duchy of Anhalt' }),
  P('marburg', 'Marburg', 'Marburg, Hesse, Germany', 50.81, 8.77, 'europe', { ctx: 'Electorate of Hesse / Prussia (Hesse-Nassau)', inst: [['University of Marburg', 1527, null]], about: 'University town of the Marburg school of Neo-Kantianism (Cohen, Natorp) and of Heidegger’s early teaching.' }),
  P('kassel', 'Kassel', 'Kassel, Hesse, Germany', 51.31, 9.48, 'europe', { ctx: 'Prussia (Hesse-Nassau)' }),
  P('breslau', 'Breslau', 'Wrocław, Poland', 51.11, 17.03, 'europe', { ctx: 'Kingdom of Prussia (Silesia)', inst: [['University of Breslau', 1811, null], ['Jewish Theological Seminary', 1854, 1938]] }),
  // —— Central and Eastern Europe ——
  P('poznan', 'Posen (Poznań)', 'Poznań, Poland', 52.41, 16.93, 'europe', { ctx: [[1386, 1569, 'Kingdom of Poland'], [1569, 1793, 'Polish–Lithuanian Commonwealth']] }),
  P('mikulov', 'Nikolsburg (Mikulov)', 'Mikulov, Czechia', 48.81, 16.64, 'europe', { ctx: 'Margraviate of Moravia (Habsburg)' }),
  P('vilnius', 'Vilna (Vilnius)', 'Vilnius, Lithuania', 54.68, 25.28, 'europe', { names: [[null, null, 'Vilna (Wilno)']], ctx: PL_LT, about: 'The “Jerusalem of Lithuania”, centre of rabbinic learning around the Vilna Gaon.' }),
  P('liozna', 'Liozna', 'Liozna, Vitebsk, Belarus', 55.03, 30.80, 'europe', { ctx: PL_LT }),
  P('liadi', 'Liadi', 'Lyady, Vitebsk, Belarus', 54.68, 30.97, 'europe', { ctx: 'Russian Empire' }),
  P('medzhybizh', 'Międzybóż (Medzhybizh)', 'Medzhybizh, Khmelnytskyi, Ukraine', 49.44, 27.42, 'europe', { ctx: PL_LT, about: 'Podolian town where the Baʿal Shem Tov taught; birthplace of Hasidism.' }),
  P('breslov', 'Bratslav', 'Bratslav, Vinnytsia, Ukraine', 48.82, 28.94, 'europe', { ctx: 'Russian Empire' }),
  P('uman', 'Uman', 'Uman, Cherkasy, Ukraine', 48.75, 30.22, 'europe', { ctx: 'Russian Empire' }),
  P('brody', 'Brody', 'Brody, Lviv, Ukraine', 50.08, 25.15, 'europe', { ctx: 'Austrian Galicia' }),
  P('zhovkva', 'Żółkiew', 'Zhovkva, Lviv, Ukraine', 50.06, 23.97, 'europe', { ctx: 'Austrian Galicia' }),
  P('ternopil', 'Tarnopol', 'Ternopil, Ukraine', 49.55, 25.59, 'europe', { ctx: 'Austrian Galicia' }),
  P('lviv', 'Lemberg (Lwów)', 'Lviv, Ukraine', 49.84, 24.03, 'europe', { ctx: 'Austrian Galicia', inst: [['University of Lemberg', 1784, null]] }),
  P('skvyra', 'Skvyra', 'Skvyra, Kyiv, Ukraine', 49.73, 29.66, 'europe', { ctx: 'Russian Empire' }),
  P('odessa', 'Odessa', 'Odesa, Ukraine', 46.48, 30.73, 'europe', { ctx: 'Russian Empire' }),
  P('daugavpils', 'Dvinsk (Griva)', 'Daugavpils, Latvia', 55.87, 26.53, 'europe', { ctx: 'Russian Empire (Vitebsk / Courland)' }),
];
