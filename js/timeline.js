// Canvas timeline: histogram of living thinkers, zoomable window, scrubbing, overview strip.
import { DB, aliveHistogram } from './data.js';
import { clamp, fmtYearShort, fmtYear } from './util.js';

const MAIN_H = 60, GAP = 6, OV_H = 18;
let cv, ctx, W = 0, dpr = 1;
let view = [-700, 1900];
let year = 1770;
let hist = [];
let lifeBand = null; // [b, d, color]
let marks = []; // [{year, label}]
let onYear = () => {};
let drag = null;

export function initTimeline(canvas, cb) {
  cv = canvas; ctx = cv.getContext('2d'); onYear = cb;
  view = [DB.minYear, DB.maxYear];
  const ro = new ResizeObserver(resize); ro.observe(cv.parentElement);
  resize();
  cv.addEventListener('pointerdown', down);
  cv.addEventListener('pointermove', move);
  window.addEventListener('pointerup', () => { drag = null; cv.classList.remove('dragging'); });
  cv.addEventListener('wheel', wheel, { passive: false });
  cv.addEventListener('dblclick', () => setView(DB.minYear, DB.maxYear));
}

function resize() {
  dpr = window.devicePixelRatio || 1;
  W = cv.parentElement.clientWidth - 24;
  cv.style.width = `${W}px`; cv.style.height = `${MAIN_H + GAP + OV_H + 4}px`;
  cv.width = W * dpr; cv.height = (MAIN_H + GAP + OV_H + 4) * dpr;
  draw();
}

export function setHistogram(filterFn) { hist = aliveHistogram(5, filterFn); draw(); }
export function setLifeBand(band) { lifeBand = band; draw(); }
export function setMarks(m) { marks = m; draw(); }
export function setYearDisplay(y) {
  year = y;
  if (y < view[0] || y > view[1]) {
    const span = view[1] - view[0];
    let a = y - span * 0.5; a = clamp(a, DB.minYear, DB.maxYear - span);
    view = [a, a + span];
  }
  draw();
}
export function setView(a, b) {
  const min = DB.minYear, max = DB.maxYear;
  let span = clamp(b - a, 20, max - min);
  a = clamp(a, min, max - span);
  view = [a, a + span];
  draw();
}
export const getView = () => view.slice();

const x2y = (x) => view[0] + (x / W) * (view[1] - view[0]);
const y2x = (y) => ((y - view[0]) / (view[1] - view[0])) * W;
const ovx2y = (x) => DB.minYear + (x / W) * (DB.maxYear - DB.minYear);
const ovy2x = (y) => ((y - DB.minYear) / (DB.maxYear - DB.minYear)) * W;

function down(e) {
  const r = cv.getBoundingClientRect();
  const x = e.clientX - r.left, yy = e.clientY - r.top;
  cv.setPointerCapture(e.pointerId);
  cv.classList.add('dragging');
  if (yy > MAIN_H + 2) {
    const a = ovy2x(view[0]), b = ovy2x(view[1]);
    if (x >= a && x <= b) drag = { mode: 'pan', x0: x, v0: view.slice() };
    else { const span = view[1] - view[0]; setView(ovx2y(x) - span / 2, ovx2y(x) + span / 2); drag = { mode: 'pan', x0: x, v0: view.slice() }; }
  } else {
    drag = { mode: 'scrub' };
    onYear(Math.round(x2y(x)));
  }
}
function move(e) {
  if (!drag) return;
  const r = cv.getBoundingClientRect();
  const x = e.clientX - r.left;
  if (drag.mode === 'scrub') onYear(Math.round(clamp(x2y(x), DB.minYear, DB.maxYear)));
  else {
    const dy = ((x - drag.x0) / W) * (DB.maxYear - DB.minYear);
    setView(drag.v0[0] + dy, drag.v0[1] + dy);
  }
}
function wheel(e) {
  e.preventDefault();
  const r = cv.getBoundingClientRect();
  const x = e.clientX - r.left;
  const at = x2y(x);
  const f = e.deltaY > 0 ? 1.18 : 1 / 1.18;
  const a = at - (at - view[0]) * f, b = at + (view[1] - at) * f;
  setView(a, b);
}

function niceStep(span) {
  const target = span / Math.max(4, W / 90);
  for (const s of [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000]) if (s >= target) return s;
  return 1000;
}

function draw() {
  if (!ctx || !W) return;
  const css = getComputedStyle(document.documentElement);
  const ink = css.getPropertyValue('--ink').trim() || '#2b2620';
  const accent = css.getPropertyValue('--accent').trim() || '#9a3b22';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, MAIN_H + GAP + OV_H + 4);

  // main track background & periods
  ctx.fillStyle = 'rgba(80,60,30,0.05)';
  ctx.fillRect(0, 0, W, MAIN_H);
  for (const p of DB.core.periods) {
    const a = y2x(p.start), b = y2x(p.end);
    if (b < 0 || a > W) continue;
    ctx.fillStyle = 'rgba(120,90,40,0.04)';
    ctx.fillRect(a, 0, b - a, 8);
  }
  // histogram
  const max = Math.max(1, ...hist.map((h) => h[1]));
  ctx.fillStyle = 'rgba(70,55,35,0.28)';
  for (const [y, n] of hist) {
    const xa = y2x(y), xb = y2x(y + 5);
    if (xb < 0 || xa > W || !n) continue;
    const h = (n / max) * (MAIN_H - 22);
    ctx.fillRect(xa, MAIN_H - 14 - h, Math.max(1, xb - xa - 0.3), h);
  }
  // selected life band
  if (lifeBand) {
    const [b, d, color] = lifeBand;
    ctx.fillStyle = color + '33';
    ctx.fillRect(y2x(b), 0, y2x(d) - y2x(b), MAIN_H - 14);
    ctx.fillStyle = color;
    ctx.fillRect(y2x(b), MAIN_H - 16, y2x(d) - y2x(b), 2);
  }
  // marks (episodes of selected thinker)
  ctx.fillStyle = ink;
  for (const m of marks) { const x = y2x(m); if (x >= 0 && x <= W) ctx.fillRect(x - 0.5, MAIN_H - 19, 1, 5); }
  // ticks
  const span = view[1] - view[0];
  const step = niceStep(span);
  ctx.font = '11px Inter, system-ui, sans-serif';
  ctx.fillStyle = ink; ctx.strokeStyle = 'rgba(43,38,32,0.35)'; ctx.lineWidth = 1;
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  for (let y = Math.ceil(view[0] / step) * step; y <= view[1]; y += step) {
    const x = Math.round(y2x(y)) + 0.5;
    ctx.beginPath(); ctx.moveTo(x, MAIN_H - 14); ctx.lineTo(x, MAIN_H - 9); ctx.stroke();
    if (y === 0) continue;
    ctx.fillText(fmtYearShort(y), clamp(x, 18, W - 22), MAIN_H - 1);
  }
  ctx.beginPath(); ctx.moveTo(0, MAIN_H - 13.5); ctx.lineTo(W, MAIN_H - 13.5); ctx.stroke();
  // needle
  const nx = y2x(year);
  if (nx >= 0 && nx <= W) {
    ctx.fillStyle = accent;
    ctx.fillRect(nx - 1, 0, 2, MAIN_H - 12);
    ctx.beginPath(); ctx.moveTo(nx - 6, 0); ctx.lineTo(nx + 6, 0); ctx.lineTo(nx, 7); ctx.fill();
    ctx.font = '600 12px Inter, system-ui, sans-serif';
    const label = fmtYear(year);
    const tw = ctx.measureText(label).width;
    const lx = clamp(nx + 6, 2, W - tw - 8);
    ctx.fillStyle = 'rgba(250,246,238,0.9)'; ctx.fillRect(lx - 2, 9, tw + 6, 16);
    ctx.fillStyle = accent; ctx.textAlign = 'left'; ctx.fillText(label, lx + 1, 21);
  }
  // overview strip
  const oy = MAIN_H + GAP;
  ctx.fillStyle = 'rgba(80,60,30,0.07)'; ctx.fillRect(0, oy, W, OV_H);
  ctx.fillStyle = 'rgba(70,55,35,0.35)';
  for (const [y, n] of hist) { if (!n) continue; const h = (n / max) * (OV_H - 2); ctx.fillRect(ovy2x(y), oy + OV_H - h, Math.max(1, ovy2x(y + 5) - ovy2x(y)), h); }
  const a = ovy2x(view[0]), b = ovy2x(view[1]);
  ctx.strokeStyle = accent; ctx.lineWidth = 1.5; ctx.strokeRect(a + 0.5, oy + 0.5, Math.max(4, b - a - 1), OV_H - 1);
  ctx.fillStyle = 'rgba(154,59,34,0.08)'; ctx.fillRect(a, oy, b - a, OV_H);
  ctx.fillStyle = accent; ctx.fillRect(ovy2x(year) - 0.5, oy, 1.5, OV_H);
}
