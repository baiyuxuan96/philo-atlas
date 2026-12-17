// Application state, wiring, search, routing and playback.
import { DB, loadCore, aliveAt, locate, nameAt, familyColor } from './data.js';
import { initMap, renderThinkers, renderDensity, renderLinks, renderTrajectory, highlightPlace, setLabels, invalidate } from './map.js';
import { initTimeline, setHistogram, setYearDisplay, setLifeBand, setMarks, setView } from './timeline.js';
import { initPanels, renderThinker, renderPlace, renderRelation, renderFilters, hidePanel, wire } from './panels.js';
import { renderNetwork, stopNetwork } from './network.js';
import { renderCompare, update as updateCompare, destroyCompare } from './compare.js';
import { esc, fmtYear, fmtLife, fmtRange, parseYear, norm, clamp, debounce } from './util.js';

const $ = (s) => document.querySelector(s);

const state = {
  year: 1770, selected: null, panel: null, place: null, trajectory: null, view: null,
  filters: { fam: new Set(), trad: new Set(), area: new Set(), region: new Set() },
  layers: { markers: true, undocumented: true, density: false, links: false, labels: false },
  playing: false, step: 10, speed: 3, journey: null,
};

const app = {
  state,
  setYear, selectThinker, openPlace, toggleFilter, clearFilters, focusPeriod, toggleTrajectory, playJourney,
  highlight: (pid) => highlightPlace(pid),
  showRelation: (r) => { state.panel = { kind: 'relation' }; renderRelation(r); },
  wire,
  visibleFilter: (t) => thinkerPasses(t),
  aliveVisible: () => currentItems(),
};

// ---------------- filters ----------------
function thinkerPasses(t) {
  const f = state.filters;
  if (f.fam.size && !f.fam.has(t.fam)) return false;
  if (f.trad.size && !t.trad.some((x) => f.trad.has(x))) return false;
  if (f.area.size && !t.areas.some((x) => f.area.has(x))) return false;
  return true;
}
function passes(t, loc) {
  if (!thinkerPasses(t)) return false;
  if (state.filters.region.size && (!loc || !state.filters.region.has(loc.place.r))) return false;
  return true;
}
function currentItems() {
  return aliveAt(state.year).map((t) => ({ t, loc: locate(t, state.year) })).filter(({ t, loc }) => passes(t, loc));
}
function filterCount() { return Object.values(state.filters).reduce((s, x) => s + x.size, 0); }

function toggleFilter(kind, id, only = false) {
  const s = state.filters[kind];
  if (only) { const had = s.has(id) && s.size === 1; s.clear(); if (!had) s.add(id); }
  else if (s.has(id)) s.delete(id); else s.add(id);
  filtersChanged();
}
function clearFilters() { for (const s of Object.values(state.filters)) s.clear(); filtersChanged(); }
function filtersChanged() {
  const n = filterCount();
  $('#filter-count').hidden = !n; $('#filter-count').textContent = n;
  setHistogram((t) => thinkerPasses(t));
  render();
  if (state.panel?.kind === 'filters') openFilters();
  if (state.view === 'network') openView('network');
  syncHash();
}
function focusPeriod(id) {
  const p = DB.core.periods.find((x) => x.id === id);
  if (!p) { setView(DB.minYear, DB.maxYear); return; }
  setView(p.start, p.end);
  if (state.year < p.start || state.year > p.end) setYear(Math.round((p.start + p.end) / 2));
  $('#tl-period').value = id;
}

// ---------------- render ----------------
let raf = 0;
function render() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; doRender(); }); }
function doRender() {
  const y = state.year;
  const items = currentItems();
  const alive = aliveAt(y);
  renderThinkers(state.layers.markers ? items : [], y, { showUndocumented: state.layers.undocumented, animate: true, selected: state.selected });
  renderDensity(state.layers.density, y, (t) => thinkerPasses(t));
  renderLinks(state.layers.links, y, new Set(items.map((i) => i.t.id)));
  if (state.trajectory) renderTrajectory(state.trajectory, y, false);
  setYearDisplay(y);
  $('#year-big').textContent = fmtYear(y);
  const documented = items.filter((i) => i.loc?.documented).length;
  const regions = new Set(items.filter((i) => i.loc).map((i) => i.loc.place.r)).size;
  $('#year-meta').innerHTML = `${items.length} thinker${items.length === 1 ? '' : 's'} alive${items.length !== alive.length ? ` <span class="muted">(of ${alive.length})</span>` : ''} · ${documented} located · ${regions} region${regions === 1 ? '' : 's'}`;
  if (document.activeElement !== $('#tl-year')) $('#tl-year').value = fmtYear(y);
  if (state.view === 'compare') updateCompareDebounced();
  if (!state.playing) refreshPanelDebounced();
}
const updateCompareDebounced = debounce(() => updateCompare($('#overlay-body'), app), 60);
const refreshPanelDebounced = debounce(() => {
  const p = state.panel;
  if (!p || $('#panel').hidden) return;
  if (p.kind === 'thinker' && !p.full) renderThinker(p.id, state.year, { full: false });
  if (p.kind === 'thinker' && p.full) {
    // keep the profile, only update the "now" box and current episode markers
    $('#panel-body').querySelectorAll('.ep').forEach((li) => {
      const yy = +li.dataset.y; li.classList.toggle('on', yy <= state.year && state.year <= (DB.staysBy.get(p.id).find((s) => s.s === yy && s.p === li.dataset.p)?.e ?? yy));
    });
  }
  if (p.kind === 'place') renderPlace(p.id, state.year);
  if (p.kind === 'filters') openFilters();
}, 180);

function setYear(y) {
  y = clamp(Math.round(y), DB.minYear, DB.maxYear);
  if (y === 0) y = state.year > 0 ? -1 : 1; // there is no year zero
  if (y === state.year) return;
  state.year = y;
  render();
  syncHash();
}

// ---------------- selection ----------------
function selectThinker(id, { profile = false, keepYear = false } = {}) {
  const t = DB.byId.get(id);
  if (!t) return;
  state.selected = id;
  state.panel = { kind: 'thinker', id, full: profile };
  if (!keepYear && (state.year < t.b || state.year > t.d)) state.year = clamp(t.b + Math.min(40, Math.round((t.d - t.b) / 2)), DB.minYear, DB.maxYear);
  setLifeBand([t.b, t.d, familyColor(t.fam)]);
  setMarks((DB.staysBy.get(id) || []).map((s) => s.s));
  if (profile && state.trajectory !== id) { state.trajectory = id; renderTrajectory(id, state.year, true); }
  renderThinker(id, state.year, { full: profile });
  render();
  syncHash();
}
function toggleTrajectory(id) {
  state.trajectory = state.trajectory === id ? null : id;
  renderTrajectory(state.trajectory, state.year, !!state.trajectory);
  if (state.panel?.kind === 'thinker') renderThinker(state.panel.id, state.year, { full: state.panel.full });
}
function openPlace(pid) {
  if (!DB.places[pid]) return;
  state.place = pid;
  state.panel = { kind: 'place', id: pid };
  renderPlace(pid, state.year);
  highlightPlace(pid);
  syncHash();
}
function openFilters() {
  state.panel = { kind: 'filters' };
  const alive = aliveAt(state.year).length;
  renderFilters(state, { shown: currentItems().length, alive });
}
function closePanel() {
  hidePanel(); state.panel = null; state.selected = null; state.place = null;
  state.trajectory = null; state.journey = null; renderTrajectory(null);
  setLifeBand(null); setMarks([]);
  render(); syncHash();
}

// ---------------- journey animation ----------------
function playJourney(id) {
  stopPlay();
  const t = DB.byId.get(id);
  const stays = (DB.staysBy.get(id) || []).slice();
  if (!stays.length) return;
  state.trajectory = id;
  renderTrajectory(id, stays[0].s, true);
  let i = 0;
  const token = Symbol('journey');
  state.journey = token;
  const step = () => {
    if (state.journey !== token || i >= stays.length) { state.journey = null; return; }
    const s = stays[i++];
    state.selected = id;
    setYear(Math.max(s.s, t.b));
    highlightPlace(s.p, true);
    setTimeout(step, 1900);
  };
  setTimeout(step, 900);
}

// ---------------- playback ----------------
let last = 0, acc = 0;
function tick(ts) {
  if (!state.playing) return;
  const dt = last ? (ts - last) / 1000 : 0; last = ts;
  acc += dt * state.speed;
  if (acc >= 1) {
    const n = Math.floor(acc); acc -= n;
    const next = state.year + n * state.step;
    if (next >= DB.maxYear) { setYear(DB.maxYear); stopPlay(); return; }
    setYear(next === 0 ? 1 : next);
  }
  requestAnimationFrame(tick);
}
function startPlay() {
  state.journey = null;
  if (state.year >= DB.maxYear) setYear(DB.minYear + 20);
  state.playing = true; last = 0; acc = 0;
  $('#tl-play').textContent = '❚❚'; $('#tl-play').classList.add('on');
  requestAnimationFrame(tick);
}
function stopPlay() {
  state.playing = false;
  $('#tl-play').textContent = '▶'; $('#tl-play').classList.remove('on');
  render();
}

// ---------------- overlays ----------------
function openView(v) {
  state.view = v;
  // An open profile would sit above the overlay and hide it: put it away (the selection is kept,
  // so the network still highlights the thinker; clicking a node reopens the profile above the view).
  if (state.panel) { hidePanel(); state.panel = null; }
  const ov = $('#overlay');
  ov.hidden = false;
  document.body.classList.add('overlay-open');
  ov.dataset.view = v;
  document.querySelectorAll('[data-view]').forEach((b) => b.classList.toggle('on', b.dataset.view === v));
  const body = $('#overlay-body'), tools = $('#overlay-tools');
  if (v === 'network') { $('#overlay-title').textContent = 'Intellectual network'; renderNetwork(body, tools, app); }
  if (v === 'compare') { $('#overlay-title').textContent = 'Compare intellectual worlds'; renderCompare(body, tools, app); }
  if (v === 'about') { $('#overlay-title').textContent = 'About the data'; tools.innerHTML = ''; body.innerHTML = aboutHtml(); wire(body); }
  syncHash();
}
function closeView() {
  if (state.view === 'network') stopNetwork();
  if (state.view === 'compare') destroyCompare();
  state.view = null;
  $('#overlay').hidden = true;
  document.body.classList.remove('overlay-open');
  document.querySelectorAll('[data-view]').forEach((b) => b.classList.remove('on'));
  invalidate();
  syncHash();
}

function aboutHtml() {
  const m = DB.core.meta.counts;
  const count = (fn) => { const o = {}; for (const t of DB.thinkers) { const k = fn(t); o[k] = (o[k] || 0) + 1; } return o; };
  const byFam = count((t) => t.fam), byReg = count((t) => (t.bp ? DB.places[t.bp].r : 'unknown'));
  const bars = (obj, label, color) => {
    const max = Math.max(...Object.values(obj));
    return `<div class="bars">${Object.entries(obj).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<div class="bar"><span class="bl">${esc(label(k))}</span><span class="bv" style="width:${(n / max) * 100}%;background:${color(k)}"></span><span class="bn">${n}</span></div>`).join('')}</div>`;
  };
  const cov = Math.round(DB.thinkers.reduce((s, t) => s + t.cov, 0) / DB.thinkers.length);
  const certCount = {}; for (const s of DB.stays) certCount[s.cert] = (certCount[s.cert] || 0) + 1;
  return `<div class="about">
    <section>
      <h3>What is in the atlas</h3>
      <p><b>${m.thinkers}</b> thinkers · <b>${m.stays}</b> located biographical episodes · <b>${m.places}</b> places · <b>${m.relations}</b> documented relationships. Mean geographic documentation: <b>${cov}%</b> of lifespans.</p>
      <p>Inclusion follows the substance of a person’s contribution to philosophy or philosophical-religious thought, not their title. The atlas is restricted to people <b>born in or before ${DB.core.meta.cutoff}</b>; the map stops in ${DB.core.meta.cutoff}, though profiles record later lives.</p>
      <h4>By tradition family</h4>${bars(byFam, (k) => DB.families.get(k).label, (k) => familyColor(k))}
      <h4>By region of birth</h4>${bars(byReg, (k) => DB.regions.get(k)?.label || 'Unknown / undocumented', () => 'var(--ink)')}
      <p class="small muted">Sub-Saharan Africa, the pre-Columbian Americas, Southeast and Central Asia, and women thinkers remain under-represented; expanding them is the next priority of database work. Many early thinkers have no known birthplace (“unknown”) and appear on the map only from their first documented episode.</p>
    </section>
    <section>
      <h3>How locations are derived</h3>
      <p>Each thinker has <b>biographical episodes</b> — periods spent in a place, with a category, a certainty level and a description — rather than a single “home city”. For any year, the map shows the most specific episode covering it. Where no episode covers a year, the thinker is shown faded at the nearest documented place, clearly marked as such (you can hide these in the layer panel).</p>
      <p>Certainty of episodes: ${Object.entries(DB.core.certainty).map(([k, v]) => `<span class="cert cert-${k}">${esc(v.label.toLowerCase())}</span> ${certCount[k] || 0}`).join(' · ')}</p>
      <ul class="small">${Object.entries(DB.core.certainty).map(([k, v]) => `<li><b>${esc(v.label)}</b> — ${esc(v.note)}</li>`).join('')}</ul>
      <p>Coordinates are modern and used only for display. Place names and political contexts change with the selected year (e.g. Byzantion → Constantinople; Qurṭuba → Córdoba).</p>
      <h3>Relationships</h3>
      <p>Personal relations (teacher, mentor, encounter, correspondence, collaboration) are recorded only when contact is attested. Influence and critique through texts are separate. Each relation carries a certainty grade: ${Object.entries(DB.core.relationCertainty).map(([k, v]) => `<span class="rc rc-${k}">${k}</span> ${esc(v)}`).join('; ')}.</p>
      <p>Coexistence — being in the same city at the same time — is <i>computed</i> from episodes, and is never presented as evidence of contact.</p>
    </section>
    <section>
      <h3>Sources and verification</h3>
      <p>Episodes are summarised from standard reference works — chiefly the <i>Stanford Encyclopedia of Philosophy</i>, the <i>Internet Encyclopedia of Philosophy</i> and Wikipedia’s cited scholarship — linked on every profile. This first edition was compiled as a curated draft: individual episodes do not yet carry their own citations, and every entry should be checked against the scholarly literature before being relied upon. Corrections are welcome.</p>
      <h3>Adding to the atlas</h3>
      <p>The data lives in <code>data/src/</code> as plain JavaScript modules (thinkers by region, a gazetteer, relations and vocabularies) and is validated by <code>npm run build</code>, which checks identifiers, the ${DB.core.meta.cutoff} cut-off, lifespans and references, and prints a coverage report.</p>
      <p class="small muted">Basemap © OpenStreetMap contributors © CARTO. Built with Leaflet, Leaflet.markercluster and D3.</p>
    </section>
  </div>`;
}

// ---------------- search ----------------
let searchIndex = [];
function buildSearch() {
  for (const t of DB.thinkers) searchIndex.push({ kind: 'thinker', id: t.id, label: t.name, sub: `${fmtLife(t)} · ${DB.families.get(t.fam).label}`, keys: [t.name, ...(t.alt || [])].map(norm) });
  for (const [pid, p] of Object.entries(DB.places)) searchIndex.push({ kind: 'place', id: pid, label: p.n, sub: p.m, keys: [p.n, p.m, ...(p.names || []).map((n) => n[2])].map(norm) });
  for (const tr of DB.core.traditions) if (DB.thinkers.some((t) => t.trad.includes(tr.id))) searchIndex.push({ kind: 'trad', id: tr.id, label: tr.label, sub: tr.kind === 'religious' ? 'Religious tradition' : 'School / movement', keys: [norm(tr.label)] });
  for (const f of DB.core.families) searchIndex.push({ kind: 'fam', id: f.id, label: f.label, sub: 'Tradition family', keys: [norm(f.label)] });
  for (const a of DB.core.areas) searchIndex.push({ kind: 'area', id: a.id, label: a.label, sub: 'Area of thought', keys: [norm(a.label)] });
  for (const p of DB.core.periods) searchIndex.push({ kind: 'period', id: p.id, label: p.label, sub: `Period · ${fmtRange(p.start, p.end)}`, keys: [norm(p.label)] });
}
function search(q) {
  const n = norm(q.trim());
  if (!n) return [];
  const res = [];
  const y = parseYear(q);
  if (y != null && y >= DB.minYear && y <= DB.maxYear) res.push({ kind: 'year', id: y, label: `Year ${fmtYear(y)}`, sub: `${aliveAt(y).length} thinkers alive`, score: 100 });
  for (const it of searchIndex) {
    let score = 0;
    for (const k of it.keys) {
      if (k === n) score = Math.max(score, 90);
      else if (k.startsWith(n)) score = Math.max(score, 70);
      else if (k.split(/[\s,()-]+/).some((w) => w.startsWith(n))) score = Math.max(score, 60);
      else if (n.length > 2 && k.includes(n)) score = Math.max(score, 40);
    }
    if (score) res.push({ ...it, score: score + (it.kind === 'thinker' ? 5 : 0) });
  }
  return res.sort((a, b) => b.score - a.score).slice(0, 14);
}
const KIND = { thinker: 'Thinker', place: 'Place', trad: 'Tradition', fam: 'Family', area: 'Area', period: 'Period', year: 'Year' };
function choose(r) {
  $('#search-results').hidden = true;
  $('#search').value = '';
  $('#search').blur();
  if (r.kind === 'thinker') selectThinker(r.id, { profile: true });
  if (r.kind === 'place') openPlace(r.id);
  if (r.kind === 'year') setYear(r.id);
  if (r.kind === 'period') focusPeriod(r.id);
  if (r.kind === 'trad' || r.kind === 'fam' || r.kind === 'area') { toggleFilter(r.kind, r.id, true); openFilters(); }
}
function initSearch() {
  buildSearch();
  const input = $('#search'), box = $('#search-results');
  let results = [], idx = 0;
  const draw = () => {
    box.hidden = !results.length;
    box.innerHTML = results.map((r, i) => `<button class="sr${i === idx ? ' on' : ''}" data-i="${i}"><span class="sk">${KIND[r.kind]}</span><span class="sl">${esc(r.label)}</span><span class="ss">${esc(r.sub)}</span></button>`).join('');
    box.querySelectorAll('.sr').forEach((b) => b.addEventListener('mousedown', (e) => { e.preventDefault(); choose(results[+b.dataset.i]); }));
  };
  input.addEventListener('input', () => { results = search(input.value); idx = 0; draw(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { idx = Math.min(results.length - 1, idx + 1); draw(); e.preventDefault(); }
    if (e.key === 'ArrowUp') { idx = Math.max(0, idx - 1); draw(); e.preventDefault(); }
    if (e.key === 'Enter' && results[idx]) choose(results[idx]);
    if (e.key === 'Escape') { box.hidden = true; input.blur(); }
  });
  input.addEventListener('blur', () => setTimeout(() => { box.hidden = true; }, 150));
  input.addEventListener('focus', () => { if (results.length) box.hidden = false; });
}

// ---------------- routing ----------------
const syncHash = debounce(() => {
  const h = new URLSearchParams();
  h.set('y', state.year);
  if (state.panel?.kind === 'thinker') h.set('t', state.panel.id + (state.panel.full ? '' : '~'));
  if (state.panel?.kind === 'place') h.set('p', state.panel.id);
  if (state.view) h.set('v', state.view);
  for (const [k, s] of Object.entries(state.filters)) if (s.size) h.set(`f${k}`, [...s].join(','));
  history.replaceState(null, '', `#${h.toString()}`);
}, 250);
function readHash() {
  const h = new URLSearchParams(location.hash.slice(1));
  const y = parseInt(h.get('y'), 10);
  if (!Number.isNaN(y)) state.year = clamp(y, DB.minYear, DB.maxYear);
  for (const k of Object.keys(state.filters)) if (h.get(`f${k}`)) h.get(`f${k}`).split(',').forEach((x) => state.filters[k].add(x));
  return h;
}

// ---------------- layout ----------------
// Panels are positioned from the measured header and timeline, so wrapping controls never overlap them.
function initLayout() {
  const root = document.documentElement.style;
  const top = $('#topbar'), tl = $('#timeline');
  const measure = () => {
    const gap = innerWidth <= 900 ? 8 : 12;
    root.setProperty('--top-h', `${Math.ceil(top.getBoundingClientRect().bottom) + gap}px`);
    root.setProperty('--tl-h', `${Math.ceil(tl.getBoundingClientRect().height)}px`);
    invalidate();
  };
  const ro = new ResizeObserver(measure);
  ro.observe(top); ro.observe(tl);
  window.addEventListener('resize', measure);
  measure();
  // layer card: open on wide screens, collapsed on narrow ones; remembers the user's choice
  const card = $('#layers'), btn = $('#layers-toggle');
  const setOpen = (open) => {
    card.classList.toggle('collapsed', !open);
    btn.setAttribute('aria-expanded', String(open));
    $('#layers-chev').textContent = open ? 'Layers ▴' : 'Layers ▾';
  };
  const saved = sessionStorage.getItem('atlas-layers-open');
  setOpen(saved != null ? saved === '1' : innerWidth > 1100);
  btn.addEventListener('click', () => {
    const open = card.classList.contains('collapsed');
    setOpen(open);
    sessionStorage.setItem('atlas-layers-open', open ? '1' : '0');
  });
}

// ---------------- boot ----------------
async function boot() {
  try { await loadCore(); } catch (e) {
    document.body.insertAdjacentHTML('beforeend', `<div class="fatal">${esc(e.message)}</div>`); return;
  }
  initPanels(app);
  initMap({
    onThinker: (id) => selectThinker(id, { profile: false, keepYear: true }),
    onPlace: openPlace,
    onRelation: (r) => app.showRelation(r),
    onTrajectoryStop: (id, g) => { setYear(Math.max(g.s, DB.byId.get(id).b)); highlightPlace(g.p, false); },
  });
  initLayout();
  const h = readHash();
  initTimeline($('#tl-canvas'), setYear);
  setHistogram((t) => thinkerPasses(t));

  // legend
  $('#legend').innerHTML = DB.core.families.filter((f) => DB.thinkers.some((t) => t.fam === f.id)).map((f) => `<button class="lg" data-fam="${f.id}"><span class="dot" style="background:${f.color}"></span>${esc(f.label)}</button>`).join('');
  $('#legend').querySelectorAll('.lg').forEach((b) => b.addEventListener('click', () => toggleFilter('fam', b.dataset.fam)));

  // layer toggles
  const bindLayer = (id, key, fn) => $(id).addEventListener('change', (e) => { state.layers[key] = e.target.checked; fn?.(e.target.checked); render(); });
  bindLayer('#lyr-markers', 'markers'); bindLayer('#lyr-undocumented', 'undocumented'); bindLayer('#lyr-density', 'density'); bindLayer('#lyr-links', 'links');
  bindLayer('#lyr-labels', 'labels', setLabels);

  // timeline controls
  $('#tl-play').addEventListener('click', () => (state.playing ? stopPlay() : startPlay()));
  $('#tl-back').addEventListener('click', () => setYear(state.year - state.step));
  $('#tl-fwd').addEventListener('click', () => setYear(state.year + state.step));
  $('#tl-step').addEventListener('change', (e) => { state.step = +e.target.value; });
  $('#tl-speed').addEventListener('change', (e) => { state.speed = +e.target.value; });
  $('#tl-year').addEventListener('change', (e) => { const y = parseYear(e.target.value); if (y != null) setYear(y); else e.target.value = fmtYear(state.year); });
  $('#tl-year').addEventListener('keydown', (e) => { if (e.key === 'Enter') e.target.blur(); });
  const mom = $('#tl-moment');
  for (const m of DB.core.moments) mom.insertAdjacentHTML('beforeend', `<option value="${m.year}">${esc(fmtYear(m.year))} — ${esc(m.label)}</option>`);
  mom.addEventListener('change', () => { if (mom.value) setYear(+mom.value); mom.value = ''; });
  const per = $('#tl-period');
  for (const p of DB.core.periods) per.insertAdjacentHTML('beforeend', `<option value="${p.id}">${esc(p.label)} (${esc(fmtRange(p.start, p.end))})</option>`);
  per.addEventListener('change', () => focusPeriod(per.value));

  // top bar
  document.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => {
    const v = b.dataset.view;
    if (v === 'filters') { if (state.panel?.kind === 'filters' && !$('#panel').hidden) closePanel(); else openFilters(); return; }
    if (state.view === v) closeView(); else openView(v);
  }));
  $('#overlay-close').addEventListener('click', closeView);
  $('#panel-close').addEventListener('click', closePanel);
  initSearch();

  document.addEventListener('keydown', (e) => {
    if (e.target.matches('input, select, textarea')) return;
    if (e.key === ' ') { e.preventDefault(); state.playing ? stopPlay() : startPlay(); }
    if (e.key === 'ArrowRight') setYear(state.year + state.step);
    if (e.key === 'ArrowLeft') setYear(state.year - state.step);
    if (e.key === 'Escape') { if (!$('#panel').hidden) closePanel(); else if (state.view) closeView(); }
    if (e.key === '/') { e.preventDefault(); $('#search').focus(); }
  });

  filtersChanged();
  const t = h.get('t');
  if (t) { const full = !t.endsWith('~'); selectThinker(t.replace('~', ''), { profile: full, keepYear: true }); }
  else if (h.get('p')) openPlace(h.get('p'));
  if (h.get('v')) openView(h.get('v'));
  render();
}

boot();
