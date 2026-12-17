// Controlled vocabularies. Every id used in thinkers/places/relations must be defined here;
// scripts/build.mjs validates this. Add new entries freely — nothing in the app hard-codes them.

// Families give each thinker one display colour. They are deliberately broad.
export const families = [
  { id: 'greek',     label: 'Greek & Roman',              color: '#9a5b2e' },
  { id: 'christian', label: 'Christian',                  color: '#6d4c9f' },
  { id: 'islamic',   label: 'Islamic',                    color: '#1e7a58' },
  { id: 'jewish',    label: 'Jewish',                     color: '#2e5fa6' },
  { id: 'hindu',     label: 'Hindu',                      color: '#d9821a' },
  { id: 'jain',      label: 'Jain',                       color: '#a2951c' },
  { id: 'buddhist',  label: 'Buddhist',                   color: '#b0354f' },
  { id: 'confucian', label: 'Confucian',                  color: '#cf3f30' },
  { id: 'daoist',    label: 'Daoist',                     color: '#2f8f9b' },
  { id: 'chinese',   label: 'Mohist & Legalist',          color: '#c56e9a' },
  { id: 'shinto',    label: 'Shinto & Kokugaku',          color: '#5f8f2f' },
  { id: 'persian',   label: 'Manichaean',                 color: '#8a7a66' },
  { id: 'modern',    label: 'Modern (secular/academic)',  color: '#3d4b5c' },
];

// kind: religious = religious tradition; school = school or lineage; movement = broader movement.
export const traditions = [
  // religious traditions
  { id: 'christianity', label: 'Christianity', kind: 'religious' },
  { id: 'islam', label: 'Islam', kind: 'religious' },
  { id: 'judaism', label: 'Judaism', kind: 'religious' },
  { id: 'hinduism', label: 'Hinduism', kind: 'religious' },
  { id: 'buddhism', label: 'Buddhism', kind: 'religious' },
  { id: 'jainism', label: 'Jainism', kind: 'religious' },
  { id: 'daoism', label: 'Daoism', kind: 'religious' },
  { id: 'manichaeism', label: 'Manichaeism', kind: 'religious' },
  { id: 'shinto', label: 'Shinto', kind: 'religious' },
  // Greek & Roman
  { id: 'presocratic', label: 'Presocratic philosophy', kind: 'school' },
  { id: 'pythagoreanism', label: 'Pythagoreanism', kind: 'school' },
  { id: 'socratic', label: 'Socratic tradition', kind: 'school' },
  { id: 'platonism', label: 'Platonism (Academy)', kind: 'school' },
  { id: 'peripatetic', label: 'Peripatetic (Aristotelian)', kind: 'school' },
  { id: 'epicureanism', label: 'Epicureanism', kind: 'school' },
  { id: 'stoicism', label: 'Stoicism', kind: 'school' },
  { id: 'neoplatonism', label: 'Neoplatonism', kind: 'school' },
  { id: 'hellenistic-judaism', label: 'Hellenistic Judaism', kind: 'school' },
  // Christian
  { id: 'patristics', label: 'Patristics', kind: 'school' },
  { id: 'byzantine', label: 'Byzantine philosophy', kind: 'school' },
  { id: 'scholasticism', label: 'Scholasticism', kind: 'movement' },
  { id: 'christian-mysticism', label: 'Christian mysticism', kind: 'school' },
  { id: 'humanism', label: 'Renaissance humanism', kind: 'movement' },
  { id: 'renaissance-platonism', label: 'Renaissance Platonism', kind: 'school' },
  { id: 'salamanca', label: 'School of Salamanca', kind: 'school' },
  { id: 'russian-religious', label: 'Russian religious philosophy', kind: 'movement' },
  // Islamic
  { id: 'falsafa', label: 'Falsafa (Islamic Aristotelianism)', kind: 'school' },
  { id: 'kalam', label: 'Kalām (theology)', kind: 'school' },
  { id: 'sufism', label: 'Sufism', kind: 'school' },
  { id: 'illuminationism', label: 'Illuminationism (Ishrāq)', kind: 'school' },
  { id: 'hikma', label: 'Transcendent Theosophy (al-Ḥikma al-mutaʿāliya)', kind: 'school' },
  { id: 'hanbali', label: 'Ḥanbalī traditionalism', kind: 'school' },
  { id: 'islamic-modernism', label: 'Islamic modernism', kind: 'movement' },
  // Jewish
  { id: 'jewish-rationalism', label: 'Jewish rationalism', kind: 'school' },
  { id: 'haskalah', label: 'Haskalah (Jewish Enlightenment)', kind: 'movement' },
  // Indian
  { id: 'madhyamaka', label: 'Madhyamaka', kind: 'school' },
  { id: 'yogacara', label: 'Yogācāra', kind: 'school' },
  { id: 'pramana', label: 'Buddhist epistemology (Pramāṇa)', kind: 'school' },
  { id: 'advaita', label: 'Advaita Vedānta', kind: 'school' },
  { id: 'vishishtadvaita', label: 'Viśiṣṭādvaita Vedānta', kind: 'school' },
  { id: 'dvaita', label: 'Dvaita Vedānta', kind: 'school' },
  { id: 'navya-nyaya', label: 'Navya-Nyāya', kind: 'school' },
  { id: 'bengal-renaissance', label: 'Bengal Renaissance', kind: 'movement' },
  { id: 'neo-vedanta', label: 'Neo-Vedānta', kind: 'movement' },
  // East Asian
  { id: 'confucianism', label: 'Confucianism', kind: 'school' },
  { id: 'han-confucianism', label: 'Han Confucianism', kind: 'school' },
  { id: 'neo-confucianism', label: 'Neo-Confucianism (Cheng–Zhu)', kind: 'school' },
  { id: 'school-of-mind', label: 'School of Mind (Lu–Wang)', kind: 'school' },
  { id: 'kaozheng', label: 'Evidential learning (Kaozheng)', kind: 'movement' },
  { id: 'xuanxue', label: 'Xuanxue (Neo-Daoism)', kind: 'school' },
  { id: 'mohism', label: 'Mohism', kind: 'school' },
  { id: 'legalism', label: 'Legalism (Fajia)', kind: 'school' },
  { id: 'chan-zen', label: 'Chan / Zen', kind: 'school' },
  { id: 'pure-land', label: 'Pure Land', kind: 'school' },
  { id: 'shingon', label: 'Shingon', kind: 'school' },
  { id: 'tendai', label: 'Tendai / Tiantai', kind: 'school' },
  { id: 'hwaeom', label: 'Hwaeom / Huayan', kind: 'school' },
  { id: 'kogaku', label: 'Kogaku (Ancient Learning)', kind: 'school' },
  { id: 'kokugaku', label: 'Kokugaku (National Learning)', kind: 'movement' },
  { id: 'silhak', label: 'Silhak (Practical Learning)', kind: 'movement' },
  { id: 'kyoto-school', label: 'Kyoto School', kind: 'school' },
  { id: 'meiji-enlightenment', label: 'Meiji Enlightenment', kind: 'movement' },
  // Modern
  { id: 'rationalism', label: 'Rationalism', kind: 'movement' },
  { id: 'empiricism', label: 'Empiricism', kind: 'movement' },
  { id: 'enlightenment', label: 'Enlightenment', kind: 'movement' },
  { id: 'scottish-enlightenment', label: 'Scottish Enlightenment', kind: 'movement' },
  { id: 'critical-philosophy', label: 'Critical (Kantian) philosophy', kind: 'school' },
  { id: 'german-idealism', label: 'German Idealism', kind: 'movement' },
  { id: 'utilitarianism', label: 'Utilitarianism', kind: 'school' },
  { id: 'existentialism', label: 'Existentialism (proto-)', kind: 'movement' },
  { id: 'marxism', label: 'Marxism', kind: 'school' },
  { id: 'transcendentalism', label: 'Transcendentalism', kind: 'movement' },
  { id: 'pragmatism', label: 'Pragmatism', kind: 'school' },
  { id: 'phenomenology', label: 'Phenomenology', kind: 'movement' },
  { id: 'hermeneutics', label: 'Hermeneutics', kind: 'movement' },
  { id: 'analytic', label: 'Analytic philosophy (early)', kind: 'movement' },
  { id: 'spiritualism-fr', label: 'French spiritualism / vitalism', kind: 'movement' },
  { id: 'ethiopian', label: 'Ethiopian philosophy', kind: 'school' },
  { id: 'latin-american', label: 'Latin American philosophy', kind: 'movement' },
];

export const areas = [
  { id: 'metaphysics', label: 'Metaphysics' },
  { id: 'epistemology', label: 'Epistemology' },
  { id: 'ethics', label: 'Ethics & moral philosophy' },
  { id: 'political', label: 'Political philosophy' },
  { id: 'logic', label: 'Logic' },
  { id: 'mind', label: 'Philosophy of mind' },
  { id: 'language', label: 'Philosophy of language' },
  { id: 'science', label: 'Philosophy of science' },
  { id: 'religion', label: 'Philosophy of religion & theology' },
  { id: 'aesthetics', label: 'Aesthetics' },
  { id: 'social-legal', label: 'Social & legal philosophy' },
  { id: 'natural', label: 'Natural philosophy & cosmology' },
  { id: 'mysticism', label: 'Mysticism & contemplative thought' },
  { id: 'history', label: 'Philosophy of history' },
  { id: 'education', label: 'Philosophy of education' },
];

// Regions are geographic (where a thinker is in a given year), not cultural.
// bounds: [[south, west], [north, east]] — used by the comparison view.
export const regions = [
  { id: 'europe', label: 'Europe', bounds: [[34, -11], [62, 42]] },
  { id: 'mena', label: 'West Asia & North Africa', bounds: [[14, -12], [42, 62]] },
  { id: 'central-asia', label: 'Central Asia', bounds: [[33, 50], [48, 82]] },
  { id: 'south-asia', label: 'South Asia', bounds: [[6, 62], [34, 92]] },
  { id: 'east-asia', label: 'East Asia', bounds: [[20, 100], [44, 142]] },
  { id: 'africa', label: 'Sub-Saharan Africa', bounds: [[-5, -18], [20, 45]] },
  { id: 'americas', label: 'The Americas', bounds: [[-40, -110], [48, -60]] },
];

export const categories = {
  birth: 'Birth', childhood: 'Childhood & early life', education: 'Education', study: 'Study',
  teaching: 'Teaching', career: 'Career & office', office: 'Public office', residence: 'Residence',
  retreat: 'Retreat', monastic: 'Monastic life', exile: 'Exile', travel: 'Travel', pilgrimage: 'Pilgrimage',
  imprisonment: 'Imprisonment', mission: 'Mission / embassy', publication: 'Publication / work',
  encounter: 'Encounter', founding: 'Founding', military: 'Military service', trial: 'Trial & persecution', illness: 'Illness',
  death: 'Death',
};

export const certainty = {
  c: { label: 'Documented', note: 'Supported by contemporary or near-contemporary evidence.' },
  a: { label: 'Approximate', note: 'Place documented; dates approximate (± a few years).' },
  u: { label: 'Uncertain', note: 'Scholarly reconstruction; dates and/or place disputed.' },
  t: { label: 'Traditional', note: 'Rests on later traditional or hagiographical accounts.' },
};

export const relationTypes = {
  teacher: { label: 'Teacher of', inverse: 'Student of', personal: true },
  mentor: { label: 'Mentor / patron of', inverse: 'Mentored by', personal: true },
  encounter: { label: 'Met', inverse: 'Met', personal: true, symmetric: true },
  correspondence: { label: 'Corresponded with', inverse: 'Corresponded with', personal: true, symmetric: true },
  collaborator: { label: 'Collaborated with', inverse: 'Collaborated with', personal: true, symmetric: true },
  influence: { label: 'Influenced', inverse: 'Influenced by', personal: false },
  critic: { label: 'Criticised', inverse: 'Criticised by', personal: false },
};

export const relationCertainty = {
  documented: 'Documented in primary or reliable sources',
  probable: 'Probable; accepted by many historians',
  traditional: 'Reported by later tradition; historicity doubtful',
};

export const periods = [
  { id: 'axial', label: 'Axial Age', start: -800, end: -200 },
  { id: 'antiquity', label: 'Classical antiquity', start: -600, end: 300 },
  { id: 'late-antiquity', label: 'Late antiquity', start: 200, end: 750 },
  { id: 'medieval', label: 'Middle Ages / Post-classical', start: 500, end: 1450 },
  { id: 'early-modern', label: 'Early modern', start: 1450, end: 1800 },
  { id: 'c19', label: 'Long 19th century', start: 1789, end: 1900 },
];

// Timeline shortcuts: a moment worth jumping to.
export const moments = [
  { year: -500, label: 'Axial Age: Confucius, the Buddha, Heraclitus' },
  { year: -380, label: 'Plato founds the Academy' },
  { year: -300, label: 'Hellenistic Athens & Warring States China' },
  { year: 250, label: 'Plotinus in Rome, Mani in Persia' },
  { year: 400, label: 'Late antiquity: Augustine, Hypatia' },
  { year: 640, label: 'Xuanzang returns from Nalanda' },
  { year: 850, label: 'Abbasid Baghdad & the Kyoto of Kūkai' },
  { year: 1030, label: 'Ibn Sina in Isfahan' },
  { year: 1175, label: 'Córdoba, Fustat, the Goose Lake debate' },
  { year: 1260, label: 'Paris, Maragheh, Kyoto' },
  { year: 1380, label: 'Ibn Khaldun and Gangesha' },
  { year: 1490, label: 'Renaissance Florence & Wang Yangming' },
  { year: 1550, label: 'Valladolid debate & Joseon Neo-Confucianism' },
  { year: 1640, label: 'Descartes, Hobbes, Mulla Sadra, Zera Yacob' },
  { year: 1676, label: 'Leibniz visits Spinoza' },
  { year: 1770, label: 'Enlightenment: Kant, Hume, Rousseau, Dai Zhen' },
  { year: 1820, label: 'Berlin of Hegel and Schopenhauer' },
  { year: 1848, label: 'Year of revolutions' },
  { year: 1893, label: 'Vivekananda in Chicago' },
];
