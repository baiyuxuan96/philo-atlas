// Side panel content: thinker card & full profile, city profile, relation detail, filters.
import { DB, locate, nameAt, contextAt, loadProfile, coPresence, contemporaries, placeOccupants, familyColor } from './data.js';
import { esc, fmtYear, fmtRange, fmtLife } from './util.js';

let app;
const $ = (s) => document.querySelector(s);
export function initPanels(a) { app = a; }

const CERT_LABEL = { c: 'documented', a: 'approximate', u: 'uncertain', t: 'traditional', x: 'no record' };
const certBadge = (c) => `<span class="cert cert-${c}" title="${esc(DB.core.certainty[c]?.note || 'No documented location for this year; showing nearest documented place.')}">${CERT_LABEL[c]}</span>`;
const famDot = (f) => `<span class="dot" style="background:${familyColor(f)}"></span>`;
const tLink = (t) => `<a href="#" class="tlink" data-t="${t.id}">${famDot(t.fam)}${esc(t.name)}</a>`;
const pLink = (pid, y) => `<a href="#" class="plink" data-p="${pid}">${esc(nameAt(pid, y))}</a>`;
const chip = (kind, id, label) => `<button class="chip" data-kind="${kind}" data-id="${id}">${esc(label)}</button>`;

export function showPanel(html, cls = '') {
  const panel = $('#panel');
  $('#panel-body').innerHTML = html;
  panel.className = `panel ${cls}`;
  panel.hidden = false;
  document.body.classList.add('panel-open');
  panel.scrollTop = 0;
  wire($('#panel-body'));
}
export function hidePanel() { $('#panel').hidden = true; document.body.classList.remove('panel-open'); }

/** Delegate links/chips inside any container. */
export function wire(root) {
  root.querySelectorAll('.tlink').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); app.selectThinker(a.dataset.t, { profile: true }); }));
  root.querySelectorAll('.plink').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); app.openPlace(a.dataset.p); }));
  root.querySelectorAll('.ylink').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault(); app.setYear(+a.dataset.y);
    if (a.dataset.p) app.highlight(a.dataset.p);
  }));
  root.querySelectorAll('.chip[data-kind]').forEach((b) => b.addEventListener('click', () => app.toggleFilter(b.dataset.kind, b.dataset.id, true)));
}

// ---------------- thinker ----------------
export async function renderThinker(id, year, { full = false } = {}) {
  const t = DB.byId.get(id);
  const alive = year >= t.b && year <= t.d;
  const loc = alive ? locate(t, year) : null;
  const fam = DB.families.get(t.fam);
  const tradChips = t.trad.map((x) => chip('trad', x, DB.traditions.get(x)?.label || x)).join('');
  const areaChips = t.areas.map((x) => chip('area', x, DB.areas.get(x)?.label || x)).join('');
  const where = loc ? `
    <div class="now">
      <div class="now-h">In ${esc(fmtYear(year))} ${certBadge(loc.cert)}</div>
      <div class="now-place">${pLink(loc.pid, year)} <span class="muted">· ${esc(loc.place.m)}</span></div>
      ${contextAt(loc.pid, year) ? `<div class="muted small">${esc(contextAt(loc.pid, year))}</div>` : ''}
      ${loc.documented
        ? `<p><span class="cat">${esc(DB.core.categories[loc.stay.cat])}, ${esc(fmtRange(loc.stay.s, loc.stay.e))}.</span> ${esc(loc.stay.desc)}</p>`
        : `<p class="muted">No documented location for this year. Shown at the nearest documented place (${esc(fmtRange(loc.stay.s, loc.stay.e))}).</p>`}
      ${loc.also.length ? `<p class="small muted">Also recorded this year: ${loc.also.map((s) => pLink(s.p, year)).join(', ')}</p>` : ''}
    </div>` : `<div class="now muted">Not alive in ${esc(fmtYear(year))}. ${t.b > year ? `Born ${esc(fmtYear(t.b))}.` : `Died ${esc(fmtYear(t.d))}.`}</div>`;

  const head = `
    <div class="ph" style="--c:${fam.color}">
      <div class="fam-tag">${esc(fam.label)}</div>
      <h2>${esc(t.name)}</h2>
      <div class="life">${esc(fmtLife(t))}${t.bp ? ` · born ${pLink(t.bp, t.b)}` : ''}${t.dp ? ` · died ${pLink(t.dp, t.d)}` : ''}</div>
      ${t.alt?.length ? `<div class="alt muted">Also: ${esc(t.alt.join(', '))}</div>` : ''}
    </div>
    <div class="chips">${tradChips}</div>
    <div class="chips areas">${areaChips}</div>
    <p class="summary">${esc(t.sum)}</p>
    ${where}
    <div class="actions">
      ${full ? '' : `<button class="btn primary" data-act="profile">Full profile</button>`}
      <button class="btn" data-act="traj">${app.state.trajectory === id ? 'Hide' : 'Show'} life trajectory</button>
      <button class="btn" data-act="journey">▶ Animate journey</button>
      ${alive ? '' : `<button class="btn" data-act="goto">Go to ${esc(fmtYear(Math.min(t.d, t.b + 40)))}</button>`}
    </div>`;

  if (!full) {
    showPanel(head, 'card');
    bindThinkerActions(id, t);
    return;
  }
  showPanel(`${head}<div class="loading">Loading profile…</div>`, 'profile');
  bindThinkerActions(id, t);
  const prof = await loadProfile(id);
  if (app.state.selected !== id) return;
  const body = `
    ${prof.datesNote ? `<p class="note">⚠ ${esc(prof.datesNote)}</p>` : ''}
    <h3>Life on the map <span class="muted small">· ${t.cov}% of lifespan geographically documented</span></h3>
    ${lifeTimeline(t, prof, year)}
    ${prof.works.length ? `<h3>Major works</h3><ul class="works">${prof.works.sort((a, b) => a[1] - b[1]).map(([w, y]) => `<li><a href="#" class="ylink" data-y="${y}">${esc(fmtYear(y))}</a> <i>${esc(w)}</i></li>`).join('')}</ul>` : ''}
    <h3>Intellectual relationships</h3>
    ${relationsHtml(id)}
    <h3>Historical coexistence</h3>
    <p class="small muted">Computed from biographical episodes. Being in the same place at the same time does <b>not</b> imply that two people met; documented contacts are listed above.</p>
    <div class="tabs" role="tablist">
      <button class="tab on" data-tab="same">Same city</button>
      <button class="tab" data-tab="near">Nearby</button>
      <button class="tab" data-tab="cont">Contemporaries</button>
    </div>
    <div id="coex"></div>
    <h3>Sources</h3>
    <ul class="sources">${prof.src.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`).join('')}</ul>
    <p class="small muted">Episodes are summarised from these reference works and the scholarship they cite. Certainty labels mark how far each date and place is established.</p>`;
  const panelBody = $('#panel-body');
  panelBody.querySelector('.loading')?.remove();
  panelBody.insertAdjacentHTML('beforeend', body);
  wire(panelBody);
  panelBody.querySelectorAll('.ep').forEach((li) => li.addEventListener('click', (e) => {
    if (e.target.closest('a')) return;
    app.setYear(+li.dataset.y);
    if (li.dataset.p) app.highlight(li.dataset.p);
    panelBody.querySelectorAll('.ep.on').forEach((x) => x.classList.remove('on'));
    li.classList.add('on');
  }));
  let km = 300;
  const coex = panelBody.querySelector('#coex');
  const renderTab = (tab) => {
    panelBody.querySelectorAll('.tab').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
    if (tab === 'same') coex.innerHTML = coexHtml(coPresence(id, 0), false);
    if (tab === 'near') {
      coex.innerHTML = `<label class="small">Within <input type="range" id="km" min="50" max="1500" step="50" value="${km}"> <b id="kmv">${km}</b> km</label><div id="nearlist"></div>`;
      const upd = () => { coex.querySelector('#kmv').textContent = km; coex.querySelector('#nearlist').innerHTML = coexHtml(coPresence(id, km), true); wire(coex.querySelector('#nearlist')); };
      coex.querySelector('#km').addEventListener('input', (e) => { km = +e.target.value; upd(); });
      upd();
      return;
    }
    if (tab === 'cont') coex.innerHTML = contHtml(id);
    wire(coex);
  };
  panelBody.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => renderTab(b.dataset.tab)));
  renderTab('same');
}

function bindThinkerActions(id, t) {
  const body = $('#panel-body');
  body.querySelector('[data-act=profile]')?.addEventListener('click', () => app.selectThinker(id, { profile: true }));
  body.querySelector('[data-act=traj]')?.addEventListener('click', () => app.toggleTrajectory(id));
  body.querySelector('[data-act=journey]')?.addEventListener('click', () => app.playJourney(id));
  body.querySelector('[data-act=goto]')?.addEventListener('click', () => app.setYear(Math.min(t.d, t.b + 40)));
}

function lifeTimeline(t, prof, year) {
  const stays = DB.staysBy.get(t.id);
  const items = stays.map((s) => ({ kind: 'stay', y: s.s, e: s.e, p: s.p, cat: s.cat, cert: s.cert, desc: s.desc }));
  for (const [y, p, cat, cert, desc] of prof.events) {
    if (cat === 'birth' && stays.some((s) => s.s === y && s.p === p && s.cat === 'childhood')) { items.push({ kind: 'point', y, e: y, p, cat, cert, desc, minor: true }); continue; }
    items.push({ kind: 'point', y, e: y, p, cat, cert, desc });
  }
  // gaps in geographic documentation
  let cursor = t.b;
  for (const s of stays) {
    if (s.s > cursor + 1) items.push({ kind: 'gap', y: cursor + 1, e: s.s - 1 });
    cursor = Math.max(cursor, s.e);
  }
  if (cursor < t.d - 1) items.push({ kind: 'gap', y: cursor + 1, e: t.d - 1 });
  items.sort((a, b) => a.y - b.y || (a.kind === 'point') - (b.kind === 'point') || a.e - b.e);
  return `<ol class="life-tl">${items.map((it) => {
    if (it.kind === 'gap') return `<li class="gap"><span class="yr">${esc(fmtRange(it.y, it.e))}</span><span class="muted">No documented location.</span></li>`;
    const on = year >= it.y && year <= it.e ? ' on' : '';
    return `<li class="ep ${it.kind}${on}${it.minor ? ' minor' : ''}" data-y="${it.y}" ${it.p ? `data-p="${it.p}"` : ''} title="Click to show on the map">
      <span class="yr">${esc(it.kind === 'stay' ? fmtRange(it.y, it.e) : fmtYear(it.y))}</span>
      <div class="ep-b">
        <div class="ep-h">${it.p ? pLink(it.p, it.y) : '<span class="muted">place unknown</span>'} <span class="cat">${esc(DB.core.categories[it.cat] || it.cat)}</span> ${certBadge(it.cert)}</div>
        ${it.p && DB.places[it.p] ? `<div class="small muted">${esc(DB.places[it.p].m)}${contextAt(it.p, it.y) ? ` · ${esc(contextAt(it.p, it.y))}` : ''}</div>` : ''}
        <div>${esc(it.desc)}</div>
      </div></li>`;
  }).join('')}</ol>`;
}

export function relationsHtml(id) {
  const rels = DB.relBy.get(id) || [];
  if (!rels.length) return '<p class="muted small">No relationships recorded yet.</p>';
  const RT = DB.core.relationTypes;
  const personal = [], intellectual = [];
  for (const r of rels) {
    const out = r.a === id;
    const other = DB.byId.get(out ? r.b : r.a);
    const label = out || RT[r.type].symmetric ? RT[r.type].label : RT[r.type].inverse;
    const row = `<li class="rel rel-${r.type}">
      <div><span class="rtype">${esc(label)}</span> ${tLink(other)} <span class="rc rc-${r.cert}">${esc(r.cert)}</span></div>
      <div class="small">${esc(r.desc)}</div>
      ${r.year != null ? `<div class="small"><a href="#" class="ylink" data-y="${r.year}" ${r.place ? `data-p="${r.place}"` : ''}>${esc(fmtYear(r.year))}${r.place ? ` · ${esc(nameAt(r.place, r.year))}` : ''}</a></div>` : ''}
    </li>`;
    (RT[r.type].personal ? personal : intellectual).push(row);
  }
  return `${personal.length ? `<h4>Personal (documented contact)</h4><ul class="rels">${personal.join('')}</ul>` : ''}
          ${intellectual.length ? `<h4>Intellectual influence &amp; critique</h4><ul class="rels">${intellectual.join('')}</ul>` : ''}`;
}

function coexHtml(list, showDist) {
  if (!list.length) return '<p class="muted small">No other thinker in the database is documented there at the same time.</p>';
  return `<ul class="coex">${list.map(({ t, list: l }) => {
    const known = (DB.relBy.get(t.id) || []).some((r) => (r.a === t.id || r.b === t.id) && (r.a === app.state.selected || r.b === app.state.selected) && DB.core.relationTypes[r.type].personal);
    const items = l.slice(0, 3).map((o) => `<a href="#" class="ylink" data-y="${o.from}" data-p="${o.theirs.p}">${esc(fmtRange(o.from, o.to))} · ${esc(nameAt(o.theirs.p, o.from))}${showDist && o.dist ? ` (${o.dist} km)` : ''}</a>`).join('; ');
    return `<li>${tLink(t)} ${known ? '<span class="rc rc-documented">documented contact</span>' : '<span class="rc rc-none">no recorded contact</span>'}<div class="small">${items}${l.length > 3 ? ` +${l.length - 3}` : ''}</div></li>`;
  }).join('')}</ul>`;
}

function contHtml(id) {
  const list = contemporaries(id);
  if (!list.length) return '<p class="muted small">No contemporaries in the database.</p>';
  const by = new Map();
  for (const c of list) { if (!by.has(c.t.fam)) by.set(c.t.fam, []); by.get(c.t.fam).push(c); }
  const me = DB.byId.get(id);
  return [...by.entries()].sort((a, b) => (a[0] === me.fam ? -1 : b[0] === me.fam ? 1 : b[1].length - a[1].length)).map(([fam, l]) => `
    <h4>${famDot(fam)} ${esc(DB.families.get(fam).label)} <span class="muted small">(${l.length})</span></h4>
    <ul class="cont">${l.map((c) => `<li>${tLink(c.t)} <span class="muted small">${esc(fmtLife(c.t))} · ${c.years} shared years</span></li>`).join('')}</ul>`).join('');
}

// ---------------- place ----------------
export function renderPlace(pid, year) {
  const p = DB.places[pid];
  const occ = placeOccupants(pid);
  const ids = [...new Set(occ.map((s) => s.t))];
  const now = occ.filter((s) => s.s <= year && year <= s.e);
  const nowIds = [...new Set(now.map((s) => s.t))];
  const fams = {};
  for (const id of ids) { const f = DB.byId.get(id).fam; fams[f] = (fams[f] || 0) + 1; }
  const ctx = Array.isArray(p.ctx) ? `<ul class="ctx">${p.ctx.map(([a, b, n]) => `<li><span class="yr">${a == null ? '…' : esc(fmtYear(a))} – ${b == null ? '…' : esc(fmtYear(b))}</span> ${esc(n)}</li>`).join('')}</ul>` : '';
  const names = (p.names || []).length > 1 || (p.names?.[0] && p.names[0][2] !== p.n) ? `<div class="small muted">Names: ${p.names.map(([a, b, n]) => `${esc(n)}${a != null || b != null ? ` (${a == null ? '…' : fmtYear(a)}–${b == null ? '…' : fmtYear(b)})` : ''}`).join('; ')}</div>` : '';
  const html = `
    <div class="ph place">
      <div class="fam-tag">Place${p.approx ? ' · approximate location' : ''}</div>
      <h2>${esc(nameAt(pid, year))}</h2>
      <div class="life">${esc(p.m)} · ${p.lat.toFixed(2)}°, ${p.lon.toFixed(2)}° · ${esc(DB.regions.get(p.r).label)}</div>
      ${names}
    </div>
    ${contextAt(pid, year) ? `<p><b>In ${esc(fmtYear(year))}:</b> ${esc(contextAt(pid, year))}</p>` : ''}
    ${p.about ? `<p class="summary">${esc(p.about)}</p>` : ''}
    <div class="actions"><button class="btn" data-act="fly">Show on map</button></div>
    <h3>Thinkers present in ${esc(fmtYear(year))} <span class="muted small">(${nowIds.length})</span></h3>
    ${nowIds.length ? `<ul class="cont">${nowIds.map((id) => { const s = now.find((x) => x.t === id); return `<li>${tLink(DB.byId.get(id))} <span class="small muted">${esc(DB.core.categories[s.cat])}, ${esc(fmtRange(s.s, s.e))} ${CERT_LABEL[s.cert] !== 'documented' ? `(${CERT_LABEL[s.cert]})` : ''}</span></li>`; }).join('')}</ul>` : '<p class="muted small">None documented in this year.</p>'}
    <h3>Philosophical presence through time</h3>
    ${presenceChart(occ, year)}
    <div class="chips">${Object.entries(fams).sort((a, b) => b[1] - a[1]).map(([f, n]) => `<span class="chip static">${famDot(f)}${esc(DB.families.get(f).label)} · ${n}</span>`).join('')}</div>
    ${p.inst?.length ? `<h3>Schools &amp; institutions</h3><ul class="inst">${p.inst.map(([n, a, b]) => `<li><a href="#" class="ylink" data-y="${a}" data-p="${pid}">${esc(fmtYear(a))}${b ? `–${esc(fmtYear(b))}` : '–'}</a> ${esc(n)}</li>`).join('')}</ul>` : ''}
    ${ctx ? `<h3>Political context</h3>${ctx}` : ''}
    <h3>Intellectual history of the city <span class="muted small">(${ids.length} thinkers)</span></h3>
    <ol class="city-tl">${occ.map((s) => { const t = DB.byId.get(s.t); return `<li><a href="#" class="ylink" data-y="${s.s}" data-p="${pid}"><span class="yr">${esc(fmtRange(s.s, s.e))}</span></a> ${tLink(t)} <span class="small muted">${esc(DB.core.categories[s.cat])}</span><div class="small">${esc(s.desc)}</div></li>`; }).join('')}</ol>`;
  showPanel(html, 'place');
  $('#panel-body [data-act=fly]').addEventListener('click', () => app.highlight(pid));
  $('#panel-body .pchart')?.addEventListener('click', (e) => { const y = e.target.closest('[data-y]')?.dataset.y; if (y) app.setYear(+y); });
}

function presenceChart(occ, year) {
  if (!occ.length) return '';
  const BIN = 25;
  const lo = Math.floor(Math.min(...occ.map((s) => s.s)) / BIN) * BIN;
  const hi = Math.ceil(Math.min(1900, Math.max(...occ.map((s) => s.e))) / BIN) * BIN;
  const bins = [];
  for (let y = lo; y <= hi; y += BIN) bins.push([y, new Set(occ.filter((s) => s.s <= y + BIN - 1 && s.e >= y).map((s) => s.t)).size]);
  const max = Math.max(1, ...bins.map((b) => b[1]));
  const W = 340, H = 70, bw = W / bins.length;
  const yx = ((year - lo) / (hi - lo + BIN)) * W;
  return `<svg class="pchart" viewBox="0 0 ${W} ${H + 14}" width="100%" role="img" aria-label="Number of thinkers present per 25 years">
    ${bins.map(([y, n], i) => `<rect data-y="${y}" x="${i * bw + 0.5}" y="${H - (n / max) * H}" width="${Math.max(1, bw - 1)}" height="${(n / max) * H}" fill="var(--ink)" opacity="${n ? 0.55 : 0}"><title>${fmtRange(y, y + BIN - 1)}: ${n}</title></rect>`).join('')}
    ${year >= lo && year <= hi + BIN ? `<line x1="${yx}" x2="${yx}" y1="0" y2="${H}" stroke="var(--accent)" stroke-width="1.5"/>` : ''}
    <text x="0" y="${H + 12}" font-size="10" fill="currentColor">${esc(fmtYear(lo))}</text>
    <text x="${W}" y="${H + 12}" font-size="10" text-anchor="end" fill="currentColor">${esc(fmtYear(hi))}</text>
  </svg>`;
}

// ---------------- relation ----------------
export function renderRelation(r) {
  const A = DB.byId.get(r.a), B = DB.byId.get(r.b);
  const RT = DB.core.relationTypes[r.type];
  showPanel(`
    <div class="ph"><div class="fam-tag">Relationship · ${esc(RT.personal ? 'personal contact' : 'intellectual')}</div>
    <h2>${esc(A.short)} → ${esc(B.short)}</h2>
    <div class="life">${tLink(A)} <b>${esc(RT.label.toLowerCase())}</b> ${tLink(B)}</div></div>
    <p><span class="rc rc-${r.cert}">${esc(r.cert)}</span> <span class="small muted">${esc(DB.core.relationCertainty[r.cert])}</span></p>
    <p class="summary">${esc(r.desc)}</p>
    ${r.year != null ? `<p><a href="#" class="ylink" data-y="${r.year}" ${r.place ? `data-p="${r.place}"` : ''}>Show ${esc(fmtYear(r.year))}${r.place ? ` · ${esc(nameAt(r.place, r.year))}` : ''} on the map</a></p>` : '<p class="small muted">No specific date or place: an influence through texts.</p>'}
  `, 'card');
}

// ---------------- filters ----------------
export function renderFilters(state, counts) {
  const f = state.filters;
  const group = (kind, title, items, note = '') => `
    <h3>${esc(title)} ${note ? `<span class="muted small">${esc(note)}</span>` : ''}</h3>
    <div class="chips">${items.map(([id, label, color, n]) => `<button class="chip fchip${f[kind].has(id) ? ' on' : ''}" data-fk="${kind}" data-id="${id}">${color ? famDot2(color) : ''}${esc(label)}${n != null ? ` <span class="muted">${n}</span>` : ''}</button>`).join('')}</div>`;
  const famDot2 = (c) => `<span class="dot" style="background:${c}"></span>`;
  const cnt = (fn) => { const m = {}; for (const t of DB.thinkers) for (const k of fn(t)) m[k] = (m[k] || 0) + 1; return m; };
  const tc = cnt((t) => t.trad), ac = cnt((t) => t.areas), fc = cnt((t) => [t.fam]);
  const trad = (kind) => DB.core.traditions.filter((t) => (kind === 'religious' ? t.kind === 'religious' : t.kind !== 'religious') && tc[t.id]).map((t) => [t.id, t.label, null, tc[t.id]]);
  showPanel(`
    <div class="ph"><div class="fam-tag">Filters</div><h2>Filter the atlas</h2>
    <div class="life">${counts.shown} of ${counts.alive} thinkers alive in ${esc(fmtYear(state.year))} shown · combine freely (OR within a group, AND across groups)</div></div>
    <div class="actions"><button class="btn" data-act="clear">Clear all filters</button></div>
    ${group('fam', 'Tradition family', DB.core.families.filter((x) => fc[x.id]).map((x) => [x.id, x.label, x.color, fc[x.id]]))}
    ${group('region', 'Region', DB.core.regions.map((r) => [r.id, r.label]), '(where the thinker is in the selected year)')}
    ${group('trad', 'Religious tradition', trad('religious'))}
    ${group('area', 'Area of thought', DB.core.areas.filter((a) => ac[a.id]).map((a) => [a.id, a.label, null, ac[a.id]]))}
    ${group('trad', 'School or movement', trad('school'))}
    <h3>Historical period</h3>
    <div class="chips">${DB.core.periods.map((p) => `<button class="chip" data-period="${p.id}">${esc(p.label)} <span class="muted">${esc(fmtRange(p.start, p.end))}</span></button>`).join('')}</div>
    <p class="small muted">Choosing a period focuses the timeline on it.</p>
  `, 'filters');
  const body = $('#panel-body');
  body.querySelectorAll('.fchip').forEach((b) => b.addEventListener('click', () => app.toggleFilter(b.dataset.fk, b.dataset.id)));
  body.querySelector('[data-act=clear]').addEventListener('click', () => app.clearFilters());
  body.querySelectorAll('[data-period]').forEach((b) => b.addEventListener('click', () => app.focusPeriod(b.dataset.period)));
}
