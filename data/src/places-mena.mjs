// Gazetteer additions: West Asia, North Africa, Iran and Central Asia. Same row format as places.mjs.

const P = (id, name, modern, lat, lon, region, extra = {}) => [id, name, modern, lat, lon, region, extra];

const IRAN = [[226, 651, 'Sasanian Empire'], [651, 821, 'Umayyad / Abbasid Caliphate'], [821, 1040, 'Tahirid, Saffarid, Samanid and Buyid rule'], [1040, 1194, 'Seljuk Empire'], [1220, 1335, 'Mongol Ilkhanate'], [1335, 1501, 'Timurid and Turkmen rule'], [1501, 1736, 'Safavid Iran'], [1736, 1796, 'Afsharid / Zand Iran'], [1796, null, 'Qajar Iran']];
const IRAQ = [[-539, -331, 'Achaemenid Empire'], [-141, 226, 'Parthian Empire'], [226, 637, 'Sasanian Empire'], [637, 750, 'Rashidun / Umayyad Caliphate'], [750, 1258, 'Abbasid Caliphate'], [1258, 1335, 'Mongol Ilkhanate'], [1335, 1534, 'Jalayirid / Turkmen / Safavid rule'], [1534, null, 'Ottoman Empire']];
const SYRIA = [[-64, 395, 'Roman province of Syria'], [395, 636, 'Byzantine Empire'], [636, 750, 'Umayyad Caliphate'], [750, 969, 'Abbasid Caliphate'], [969, 1260, 'Fatimid / Seljuk / Ayyubid rule'], [1260, 1516, 'Mamluk Sultanate'], [1516, null, 'Ottoman Empire']];
const ANATOLIA = [[-133, 395, 'Roman Empire (Asia Minor)'], [395, 1071, 'Byzantine Empire'], [1077, 1308, 'Seljuk Sultanate of Rum'], [1308, 1453, 'Anatolian beyliks / Ottoman state'], [1453, null, 'Ottoman Empire']];
const MAGHRIB = [[-146, 439, 'Roman Africa'], [439, 534, 'Vandal kingdom'], [534, 698, 'Byzantine Africa'], [698, 800, 'Umayyad / Abbasid Ifriqiya'], [800, 909, 'Aghlabid emirate'], [909, 973, 'Fatimid Caliphate'], [973, 1160, 'Zirid emirate'], [1160, 1229, 'Almohad Caliphate'], [1229, 1574, 'Hafsid Sultanate'], [1574, 1881, 'Ottoman Tunisia (Beylik)'], [1881, null, 'French protectorate of Tunisia']];

export default [
  // —— Arabia and the Levant ——
  P('gaza', 'Gaza', 'Gaza', 31.50, 34.47, 'mena', { ctx: SYRIA }),
  P('nazareth', 'Nazareth', 'Nazareth, Israel', 32.70, 35.30, 'mena', { ctx: 'Herodian Galilee (Roman client kingdom)' }),
  P('capernaum', 'Capernaum', 'Kfar Nahum, Sea of Galilee, Israel', 32.88, 35.57, 'mena', { ctx: 'Tetrarchy of Galilee (Herod Antipas)' }),
  P('caesarea-maritima', 'Caesarea Maritima', 'Caesarea, Israel', 32.50, 34.89, 'mena', { ctx: [[-22, 395, 'Roman Judaea / Syria Palaestina (provincial capital)'], [395, 640, 'Byzantine Palaestina Prima']], about: 'Roman provincial capital of Judaea; Origen’s school and library, later Eusebius’ see.', inst: [['School and library of Origen', 232, 638]] }),
  P('bnei-brak', 'Bene Beraq', 'Bnei Brak, Israel', 32.08, 34.83, 'mena', { ctx: 'Roman Judaea' }),
  P('safed', 'Safed', 'Safed (Tzfat), Israel', 32.97, 35.50, 'mena', { ctx: [[1266, 1516, 'Mamluk Sultanate'], [1516, null, 'Ottoman Empire']], about: 'Galilean hill town where Iberian exiles made the 16th century’s great centre of Kabbalah and Jewish law (Karo, Cordovero, Luria).' }),
  P('acre', 'Acre', 'Akko, Israel', 32.93, 35.08, 'mena', { ctx: [[1104, 1291, 'Crusader Kingdom of Jerusalem'], [1291, 1516, 'Mamluk Sultanate'], [1516, null, 'Ottoman Empire']] }),
  P('jaffa', 'Jaffa', 'Jaffa, Tel Aviv, Israel', 32.05, 34.75, 'mena', { ctx: 'Ottoman Empire (Mutasarrifate of Jerusalem)' }),
  P('tel-aviv', 'Tel Aviv', 'Tel Aviv, Israel', 32.08, 34.78, 'mena', { ctx: 'British Mandate of Palestine' }),
  P('antioch', 'Antioch', 'Antakya, Hatay, Türkiye', 36.20, 36.16, 'mena', { ctx: [[-300, -64, 'Seleucid Empire (capital)'], [-64, 395, 'Roman Syria (capital)'], [395, 637, 'Byzantine Empire'], [637, 969, 'Caliphates'], [969, 1084, 'Byzantine Empire'], [1098, 1268, 'Crusader Principality of Antioch'], [1268, 1516, 'Mamluk Sultanate'], [1516, null, 'Ottoman Empire']] }),
  P('emesa', 'Emesa', 'Homs, Syria', 34.73, 36.72, 'mena', { ctx: SYRIA }),
  P('apamea', 'Apamea', 'Qalaat al-Madiq, Hama, Syria', 35.42, 36.40, 'mena', { ctx: SYRIA, about: 'Syrian city of the Stoic Posidonius and, in the 4th century, of Iamblichus’ Neoplatonic school.' }),
  P('chalcis-belum', 'Chalcis ad Belum', 'Qinnasrin, Aleppo, Syria', 35.83, 37.05, 'mena', { ctx: SYRIA }),
  P('baalbek', 'Baalbek', 'Baalbek, Lebanon', 34.01, 36.21, 'mena', { ctx: 'Ottoman Syria' }),
  P('qalamun', 'Qalamun (Tripoli)', 'Qalamoun, near Tripoli, Lebanon', 34.37, 35.80, 'mena', { ctx: 'Ottoman Empire (Vilayet of Beirut)' }),
  P('edessa', 'Edessa', 'Şanlıurfa, Türkiye', 37.16, 38.79, 'mena', {
    names: [[null, null, 'Edessa (Urhay)']],
    ctx: [[-132, 214, 'Kingdom of Osrhoene'], [214, 637, 'Roman / Byzantine Mesopotamia'], [637, 1031, 'Caliphates'], [1098, 1144, 'Crusader County of Edessa'], [1144, 1517, 'Zengid / Ayyubid / Mamluk / Turkmen rule'], [1517, null, 'Ottoman Empire']],
    about: 'Cradle of Syriac Christian literature; its “School of the Persians” translated Aristotle and the Greek fathers until its closure (489).', inst: [['School of Edessa', 363, 489]],
  }),
  P('nisibis', 'Nisibis', 'Nusaybin, Mardin, Türkiye', 37.07, 41.22, 'mena', { ctx: [[298, 363, 'Roman Mesopotamia'], [363, 637, 'Sasanian Empire'], [637, 1260, 'Caliphates']], inst: [['School of Nisibis', 489, 700]] }),
  P('reshaina', 'Rēš ʿAynā', 'Ras al-Ayn, Syria', 36.85, 40.07, 'mena', { ctx: 'Byzantine Mesopotamia' }),
  P('tikrit', 'Tikrit', 'Tikrit, Iraq', 34.60, 43.68, 'mena', { ctx: IRAQ }),
  P('mosul', 'Mosul (Nineveh)', 'Mosul, Iraq', 36.34, 43.13, 'mena', { names: [[null, 640, 'Nineveh'], [640, null, 'Mosul']], ctx: IRAQ }),
  P('erbil', 'Arbela (Adiabene)', 'Erbil, Iraq', 36.19, 44.01, 'mena', { ctx: IRAQ }),
  P('hira', 'al-Ḥīra', 'near Kufa, Iraq', 31.89, 44.44, 'mena', { ctx: [[300, 602, 'Lakhmid kingdom (Sasanian client)'], [602, 750, 'Sasanian / Caliphate']] }),
  P('wasit', 'Wāsiṭ', 'near Kut, Iraq', 32.19, 46.29, 'mena', { ctx: 'Abbasid Caliphate' }),
  P('hilla', 'al-Ḥilla', 'Hillah, Iraq', 32.47, 44.42, 'mena', { ctx: IRAQ, about: 'Centre of Twelver Shiʿi scholarship in the 13th–14th centuries (al-Muḥaqqiq and al-ʿAllāma al-Ḥillī).' }),
  P('najaf', 'al-Najaf', 'Najaf, Iraq', 32.00, 44.33, 'mena', { ctx: IRAQ }),
  P('balad', 'Balad', 'Eski Mosul, Iraq', 36.53, 42.73, 'mena', { ctx: 'Abbasid Caliphate' }),
  P('uyayna', 'al-ʿUyayna', 'Al-Uyaynah, Riyadh, Saudi Arabia', 24.90, 46.38, 'mena', { ctx: 'Najd (independent oasis towns)' }),
  P('diriyah', 'al-Dirʿiyya', 'Diriyah, Riyadh, Saudi Arabia', 24.73, 46.57, 'mena', { ctx: 'First Saudi state (capital)' }),
  P('al-ahsa', 'al-Aḥsāʾ', 'Al-Hofuf, Saudi Arabia', 25.38, 49.59, 'mena', { ctx: 'Banu Khalid emirate (Ottoman frontier)' }),
  P('qatraye', 'Beth Qaṭrāyē', 'Qatar', 25.30, 51.20, 'mena', { approx: true, ctx: 'Sasanian / early Islamic eastern Arabia' }),

  // —— Egypt ——
  P('akhmim', 'Akhmīm', 'Akhmim, Sohag, Egypt', 26.56, 31.75, 'mena', { ctx: 'Abbasid Egypt' }),
  P('atripe', 'Atripe (White Monastery)', 'Sohag, Egypt', 26.52, 31.64, 'mena', { ctx: 'Roman / Byzantine Egypt' }),
  P('kellia', 'Kellia and Nitria', 'Wadi El Natrun / Western Delta, Egypt', 30.53, 30.30, 'mena', { approx: true, ctx: 'Roman / Byzantine Egypt', about: 'Desert monastic settlements west of the Delta, home of the Desert Fathers.' }),
  P('tahta', 'Ṭahṭā', 'Tahta, Sohag, Egypt', 26.77, 31.50, 'mena', { ctx: 'Ottoman Egypt' }),
  P('humaythira', 'Ḥumaythira', 'Eastern Desert near Marsa Alam, Egypt', 24.20, 34.60, 'mena', { approx: true, ctx: 'Mamluk Sultanate' }),

  // —— Maghrib and al-Andalus ——
  P('kairouan', 'al-Qayrawān', 'Kairouan, Tunisia', 35.68, 10.10, 'mena', { ctx: MAGHRIB, about: 'Capital of Ifriqiya and a centre of Mālikī law, medicine and Jewish learning in the 9th–11th centuries.' }),
  P('ceuta', 'Sabta (Ceuta)', 'Ceuta, Spain', 35.89, -5.32, 'mena', { ctx: [[711, 1415, 'Islamic Maghrib'], [1415, 1640, 'Portuguese Ceuta'], [1640, null, 'Spanish Ceuta']] }),
  P('ghumara', 'Ghumāra', 'Rif, near Chefchaouen, Morocco', 35.17, -5.27, 'mena', { approx: true, ctx: 'Almohad Caliphate' }),
  P('tlemcen', 'Tilimsān', 'Tlemcen, Algeria', 34.88, -1.32, 'mena', { ctx: 'Zayyanid Kingdom of Tlemcen' }),
  P('tuat', 'Tuwāt (Tamentit)', 'Tamentit, Adrar, Algeria', 27.77, -0.27, 'mena', { ctx: 'Saharan oases (Zayyanid sphere)' }),
  P('mascara', 'Muʿaskar', 'Mascara, Algeria', 35.40, 0.14, 'mena', { ctx: 'Ottoman Regency of Algiers' }),
  P('mostaganem', 'Mustaghānim', 'Mostaganem, Algeria', 35.93, 0.09, 'mena', { ctx: 'Ottoman Regency of Algiers' }),
  P('jaghbub', 'al-Jaghbūb', 'Jaghbub, Libya', 29.75, 24.53, 'mena', { ctx: 'Ottoman Cyrenaica (Sanusi lodge)' }),
  P('cyrene', 'Cyrene', 'Shahhat, Libya', 32.82, 21.86, 'mena', { ctx: [[-631, -322, 'Greek polis of Cyrene'], [-322, -96, 'Ptolemaic Cyrenaica'], [-96, 395, 'Roman Cyrenaica']] }),
  P('jativa', 'Shāṭiba', 'Xàtiva, Valencia, Spain', 38.99, -0.52, 'europe', { ctx: 'Taifa of Valencia / Dénia' }),
  P('niebla', 'Labla (Niebla)', 'Niebla, Huelva, Spain', 37.36, -6.68, 'europe', { ctx: 'Taifa of Niebla / Seville' }),

  // —— Anatolia, Caucasus ——
  P('tarsus', 'Tarsus', 'Tarsus, Mersin, Türkiye', 36.92, 34.90, 'mena', { ctx: [[-67, 395, 'Roman Cilicia'], [395, 965, 'Byzantine / Arab frontier']] }),
  P('soli', 'Soli (Cilicia)', 'Mezitli, Mersin, Türkiye', 36.74, 34.54, 'mena', { ctx: 'Seleucid / Ptolemaic Cilicia' }),
  P('caesarea-cappadocia', 'Caesarea in Cappadocia', 'Kayseri, Türkiye', 38.72, 35.48, 'mena', { names: [[null, 1080, 'Caesarea Mazaca'], [1080, null, 'Kayseri']], ctx: ANATOLIA, about: 'Metropolis of Cappadocia and see of Basil the Great.' }),
  P('nazianzus', 'Nazianzus', 'Bekarlar, Aksaray, Türkiye', 38.33, 34.40, 'mena', { ctx: 'Roman Cappadocia' }),
  P('nyssa', 'Nyssa', 'Harmandalı, Nevşehir, Türkiye', 38.97, 34.50, 'mena', { approx: true, ctx: 'Roman Cappadocia' }),
  P('ibora', 'Ibora (Pontus)', 'İverönü, Tokat, Türkiye', 40.47, 36.40, 'mena', { approx: true, ctx: 'Roman Pontus' }),
  P('sinope', 'Sinope', 'Sinop, Türkiye', 42.03, 35.15, 'mena', { ctx: 'Milesian colony on the Black Sea' }),
  P('clazomenae', 'Clazomenae', 'Urla, İzmir, Türkiye', 38.36, 26.77, 'mena', { ctx: 'Ionian Greek polis (Persian Empire)' }),
  P('pergamon', 'Pergamon', 'Bergama, İzmir, Türkiye', 39.13, 27.18, 'mena', { ctx: [[-281, -133, 'Attalid Kingdom of Pergamon'], [-133, 395, 'Roman province of Asia']] }),
  P('aphrodisias', 'Aphrodisias', 'Geyre, Aydın, Türkiye', 37.71, 28.72, 'mena', { ctx: 'Roman province of Caria / Asia' }),
  P('trebizond', 'Trebizond', 'Trabzon, Türkiye', 41.00, 39.72, 'mena', { ctx: [[1204, 1461, 'Empire of Trebizond'], [1461, null, 'Ottoman Empire']] }),
  P('malatya', 'Melitene', 'Malatya, Türkiye', 38.35, 38.31, 'mena', { names: [[null, 1100, 'Melitene'], [1100, null, 'Malatya']], ctx: ANATOLIA }),
  P('narek', 'Narekavank', 'Yemişlik, Gevaş, Van, Türkiye', 38.30, 43.00, 'mena', { ctx: 'Armenian Kingdom of Vaspurakan' }),
  P('tatev', 'Tatev', 'Tatev, Syunik, Armenia', 39.38, 46.25, 'mena', { ctx: 'Syunik under Mongol / Timurid rule', about: 'Armenian monastery whose university was the centre of Armenian scholastic philosophy in the 14th–15th centuries.', inst: [['University of Tatev', 1373, 1435]] }),
  P('gelati', 'Gelati', 'Gelati, near Kutaisi, Georgia', 42.29, 42.77, 'mena', { ctx: 'Kingdom of Georgia', inst: [['Gelati Academy', 1106, null]] }),
  P('bachkovo', 'Petritsoni (Bachkovo)', 'Bachkovo, Plovdiv, Bulgaria', 41.94, 24.85, 'europe', { ctx: 'Byzantine Empire', about: 'Georgian monastery in the Rhodopes founded by Grigol Bakuriani (1083).' }),
  P('lazica', 'Lazica (Tsageri)', 'Tsageri, Georgia', 42.65, 42.77, 'mena', { approx: true, ctx: 'Byzantine client Lazica' }),
  P('bursa', 'Bursa', 'Bursa, Türkiye', 40.19, 29.06, 'mena', { ctx: [[1326, 1365, 'Ottoman state (capital)'], [1365, null, 'Ottoman Empire']] }),
  P('isparta', 'Isparta', 'Isparta, Türkiye', 37.76, 30.55, 'mena', { ctx: 'Ottoman Empire' }),
  P('edirne', 'Adrianople (Edirne)', 'Edirne, Türkiye', 41.68, 26.56, 'europe', { ctx: [[1369, 1453, 'Ottoman Empire (capital)'], [1453, null, 'Ottoman Empire']] }),
  P('tekirdag', 'Tekfurdağı', 'Tekirdağ, Türkiye', 40.98, 27.51, 'europe', { ctx: 'Ottoman Empire' }),
  P('famagusta', 'Famagusta', 'Famagusta, Cyprus', 35.12, 33.94, 'mena', { ctx: 'Ottoman Cyprus' }),
  P('chios', 'Chios', 'Chios, Greece', 38.37, 26.14, 'europe', { ctx: 'Ottoman Empire' }),
  P('athos', 'Mount Athos', 'Mount Athos, Greece', 40.16, 24.33, 'europe', { ctx: 'Byzantine Empire', about: 'Monastic republic of the Holy Mountain, centre of hesychast spirituality.' }),
  P('thessalonica', 'Thessalonica', 'Thessaloniki, Greece', 40.64, 22.94, 'europe', { ctx: [[-146, 395, 'Roman Macedonia'], [395, 1430, 'Byzantine Empire'], [1430, null, 'Ottoman Empire']] }),

  // —— Iran ——
  P('qazvin', 'Qazvīn', 'Qazvin, Iran', 36.27, 50.00, 'mena', { ctx: IRAN }),
  P('kashan', 'Kāshān', 'Kashan, Iran', 33.98, 51.44, 'mena', { ctx: IRAN }),
  P('tabriz', 'Tabrīz', 'Tabriz, Iran', 38.08, 46.29, 'mena', { ctx: IRAN }),
  P('sultaniyya', 'Sulṭāniyya', 'Soltaniyeh, Zanjan, Iran', 36.43, 48.80, 'mena', { ctx: 'Mongol Ilkhanate (capital)' }),
  P('kazerun', 'Kāzarūn (Davan)', 'Kazerun, Fars, Iran', 29.62, 51.65, 'mena', { ctx: IRAN }),
  P('bayza', 'al-Bayḍāʾ (Fārs)', 'Beyza, Fars, Iran', 29.98, 52.40, 'mena', { ctx: 'Abbasid Fārs' }),
  P('bastam', 'Basṭām', 'Bastam, Semnan, Iran', 36.48, 55.00, 'mena', { ctx: 'Abbasid Khurāsān' }),
  P('ustuwa', 'Ustuwāʾ', 'Quchan, Razavi Khorasan, Iran', 37.11, 58.51, 'mena', { ctx: 'Samanid / Ghaznavid Khurāsān' }),
  P('sabzevar', 'Sabzavār', 'Sabzevar, Iran', 36.21, 57.68, 'mena', { ctx: IRAN }),
  P('mashhad', 'Mashhad', 'Mashhad, Iran', 36.30, 59.60, 'mena', { ctx: IRAN }),
  P('torbat-jam', 'Jām', 'Torbat-e Jam, Iran', 35.24, 60.62, 'mena', { ctx: 'Timurid Khurāsān' }),
  P('yazd', 'Yazd', 'Yazd, Iran', 31.90, 54.37, 'mena', { ctx: IRAN }),
  P('sistan', 'Sīstān (Zaranj)', 'Zaranj, Nimruz, Afghanistan', 30.96, 61.86, 'central-asia', { names: [[null, null, 'Sijistān']], ctx: 'Saffarid / Samanid Sīstān' }),
  P('bactria', 'Eastern Iran / Bactria', 'northern Afghanistan / eastern Iran', 36.5, 66.0, 'central-asia', { approx: true, ctx: 'Eastern Iranian lands' }),

  // —— Central Asia and Afghanistan ——
  P('termez', 'Tirmidh', 'Termez, Uzbekistan', 37.22, 67.28, 'central-asia', { ctx: 'Abbasid / Samanid Transoxiana' }),
  P('kath', 'Kāth', 'Beruniy, Karakalpakstan, Uzbekistan', 41.69, 60.75, 'central-asia', { ctx: 'Afrighid Khwārazm' }),
  P('ghazni', 'Ghazna', 'Ghazni, Afghanistan', 33.55, 68.42, 'central-asia', { ctx: [[977, 1186, 'Ghaznavid Empire (capital)'], [1186, 1215, 'Ghurid Empire']] }),
  P('merv', 'Marw', 'Mary, Turkmenistan', 37.66, 62.17, 'central-asia', { names: [[null, null, 'Marw (Merv)']], ctx: [[224, 651, 'Sasanian Empire'], [651, 821, 'Umayyad / Abbasid Khurāsān'], [1037, 1157, 'Seljuk Empire (eastern capital)'], [1157, 1221, 'Khwarazmian Empire']], about: 'Oasis metropolis of Khurāsān, whose libraries were among the greatest of the Seljuk age until the Mongol sack of 1221.' }),
  P('qubadiyan', 'Qubādiyān', 'Kabodiyon, Khatlon, Tajikistan', 37.40, 68.20, 'central-asia', { ctx: 'Ghaznavid Transoxiana' }),
  P('yumgan', 'Yumgān', 'Jurm, Badakhshan, Afghanistan', 36.86, 70.84, 'central-asia', { ctx: 'Badakhshan' }),
  P('shahrastan', 'Shahristān', 'near Nisa, Ahal, Turkmenistan', 38.00, 58.20, 'central-asia', { ctx: 'Seljuk Khurāsān' }),
  P('taftazan', 'Taftāzān', 'Nasa region, Khorasan', 37.10, 57.30, 'mena', { approx: true, ctx: 'Ilkhanid / Sarbadar Khurāsān' }),
];
