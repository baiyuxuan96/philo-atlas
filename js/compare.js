// "Compare worlds": synchronised regional maps and lists for the selected year.
import { DB, nameAt, familyColor } from './data.js';
import { loadLand, LAND_STYLE } from './map.js';
import { esc, fmtYear } from './util.js';

const L = window.L;
let maps = [];

const FAMILY_GROUPS = [
  { id: 'g-greek-christian', label: 'Greek, Roman & Christian', fams: ['greek', 'christian'] },
  { id: 'g-islamic', label: 'Islamic & Iranian', fams: ['islamic', 'persian'] },
  { id: 'g-jewish', label: 'Jewish', fams: ['jewish'] },
  { id: 'g-indic', label: 'Hindu, Jain, Sikh & Indian Buddhist', fams: ['hindu', 'jain', 'sikh', 'shramana'], buddhistRegion: 'south-asia' },
  { id: 'g-east', label: 'East & Southeast Asian', fams: ['confucian', 'daoist', 'chinese', 'shinto'], buddhistRegion: 'east-asia' },
  { id: 'g-modern', label: 'Modern secular & indigenous', fams: ['modern', 'indigenous'] },
];

export function renderCompare(body, tools, app) {
  const st = app.state.cmp || (app.state.cmp = { by: 'region' });
  tools.innerHTML = `<div class="net-tools">
    <label class="lt"><input type="radio" name="cmpby" value="region" ${st.by === 'region' ? 'checked' : ''}> by region</label>
    <label class="lt"><input type="radio" name="cmpby" value="family" ${st.by === 'family' ? 'checked' : ''}> by tradition</label>
    <span class="muted small">Follows the timeline — press ▶ to watch the worlds change together.</span></div>`;
  tools.querySelectorAll('[name=cmpby]').forEach((r) => r.addEventListener('change', () => { st.by = r.value; build(body, app); update(body, app); }));
  build(body, app);
  update(body, app);
}

function groups(by) {
  if (by === 'region') return DB.core.regions.map((r) => ({ id: r.id, label: r.label, bounds: r.bounds, test: (t, loc) => loc.place.r === r.id }));
  return FAMILY_GROUPS.map((g) => ({
    id: g.id, label: g.label, bounds: null,
    test: (t, loc) => g.fams.includes(t.fam) || (t.fam === 'buddhist' && g.buddhistRegion && loc.place.r === g.buddhistRegion) || (t.fam === 'buddhist' && g.id === 'g-east' && (loc.place.r === 'central-asia' || loc.place.r === 'southeast-asia')),
  }));
}

function build(body, app) {
  for (const m of maps) m.map.remove();
  maps = [];
  const gs = groups(app.state.cmp.by);
  body.innerHTML = `<div class="cmp-year" id="cmp-year"></div><div class="cmp-grid">${gs.map((g) => `
    <div class="cmp-col" data-g="${g.id}">
      <div class="cmp-h"><b>${esc(g.label)}</b> <span class="cmp-n"></span></div>
      <div class="cmp-map" id="cm-${g.id}"></div>
      <div class="cmp-centres small"></div>
      <ul class="cmp-list"></ul>
    </div>`).join('')}</div>
    <div class="cmp-links"></div>`;
  for (const g of gs) {
    const map = L.map(`cm-${g.id}`, { zoomControl: false, attributionControl: false, dragging: true, scrollWheelZoom: false, doubleClickZoom: false, boxZoom: false, keyboard: false });
    loadLand().then((geo) => L.geoJSON(geo, { interactive: false, style: { ...LAND_STYLE, weight: 0.5 } }).addTo(map)).catch(() => {});
    if (g.bounds) map.fitBounds(g.bounds); else map.setView([30, 50], 1);
    const layer = L.layerGroup().addTo(map);
    maps.push({ g, map, layer });
  }
}

export function update(body, app) {
  if (!maps.length) return;
  const y = app.state.year;
  body.querySelector('#cmp-year').innerHTML = `<span>${esc(fmtYear(y))}</span> — what was happening simultaneously across the philosophical world.`;
  const alive = app.aliveVisible();
  const colOf = new Map();
  for (const m of maps) {
    const items = alive.filter(({ t, loc }) => loc && m.g.test(t, loc));
    for (const it of items) colOf.set(it.t.id, m.g.id);
    m.layer.clearLayers();
    for (const { t, loc } of items) {
      L.circleMarker([loc.place.lat, loc.place.lon], { radius: 5, color: '#fff', weight: 1, fillColor: familyColor(t.fam), fillOpacity: loc.documented ? 0.95 : 0.35 })
        .bindTooltip(`${esc(t.name)} · ${esc(nameAt(loc.pid, y))}`, { className: 'tt' }).on('click', () => app.selectThinker(t.id, { profile: true })).addTo(m.layer);
    }
    if (!m.g.bounds && items.length) m.map.fitBounds(L.latLngBounds(items.map(({ loc }) => [loc.place.lat, loc.place.lon])).pad(0.4), { maxZoom: 5 });
    const col = body.querySelector(`[data-g="${m.g.id}"]`);
    col.querySelector('.cmp-n').textContent = items.length ? `${items.length} alive` : '';
    const byPlace = new Map();
    for (const { loc } of items) if (loc.documented) byPlace.set(loc.pid, (byPlace.get(loc.pid) || 0) + 1);
    const top = [...byPlace.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
    col.querySelector('.cmp-centres').innerHTML = top.length ? `Centres: ${top.map(([p, n]) => `<a href="#" class="plink" data-p="${p}">${esc(nameAt(p, y))}</a>${n > 1 ? ` (${n})` : ''}`).join(', ')}` : '<span class="muted">No thinker in the database is located here in this year.</span>';
    col.querySelector('.cmp-list').innerHTML = items.sort((a, b) => a.t.b - b.t.b).map(({ t, loc }) => `<li><a href="#" class="tlink" data-t="${t.id}"><span class="dot" style="background:${familyColor(t.fam)}"></span>${esc(t.name)}</a> <span class="muted small">${esc(nameAt(loc.pid, y))}${loc.documented ? ` · ${esc(DB.core.categories[loc.stay.cat].toLowerCase())}` : ' (last known)'}</span></li>`).join('');
  }
  // cross-world documented contacts or influences between living thinkers
  const cross = DB.relations.filter((r) => colOf.has(r.a) && colOf.has(r.b) && colOf.get(r.a) !== colOf.get(r.b));
  body.querySelector('.cmp-links').innerHTML = `<h3>Connections between these worlds among the living</h3>${cross.length
    ? `<ul>${cross.map((r) => `<li><a href="#" class="tlink" data-t="${r.a}">${esc(DB.byId.get(r.a).short)}</a> ${esc(DB.core.relationTypes[r.type].label.toLowerCase())} <a href="#" class="tlink" data-t="${r.b}">${esc(DB.byId.get(r.b).short)}</a> <span class="rc rc-${r.cert}">${r.cert}</span> <span class="small muted">${esc(r.desc)}</span></li>`).join('')}</ul>`
    : '<p class="muted small">No documented relationship links living thinkers of different columns in this year. Parallel developments here are contemporaneous, not necessarily connected.</p>'}`;
  app.wire(body);
}

export function destroyCompare() { for (const m of maps) m.map.remove(); maps = []; }
export function invalidateCompare() { for (const m of maps) m.map.invalidateSize(); }
