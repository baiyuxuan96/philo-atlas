// Data layer: loads the built database, builds indexes and answers spatio-temporal queries.
// The map never stores "one place per thinker"; positions are derived from biographical episodes.

export const DB = {
  core: null, thinkers: [], byId: new Map(), places: {}, stays: [], staysBy: new Map(),
  relations: [], relBy: new Map(), families: new Map(), traditions: new Map(), areas: new Map(),
  regions: new Map(), aliveIndex: new Map(), profiles: new Map(), minYear: -700, maxYear: 1900,
};
const BUCKET = 50;

export async function loadCore() {
  const res = await fetch('data/build/core.json');
  if (!res.ok) throw new Error('Could not load data/build/core.json — run `npm run build`.');
  const c = await res.json();
  DB.core = c;
  DB.places = c.places;
  for (const f of c.families) DB.families.set(f.id, f);
  for (const t of c.traditions) DB.traditions.set(t.id, t);
  for (const a of c.areas) DB.areas.set(a.id, a);
  for (const r of c.regions) DB.regions.set(r.id, r);
  DB.thinkers = c.thinkers;
  for (const t of c.thinkers) { DB.byId.set(t.id, t); DB.staysBy.set(t.id, []); DB.relBy.set(t.id, []); }
  DB.stays = c.stays.map(([t, s, e, p, cat, cert, desc], i) => ({ i, t, s, e, p, cat, cert, desc }));
  for (const s of DB.stays) DB.staysBy.get(s.t).push(s);
  for (const arr of DB.staysBy.values()) arr.sort((a, b) => a.s - b.s || a.e - b.e);
  DB.relations = c.relations;
  for (const r of c.relations) { DB.relBy.get(r.a).push(r); DB.relBy.get(r.b).push(r); }
  // Alive index: bucket of years → thinkers whose lifespan intersects the bucket.
  for (const t of c.thinkers) {
    for (let k = Math.floor(t.b / BUCKET); k <= Math.floor(t.d / BUCKET); k++) {
      if (!DB.aliveIndex.has(k)) DB.aliveIndex.set(k, []);
      DB.aliveIndex.get(k).push(t);
    }
  }
  DB.minYear = Math.min(-700, ...c.thinkers.map((t) => t.b)) - 20;
  DB.maxYear = c.meta.cutoff;
  return DB;
}

export async function loadProfile(id) {
  if (DB.profiles.has(id)) return DB.profiles.get(id);
  const res = await fetch(`data/build/profiles/${id}.json`);
  const p = res.ok ? await res.json() : { id, alt: [], works: [], events: [], src: [] };
  DB.profiles.set(id, p);
  return p;
}

export const aliveAt = (y) => (DB.aliveIndex.get(Math.floor(y / BUCKET)) || []).filter((t) => t.b <= y && y <= t.d);

/** Where was thinker t in year y? Picks the most specific (shortest) episode covering y.
 *  If none covers y, falls back to the nearest documented place and flags it ('x'). */
export function locate(t, y) {
  const stays = DB.staysBy.get(t.id) || [];
  let best = null;
  const also = [];
  for (const s of stays) {
    if (s.s <= y && y <= s.e) {
      if (best && best.p !== s.p) also.push(s);
      if (!best || s.e - s.s < best.e - best.s) best = s;
    }
  }
  if (best) return { stay: best, place: DB.places[best.p], pid: best.p, cert: best.cert, documented: true, also: also.filter((s) => s !== best && s.p !== best.p) };
  let prev = null, next = null;
  for (const s of stays) {
    if (s.e < y && (!prev || s.e > prev.e)) prev = s;
    if (s.s > y && (!next || s.s < next.s)) next = s;
  }
  const ref = prev || next;
  if (!ref) return null;
  return { stay: ref, place: DB.places[ref.p], pid: ref.p, cert: 'x', documented: false, also: [] };
}

export function nameAt(pid, y) {
  const p = DB.places[pid];
  if (!p) return pid;
  for (const [from, to, n] of p.names || []) if ((from == null || y >= from) && (to == null || y < to)) return n;
  return p.n;
}

export function contextAt(pid, y) {
  const p = DB.places[pid];
  if (!p || !p.ctx) return '';
  if (typeof p.ctx === 'string') return p.ctx;
  for (const [from, to, n] of p.ctx) if ((from == null || y >= from) && (to == null || y < to)) return n;
  return '';
}

// ---------- coexistence ----------
const overlap = (a1, a2, b1, b2) => Math.max(a1, b1) <= Math.min(a2, b2);

export function haversine(a, b) {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Thinkers who were in the same place (or within km) at overlapping times, based on episodes only. */
export function coPresence(id, km = 0) {
  const mine = DB.staysBy.get(id) || [];
  const out = new Map();
  for (const s of mine) {
    const pa = DB.places[s.p];
    for (const o of DB.stays) {
      if (o.t === id || !overlap(s.s, s.e, o.s, o.e)) continue;
      let dist = 0;
      if (o.p !== s.p) {
        if (!km) continue;
        dist = haversine(pa, DB.places[o.p]);
        if (dist > km) continue;
      }
      const from = Math.max(s.s, o.s), to = Math.min(s.e, o.e);
      const key = o.t;
      if (!out.has(key)) out.set(key, []);
      out.get(key).push({ from, to, mine: s, theirs: o, dist: Math.round(dist) });
    }
  }
  return [...out.entries()].map(([t, list]) => ({ t: DB.byId.get(t), list: list.sort((a, b) => a.from - b.from) }))
    .sort((a, b) => a.list[0].from - b.list[0].from);
}

export function contemporaries(id) {
  const t = DB.byId.get(id);
  return DB.thinkers.filter((o) => o.id !== id && overlap(t.b, t.d, o.b, o.d))
    .map((o) => ({ t: o, years: Math.min(t.d, o.d) - Math.max(t.b, o.b) }))
    .sort((a, b) => b.years - a.years);
}

// ---------- places ----------
/** Who was at place pid, by episode. */
export function placeOccupants(pid) {
  return DB.stays.filter((s) => s.p === pid).sort((a, b) => a.s - b.s);
}

/** Density: distinct thinkers per place with an episode overlapping [y-w, y+w]. */
export function density(y, w, filterFn) {
  const m = new Map();
  for (const s of DB.stays) {
    if (s.e < y - w || s.s > y + w) continue;
    const t = DB.byId.get(s.t);
    if (filterFn && !filterFn(t)) continue;
    if (!m.has(s.p)) m.set(s.p, new Set());
    m.get(s.p).add(s.t);
  }
  return [...m.entries()].map(([pid, set]) => ({ pid, ids: [...set], n: set.size })).sort((a, b) => b.n - a.n);
}

// Number alive per year (for the timeline histogram), respecting a filter.
export function aliveHistogram(step, filterFn) {
  const counts = [];
  for (let y = DB.minYear; y <= DB.maxYear; y += step) {
    let n = 0;
    for (const t of aliveAt(y)) if (!filterFn || filterFn(t)) n++;
    counts.push([y, n]);
  }
  return counts;
}

export const familyColor = (fam) => (DB.families.get(fam) || { color: '#555' }).color;
