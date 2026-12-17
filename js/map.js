// Leaflet map: thinker markers (clustered), density of intellectual centres, relation lines,
// individual trajectories and transient highlights.
import { DB, locate, nameAt, density, familyColor } from './data.js';
import { esc, fmtRange } from './util.js';

const L = window.L;
let map, cluster, densityLayer, linksLayer, trajLayer, hiLayer, labelsLayer;
let handlers = {};
let prevIds = new Set();
let prevPlace = new Map();

export function initMap(h) {
  handlers = h;
  map = L.map('map', { zoomControl: false, worldCopyJump: true, minZoom: 2, maxZoom: 12, zoomSnap: 0.5 }).setView([33, 40], 3);
  L.control.zoom({ position: 'bottomright' }).addTo(map);
  L.control.scale({ position: 'bottomright', imperial: false }).addTo(map);
  map.createPane('labels');
  map.getPane('labels').style.zIndex = 450;
  map.getPane('labels').style.pointerEvents = 'none';
  map.attributionControl.addAttribution('Coastlines: <a href="https://www.naturalearthdata.com/">Natural Earth</a>');
  drawBasemap();
  cluster = L.markerClusterGroup({
    maxClusterRadius: (z) => (z < 4 ? 46 : z < 7 ? 34 : 22),
    showCoverageOnHover: false, spiderfyOnMaxZoom: true, chunkedLoading: true,
    spiderLegPolylineOptions: { weight: 1, color: '#6b5d4f', opacity: 0.6 },
    iconCreateFunction: clusterIcon,
  });
  cluster.on('clusterclick', (e) => {
    const ms = e.layer.getAllChildMarkers();
    const pids = new Set(ms.map((m) => m.options.pid));
    if (pids.size === 1) handlers.onPlace?.([...pids][0]);
  });
  map.addLayer(cluster);
  densityLayer = L.layerGroup();
  linksLayer = L.layerGroup();
  trajLayer = L.layerGroup().addTo(map);
  hiLayer = L.layerGroup().addTo(map);
  const zoomClass = () => map.getContainer().classList.toggle('show-labels', map.getZoom() >= 5);
  map.on('zoomend', zoomClass);
  zoomClass();
  return map;
}

function clusterIcon(c) {
  const ms = c.getAllChildMarkers();
  const n = ms.length;
  const counts = {};
  for (const m of ms) counts[m.options.fam] = (counts[m.options.fam] || 0) + 1;
  let acc = 0;
  const stops = Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([f, k]) => {
    const a = (acc / n) * 360; acc += k; const b = (acc / n) * 360;
    return `${familyColor(f)} ${a}deg ${b}deg`;
  }).join(',');
  const size = Math.round(24 + Math.min(26, Math.sqrt(n) * 5));
  const pids = new Set(ms.map((m) => m.options.pid));
  const label = pids.size === 1 ? `<em>${esc(nameAt([...pids][0], ms[0].options.year))}</em>` : '';
  return L.divIcon({
    html: `<div class="cl" style="width:${size}px;height:${size}px;background:conic-gradient(${stops})"><span>${n}</span></div>${label}`,
    className: 'cl-wrap', iconSize: [size, size],
  });
}

/** Render thinkers for the year. items: [{t, loc}] already filtered. */
export function renderThinkers(items, year, opts) {
  cluster.clearLayers();
  const markers = [];
  const ids = new Set();
  const places = new Map();
  for (const { t, loc } of items) {
    if (!loc) continue;
    if (!loc.documented && !opts.showUndocumented) continue;
    ids.add(t.id);
    places.set(t.id, loc.pid);
    const isNew = opts.animate && !prevIds.has(t.id);
    const moved = opts.animate && prevIds.has(t.id) && prevPlace.get(t.id) !== loc.pid;
    const sel = opts.selected === t.id;
    const icon = L.divIcon({
      className: 'pm-wrap',
      html: `<div class="pm mc-${loc.cert}${isNew ? ' is-new' : ''}${moved ? ' is-moved' : ''}${sel ? ' is-sel' : ''}" style="--c:${familyColor(t.fam)}"></div><span class="pm-label">${esc(t.short)}</span>`,
      iconSize: [16, 16], iconAnchor: [8, 8],
    });
    const m = L.marker([loc.place.lat, loc.place.lon], { icon, fam: t.fam, pid: loc.pid, year, tid: t.id, riseOnHover: true });
    m.bindTooltip(`<b>${esc(t.name)}</b><br>${esc(nameAt(loc.pid, year))}${loc.documented ? '' : ' <i>(last documented place)</i>'}`, { direction: 'top', offset: [0, -6], className: 'tt' });
    m.on('click', () => handlers.onThinker?.(t.id));
    markers.push(m);
  }
  cluster.addLayers(markers);
  prevIds = ids;
  prevPlace = places;
}

export function setLabels(on) { if (!labelsLayer) return; if (on) labelsLayer.addTo(map); else labelsLayer.remove(); }

// Self-drawn basemap: Natural Earth land polygons and a graticule — no modern borders or labels,
// which would be anachronistic for most of the period covered. Modern borders are an optional layer.
let landP = null;
export function loadLand() {
  if (!landP) landP = fetch('https://unpkg.com/world-atlas@2.0.2/land-50m.json').then((r) => r.json()).then((t) => window.topojson.feature(t, t.objects.land));
  return landP;
}
export const LAND_STYLE = { color: '#9b8a6a', weight: 0.8, fillColor: '#f3ead6', fillOpacity: 1 };
async function drawBasemap() {
  map.createPane('base');
  map.getPane('base').style.zIndex = 250;
  map.getPane('base').style.pointerEvents = 'none';
  const renderer = L.canvas({ padding: 0.5, pane: 'base' });
  const grat = [];
  for (let lat = -75; lat <= 75; lat += 15) grat.push([[lat, -540], [lat, 540]]);
  for (let lon = -540; lon <= 540; lon += 15) grat.push([[-85, lon], [85, lon]]);
  L.polyline(grat, { renderer, pane: 'base', color: '#8c7a5c', weight: 0.5, opacity: 0.25, interactive: false }).addTo(map);
  try {
    const topo = window.topojson;
    const landGeo = await loadLand();
    const countries = await fetch('https://unpkg.com/world-atlas@2.0.2/countries-50m.json').then((r) => r.json());
    const shift = (geo, dx) => ({ ...geo, features: geo.features.map((f) => ({ ...f, geometry: shiftGeom(f.geometry, dx) })) });
    for (const dx of [-360, 0, 360]) {
      L.geoJSON(dx ? shift(landGeo, dx) : landGeo, { renderer, pane: 'base', interactive: false, style: LAND_STYLE }).addTo(map);
    }
    const borders = topo.mesh(countries, countries.objects.countries, (a, b) => a !== b);
    labelsLayer = L.geoJSON(borders, { renderer, pane: 'base', interactive: false, style: { color: '#7d6b52', weight: 0.6, opacity: 0.55, dashArray: '3 3' } });
  } catch (e) {
    console.warn('Basemap could not be loaded', e);
  }
}
function shiftGeom(g, dx) {
  const sh = (c) => (typeof c[0] === 'number' ? [c[0] + dx, c[1]] : c.map(sh));
  return { ...g, coordinates: sh(g.coordinates) };
}

export function renderDensity(on, year, filterFn) {
  densityLayer.clearLayers();
  if (!on) { densityLayer.remove(); return []; }
  densityLayer.addTo(map);
  const d = density(year, 25, filterFn);
  const max = d.length ? d[0].n : 1;
  d.forEach((c, i) => {
    const p = DB.places[c.pid];
    const fams = {};
    for (const id of c.ids) { const f = DB.byId.get(id).fam; fams[f] = (fams[f] || 0) + 1; }
    const dom = Object.entries(fams).sort((a, b) => b[1] - a[1])[0][0];
    const r = 8 + 26 * Math.sqrt(c.n / max);
    const circle = L.circleMarker([p.lat, p.lon], { radius: r, color: familyColor(dom), weight: 1, fillColor: familyColor(dom), fillOpacity: 0.18, opacity: 0.55, interactive: true, bubblingMouseEvents: false });
    circle.bindTooltip(`<b>${esc(nameAt(c.pid, year))}</b><br>${c.n} thinker${c.n > 1 ? 's' : ''} active ${esc(fmtRange(year - 25, year + 25))}`, { className: 'tt', direction: 'top', permanent: i < 8 && c.n > 1, opacity: 0.92 });
    circle.on('click', () => handlers.onPlace?.(c.pid));
    densityLayer.addLayer(circle);
  });
  return d;
}

const LINK_STYLE = {
  teacher: { color: '#7a3e1d', dash: null }, mentor: { color: '#7a3e1d', dash: null },
  encounter: { color: '#b8452f', dash: null }, correspondence: { color: '#2e5fa6', dash: '2 5' },
  collaborator: { color: '#1e7a58', dash: null }, influence: { color: '#6d4c9f', dash: '6 6' }, critic: { color: '#444', dash: '1 6' },
};
export const linkStyle = (type) => LINK_STYLE[type] || { color: '#555', dash: null };

/** Lines between living thinkers who have a documented relationship, at their positions in `year`. */
export function renderLinks(on, year, visibleIds) {
  linksLayer.clearLayers();
  if (!on) { linksLayer.remove(); return; }
  linksLayer.addTo(map);
  for (const r of DB.relations) {
    if (!visibleIds.has(r.a) || !visibleIds.has(r.b)) continue;
    const la = locate(DB.byId.get(r.a), year), lb = locate(DB.byId.get(r.b), year);
    if (!la || !lb) continue;
    const st = linkStyle(r.type);
    const pts = arc([la.place.lat, la.place.lon], [lb.place.lat, lb.place.lon]);
    const line = L.polyline(pts, { color: st.color, weight: 2, opacity: r.cert === 'documented' ? 0.8 : 0.45, dashArray: st.dash });
    const A = DB.byId.get(r.a).short, B = DB.byId.get(r.b).short;
    line.bindTooltip(`<b>${esc(A)} → ${esc(B)}</b> · ${esc(DB.core.relationTypes[r.type].label.toLowerCase())}<br><span class="muted">${esc(r.cert)}</span>`, { className: 'tt', sticky: true });
    line.on('click', () => handlers.onRelation?.(r));
    linksLayer.addLayer(line);
  }
}

function arc(a, b) {
  if (a[0] === b[0] && a[1] === b[1]) return [a, b];
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const dx = b[1] - a[1], dy = b[0] - a[0];
  const k = 0.18;
  const ctrl = [mid[0] + dx * k, mid[1] - dy * k];
  const pts = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    pts.push([(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * ctrl[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * ctrl[1] + t * t * b[1]]);
  }
  return pts;
}

/** Draw a thinker's whole documented trajectory. */
export function renderTrajectory(id, year, fit) {
  trajLayer.clearLayers();
  if (!id) return;
  const t = DB.byId.get(id);
  const stays = DB.staysBy.get(id) || [];
  const seq = [];
  for (const s of stays) {
    const last = seq[seq.length - 1];
    if (last && last.p === s.p) { last.e = Math.max(last.e, s.e); last.items.push(s); last.cert = worst(last.cert, s.cert); }
    else seq.push({ p: s.p, s: s.s, e: s.e, items: [s], cert: s.cert });
  }
  const color = familyColor(t.fam);
  for (let i = 1; i < seq.length; i++) {
    const a = DB.places[seq[i - 1].p], b = DB.places[seq[i].p];
    const unsure = seq[i].cert !== 'c' || seq[i - 1].cert !== 'c';
    L.polyline(arc([a.lat, a.lon], [b.lat, b.lon]), { color, weight: 2.5, opacity: 0.75, dashArray: unsure ? '4 6' : null, interactive: false }).addTo(trajLayer);
  }
  const loc = locate(t, year);
  seq.forEach((g, i) => {
    const p = DB.places[g.p];
    const current = loc && loc.pid === g.p && year >= g.s && year <= g.e;
    const mk = L.marker([p.lat, p.lon], {
      icon: L.divIcon({ className: 'traj-wrap', html: `<div class="traj${current ? ' cur' : ''}" style="--c:${color}">${i + 1}</div>`, iconSize: [22, 22], iconAnchor: [11, 11] }),
      zIndexOffset: 1000,
    });
    mk.bindTooltip(`<b>${i + 1}. ${esc(nameAt(g.p, g.s))}</b> · ${esc(fmtRange(g.s, g.e))}<br>${g.items.map((s) => esc(DB.core.categories[s.cat])).join(', ')}`, { className: 'tt', direction: 'top', offset: [0, -10] });
    mk.on('click', () => handlers.onTrajectoryStop?.(id, g));
    mk.addTo(trajLayer);
  });
  if (fit && seq.length) {
    const b = L.latLngBounds(seq.map((g) => [DB.places[g.p].lat, DB.places[g.p].lon]));
    map.flyToBounds(b.pad(0.3), { maxZoom: 7, duration: 0.8 });
  }
}
const rank = { c: 0, a: 1, u: 2, t: 3 };
const worst = (a, b) => (rank[a] >= rank[b] ? a : b);

export function highlightPlace(pid, fly = true) {
  hiLayer.clearLayers();
  const p = DB.places[pid];
  if (!p) return;
  const m = L.marker([p.lat, p.lon], { icon: L.divIcon({ className: 'hi-wrap', html: '<div class="hi"></div>', iconSize: [60, 60], iconAnchor: [30, 30] }), interactive: false, zIndexOffset: -100 });
  m.addTo(hiLayer);
  setTimeout(() => hiLayer.removeLayer(m), 4200);
  if (fly) map.flyTo([p.lat, p.lon], Math.max(map.getZoom(), p.approx ? 5 : 6), { duration: 0.8 });
}

export function flyToRegion(bounds) { map.flyToBounds(bounds, { duration: 0.8 }); }
export function invalidate() { map?.invalidateSize(); }
export const getMap = () => map;
