// Network of intellectual relationships laid out on a time axis (x) and tradition bands (y).
import { DB, familyColor } from './data.js';
import { linkStyle } from './map.js';
import { esc, fmtYearShort } from './util.js';

const d3 = window.d3;
let sim = null;

export function renderNetwork(body, tools, app) {
  const RT = DB.core.relationTypes;
  const types = Object.keys(RT);
  const st = app.state.net || (app.state.net = { types: new Set(types), focus: false, hideTraditional: false });
  tools.innerHTML = `
    <div class="net-tools">
      ${types.map((k) => `<label class="lt"><input type="checkbox" data-type="${k}" ${st.types.has(k) ? 'checked' : ''}><span class="swatch" style="border-color:${linkStyle(k).color};border-style:${linkStyle(k).dash ? 'dashed' : 'solid'}"></span>${esc(RT[k].label.replace(' of', '').replace(' with', ''))}</label>`).join('')}
      <label class="lt"><input type="checkbox" id="net-trad" ${st.hideTraditional ? 'checked' : ''}> hide traditional accounts</label>
      <label class="lt"><input type="checkbox" id="net-focus" ${st.focus ? 'checked' : ''} ${app.state.selected ? '' : 'disabled'}> only around ${app.state.selected ? esc(DB.byId.get(app.state.selected).short) : 'selected thinker'}</label>
    </div>`;
  tools.querySelectorAll('[data-type]').forEach((c) => c.addEventListener('change', () => { c.checked ? st.types.add(c.dataset.type) : st.types.delete(c.dataset.type); renderNetwork(body, tools, app); }));
  tools.querySelector('#net-trad').addEventListener('change', (e) => { st.hideTraditional = e.target.checked; renderNetwork(body, tools, app); });
  tools.querySelector('#net-focus').addEventListener('change', (e) => { st.focus = e.target.checked; renderNetwork(body, tools, app); });

  let rels = DB.relations.filter((r) => st.types.has(r.type) && !(st.hideTraditional && r.cert === 'traditional'));
  const visible = app.visibleFilter;
  rels = rels.filter((r) => visible(DB.byId.get(r.a)) || visible(DB.byId.get(r.b)));
  if (st.focus && app.state.selected) {
    const sel = app.state.selected;
    const n1 = new Set([sel]);
    for (const r of rels) if (r.a === sel || r.b === sel) { n1.add(r.a); n1.add(r.b); }
    rels = rels.filter((r) => n1.has(r.a) && n1.has(r.b) || r.a === sel || r.b === sel);
  }
  const ids = new Set(rels.flatMap((r) => [r.a, r.b]));
  const fams = DB.core.families.map((f) => f.id).filter((f) => [...ids].some((id) => DB.byId.get(id).fam === f));

  tools.insertAdjacentHTML('beforeend', '<div class="net-legend small muted">x: lifetime (mid-point) — scroll sideways through time · rows: tradition family · arrows run from teacher / influence / critic to the other · click a line for its evidence · ctrl + wheel or pinch to zoom; names of less-connected thinkers appear on hover or when zoomed in</div>');
  body.innerHTML = '<svg id="net-svg"></svg>';
  const svg = d3.select('#net-svg');
  // The canvas grows with the network so that hundreds of thinkers stay legible; the overlay body scrolls.
  const W = Math.max(body.clientWidth, Math.round(ids.size * 5.5)), H = Math.max(420, body.clientHeight - 8, fams.length * 62 + 60);
  svg.attr('viewBox', [0, 0, W, H]).attr('width', W).attr('height', H);
  const xs = d3.scaleLinear().domain([-650, 0, 1000, 1500, 1750, 1900]).range([0.04, 0.2, 0.42, 0.62, 0.8, 0.97].map((f) => f * W));
  const band = d3.scalePoint().domain(fams).range([50, H - 30]).padding(0.5);

  const nodes = [...ids].map((id) => { const t = DB.byId.get(id); const mid = (t.b + t.d) / 2; return { id, t, tx: xs(mid), ty: band(t.fam), x: xs(mid), y: band(t.fam) + (Math.random() - 0.5) * 20 }; });
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const links = rels.map((r) => ({ r, source: byId.get(r.a), target: byId.get(r.b) }));
  const deg = new Map();
  for (const l of links) { deg.set(l.r.a, (deg.get(l.r.a) || 0) + 1); deg.set(l.r.b, (deg.get(l.r.b) || 0) + 1); }

  const g = svg.append('g');
  svg.call(d3.zoom().scaleExtent([0.5, 6]).filter((e) => (e.type === 'wheel' ? e.ctrlKey : !e.button))
    .on('zoom', (e) => { g.attr('transform', e.transform); svg.classed('zoomed', e.transform.k >= 1.6); }));
  // axis & bands
  const ax = g.append('g').attr('class', 'net-axis');
  for (const y of [-600, -400, -200, 1, 200, 400, 600, 800, 1000, 1200, 1400, 1500, 1600, 1700, 1800, 1900]) {
    ax.append('line').attr('x1', xs(y)).attr('x2', xs(y)).attr('y1', 22).attr('y2', H).attr('class', 'grid');
    ax.append('text').attr('x', xs(y)).attr('y', 16).attr('text-anchor', 'middle').text(fmtYearShort(y === 1 ? 1 : y));
  }
  for (const f of fams) {
    for (let x = 6; x < W - 200; x += 900) ax.append('text').attr('x', x).attr('y', band(f) - 12).attr('class', 'band-label').attr('fill', familyColor(f)).text(DB.families.get(f).label);
  }
  const defs = svg.append('defs');
  for (const k of types) {
    defs.append('marker').attr('id', `arr-${k}`).attr('viewBox', '0 -4 8 8').attr('refX', 14).attr('refY', 0).attr('markerWidth', 6).attr('markerHeight', 6).attr('orient', 'auto')
      .append('path').attr('d', 'M0,-4L8,0L0,4').attr('fill', linkStyle(k).color);
  }
  const link = g.append('g').selectAll('path').data(links).join('path')
    .attr('class', 'nlink').attr('fill', 'none')
    .attr('stroke', (d) => linkStyle(d.r.type).color).attr('stroke-width', (d) => (RT[d.r.type].personal ? 2 : 1.3))
    .attr('stroke-dasharray', (d) => linkStyle(d.r.type).dash || (d.r.cert === 'traditional' ? '2 3' : null))
    .attr('opacity', (d) => (d.r.cert === 'documented' ? 0.75 : 0.4))
    .attr('marker-end', (d) => (RT[d.r.type].symmetric ? null : `url(#arr-${d.r.type})`))
    .on('click', (e, d) => app.showRelation(d.r));
  link.append('title').text((d) => `${d.r.a} → ${d.r.b}: ${RT[d.r.type].label} (${d.r.cert})`);
  const node = g.append('g').selectAll('g').data(nodes).join('g').attr('class', 'nnode')
    .on('click', (e, d) => app.selectThinker(d.id, { profile: true }))
    .on('mouseenter', (e, d) => {
      const nb = new Set([d.id]); for (const l of links) if (l.source.id === d.id || l.target.id === d.id) { nb.add(l.source.id); nb.add(l.target.id); }
      node.classed('dim', (n) => !nb.has(n.id)); link.classed('dim', (l) => l.source.id !== d.id && l.target.id !== d.id);
    })
    .on('mouseleave', () => { node.classed('dim', false); link.classed('dim', false); });
  node.append('circle').attr('r', (d) => 4 + Math.sqrt(deg.get(d.id) || 1) * 1.6).attr('fill', (d) => familyColor(d.t.fam)).attr('stroke', (d) => (d.id === app.state.selected ? '#000' : '#fff')).attr('stroke-width', (d) => (d.id === app.state.selected ? 2.5 : 1.2));
  node.append('text').attr('dy', -9).attr('text-anchor', 'middle').attr('class', (d) => ((deg.get(d.id) || 0) >= 3 || d.id === app.state.selected ? null : 'minor')).text((d) => d.t.short);
  // Start the scroll at the selected thinker, or else at the year on the timeline.
  const focusX = app.state.selected && byId.get(app.state.selected) ? byId.get(app.state.selected).tx : xs(app.state.year);
  body.scrollLeft = Math.max(0, focusX - body.clientWidth / 2);

  sim?.stop();
  sim = d3.forceSimulation(nodes)
    .force('x', d3.forceX((d) => d.tx).strength(0.9))
    .force('y', d3.forceY((d) => d.ty).strength(0.18))
    .force('link', d3.forceLink(links).strength(0.02).distance(40))
    .force('collide', d3.forceCollide(13))
    .on('tick', () => {
      link.attr('d', (d) => {
        const dx = d.target.x - d.source.x, dy = d.target.y - d.source.y, dr = Math.hypot(dx, dy) * 1.6;
        return `M${d.source.x},${d.source.y}A${dr},${dr} 0 0,1 ${d.target.x},${d.target.y}`;
      });
      node.attr('transform', (d) => `translate(${d.x},${d.y})`);
    });
}

export function stopNetwork() { sim?.stop(); }
