// Builds the normalised atlas database from the hand-curated sources in data/src.
//
//   data/src/taxonomy.mjs     controlled vocabularies
//   data/src/places.mjs       gazetteer (historical names, modern equivalents, coordinates, polities)
//   data/src/thinkers/*.mjs   one file per tradition/region: profiles + biographical episodes
//   data/src/relations.mjs    intellectual relationships
//
// Output:
//   data/build/core.json            everything the map needs (profiles in light form, stays, places, relations)
//   data/build/profiles/<id>.json   detail loaded on demand (alt names, works, point events, sources)
//
// The build validates referential integrity and the project's inclusion rules (born ≤ 1900),
// and prints a coverage report so imbalances in the database are visible.

import { readdir, mkdir, writeFile, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const SRC = join(ROOT, 'data', 'src');
const OUT = join(ROOT, 'data', 'build');
const CUTOFF = 1900;

const imp = (p) => import(pathToFileURL(p).href);
const tax = await imp(join(SRC, 'taxonomy.mjs'));
// Gazetteer: places.mjs plus any additional places-*.mjs files (one per world region).
const placeFiles = (await readdir(SRC)).filter((f) => /^places(-[a-z0-9-]+)?\.mjs$/.test(f)).sort();
const placeRows = [];
for (const f of placeFiles) placeRows.push(...(await imp(join(SRC, f))).default);
// Relations: relations.mjs plus any relations-*.mjs files.
const relationRows = [];
for (const f of (await readdir(SRC)).filter((f) => /^relations(-[a-z0-9-]+)?\.mjs$/.test(f)).sort()) relationRows.push(...(await imp(join(SRC, f))).default);

const thinkerFiles = (await readdir(join(SRC, 'thinkers'))).filter((f) => f.endsWith('.mjs')).sort();
const thinkers = [];
for (const f of thinkerFiles) {
  const rows = (await imp(join(SRC, 'thinkers', f))).default;
  for (const t of rows) thinkers.push({ ...t, _file: f });
}

const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

const setOf = (arr) => new Set(arr.map((x) => x.id));
const FAM = setOf(tax.families), TRAD = setOf(tax.traditions), AREA = setOf(tax.areas), REG = setOf(tax.regions);
const CAT = new Set(Object.keys(tax.categories)), CERT = new Set(Object.keys(tax.certainty));
const RTYPE = new Set(Object.keys(tax.relationTypes)), RCERT = new Set(Object.keys(tax.relationCertainty));

// ---------- places ----------
const places = {};
for (const row of placeRows) {
  const [id, name, modern, lat, lon, region, extra = {}] = row;
  if (places[id]) err(`place ${id}: duplicate id`);
  if (!REG.has(region)) err(`place ${id}: unknown region ${region}`);
  if (!(lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180)) err(`place ${id}: bad coordinates`);
  const p = { n: name, m: modern, lat, lon, r: region };
  if (extra.names) p.names = extra.names;     // [[from|null, to|null, historicalName], ...]
  if (extra.ctx) p.ctx = extra.ctx;           // string, or [[from|null, to|null, polity], ...]
  if (extra.about) p.about = extra.about;
  if (extra.inst) p.inst = extra.inst;        // institutions: [[name, from, to|null, note?], ...]
  if (extra.approx) p.approx = extra.approx;  // coordinates are only regional/approximate
  places[id] = p;
}
const usedPlaces = new Set();
const checkPlace = (pid, where) => {
  if (!places[pid]) err(`${where}: unknown place "${pid}"`);
  else usedPlaces.add(pid);
};

// ---------- sources ----------
function expandSource(s) {
  if (typeof s === 'object') return s;
  const [k, ...rest] = s.split(':');
  const v = rest.join(':');
  switch (k) {
    case 'sep': return { label: 'Stanford Encyclopedia of Philosophy', url: `https://plato.stanford.edu/entries/${v}/` };
    case 'iep': return { label: 'Internet Encyclopedia of Philosophy', url: `https://iep.utm.edu/${v}/` };
    case 'wp': return { label: 'Wikipedia (see its references)', url: `https://en.wikipedia.org/wiki/${v}` };
    case 'brit': return { label: 'Encyclopaedia Britannica', url: `https://www.britannica.com/${v}` };
    case 'http': case 'https': return { label: new URL(s).hostname, url: s };
    default: err(`unknown source prefix in "${s}"`); return { label: s, url: null };
  }
}

// ---------- thinkers ----------
const ids = new Set();
const coreThinkers = [];
const stays = [];
const profiles = {};
const ID_RE = /^[a-z0-9-]+$/;

for (const t of thinkers) {
  const w = `${t._file} › ${t.id}`;
  if (!t.id || !ID_RE.test(t.id)) err(`${w}: invalid id`);
  if (ids.has(t.id)) err(`${w}: duplicate id`);
  ids.add(t.id);
  const [b, bp, ba] = t.born || [];
  const [d, dp, da] = t.died || [];
  if (typeof b !== 'number') err(`${w}: missing birth year`);
  if (b > CUTOFF) err(`${w}: born ${b}, after the ${CUTOFF} cut-off — not eligible`);
  if (typeof d !== 'number') err(`${w}: missing death year`);
  if (d < b) err(`${w}: died before born`);
  if (bp) checkPlace(bp, `${w} birth`);
  if (dp) checkPlace(dp, `${w} death`);
  if (!FAM.has(t.family)) err(`${w}: unknown family ${t.family}`);
  for (const x of t.trad || []) if (!TRAD.has(x)) err(`${w}: unknown tradition ${x}`);
  for (const x of t.areas || []) if (!AREA.has(x)) err(`${w}: unknown area ${x}`);
  if (!t.summary) warn(`${w}: no summary`);
  if (!t.src || !t.src.length) warn(`${w}: no sources`);

  // Periods spent somewhere ("stays") — these drive the map.
  let covered = new Set();
  for (const s of t.stays || []) {
    const [ss, se, sp, cat, cert, desc] = s;
    if (!(ss <= se)) err(`${w}: stay ${ss}–${se} has start after end`);
    if (ss < b - 1 || se > d + 1) warn(`${w}: stay ${ss}–${se} outside lifespan ${b}–${d}`);
    checkPlace(sp, `${w} stay ${ss}`);
    if (!CAT.has(cat)) err(`${w}: unknown category ${cat}`);
    if (!CERT.has(cert)) err(`${w}: unknown certainty ${cert}`);
    for (let y = Math.max(ss, b); y <= Math.min(se, d); y++) covered.add(y);
    stays.push([t.id, ss, se, sp, cat, cert, desc || '']);
  }
  if (!(t.stays || []).length) warn(`${w}: no located stays — will not appear on the map`);

  // Point events (publications, encounters, births, deaths) — shown in the profile timeline.
  const events = [];
  if (bp) events.push([b, bp, 'birth', ba || 'c', t.bornNote || 'Born.']);
  for (const e of t.events || []) {
    const [ey, ep, cat, cert, desc] = e;
    if (ey < b - 1 || ey > d + 1) warn(`${w}: event ${ey} outside lifespan`);
    if (ep) checkPlace(ep, `${w} event ${ey}`);
    if (!CAT.has(cat)) err(`${w}: unknown category ${cat}`);
    if (!CERT.has(cert)) err(`${w}: unknown certainty ${cert}`);
    events.push([ey, ep || null, cat, cert, desc]);
  }
  if (dp) events.push([d, dp, 'death', da || 'c', t.diedNote || 'Died.']);

  const span = d - b + 1;
  coreThinkers.push({
    id: t.id, name: t.name, short: t.short || t.name.split(' ').slice(-1)[0], alt: t.alt || [],
    b, bp: bp || null, ba: ba || null, d, dp: dp || null, da: da || null,
    fam: t.family, trad: t.trad || [], areas: t.areas || [], sum: t.summary || '',
    cov: Math.round((covered.size / span) * 100),
  });
  profiles[t.id] = {
    id: t.id, alt: t.alt || [], datesNote: t.datesNote || null, works: t.works || [],
    events, src: (t.src || []).map(expandSource), notes: t.notes || null,
  };
}

// ---------- relations ----------
const relations = [];
const relKey = new Set();
relationRows.forEach((r, i) => {
  const [a, bb, type, cert, year, place, desc] = r;
  const w = `relation #${i} ${a}→${bb}`;
  if (!ids.has(a)) err(`${w}: unknown thinker ${a}`);
  if (!ids.has(bb)) err(`${w}: unknown thinker ${bb}`);
  if (!RTYPE.has(type)) err(`${w}: unknown type ${type}`);
  if (!RCERT.has(cert)) err(`${w}: unknown certainty ${cert}`);
  if (place) checkPlace(place, w);
  const k = `${a}|${bb}|${type}`;
  if (relKey.has(k)) warn(`${w}: duplicate`);
  relKey.add(k);
  if (!desc) warn(`${w}: no description`);
  relations.push({ id: `r${i}`, a, b: bb, type, cert, year: year ?? null, place: place || null, desc: desc || '' });
});

for (const pid of Object.keys(places)) if (!usedPlaces.has(pid) && !relations.some((r) => r.place === pid)) warn(`place ${pid}: unused`);

// ---------- report ----------
for (const m of warnings) console.warn('  warn ', m);
if (errors.length) {
  for (const m of errors) console.error('  ERROR', m);
  console.error(`\n✗ ${errors.length} error(s); nothing written.`);
  process.exit(1);
}

const count = (keyFn) => {
  const m = {};
  for (const t of coreThinkers) for (const k of [].concat(keyFn(t))) m[k] = (m[k] || 0) + 1;
  return Object.entries(m).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k} ${v}`).join(' · ');
};
const century = (t) => { const y = Math.round((t.b + t.d) / 2); return y < 0 ? `${Math.ceil(-y / 100)}c BCE` : `${Math.floor(y / 100) + 1}c`; };
const regionOfBirth = (t) => (t.bp ? places[t.bp].r : 'unknown');

console.log(`\n${coreThinkers.length} thinkers · ${stays.length} located episodes · ${Object.keys(places).length} places · ${relations.length} relations`);
console.log(`by family:  ${count((t) => t.fam)}`);
console.log(`by birth region: ${count(regionOfBirth)}`);
console.log(`by century of floruit: ${count(century)}`);
const meanCov = Math.round(coreThinkers.reduce((s, t) => s + t.cov, 0) / coreThinkers.length);
console.log(`mean documented coverage of lifespans: ${meanCov}%`);

await rm(OUT, { recursive: true, force: true });
await mkdir(join(OUT, 'profiles'), { recursive: true });
const core = {
  meta: { generated: new Date().toISOString(), cutoff: CUTOFF, counts: { thinkers: coreThinkers.length, stays: stays.length, places: Object.keys(places).length, relations: relations.length } },
  families: tax.families, traditions: tax.traditions, areas: tax.areas, regions: tax.regions,
  categories: tax.categories, certainty: tax.certainty, relationTypes: tax.relationTypes,
  relationCertainty: tax.relationCertainty, periods: tax.periods, moments: tax.moments,
  places, thinkers: coreThinkers, stays, relations,
};
await writeFile(join(OUT, 'core.json'), JSON.stringify(core));
for (const [id, p] of Object.entries(profiles)) await writeFile(join(OUT, 'profiles', `${id}.json`), JSON.stringify(p));
console.log(`✓ wrote data/build/core.json and ${Object.keys(profiles).length} profiles${warnings.length ? ` (${warnings.length} warnings)` : ''}`);
