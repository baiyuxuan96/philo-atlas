// Small helpers shared across modules.

export const fmtYear = (y) => {
  if (y == null) return '?';
  if (y <= 0) return `${y === 0 ? 1 : -y} BCE`;
  return y < 1000 ? `${y} CE` : `${y}`;
};
export const fmtYearShort = (y) => (y < 0 ? `${-y} BCE` : `${y}`);

export function fmtRange(a, b) {
  if (a === b) return fmtYear(a);
  if (a < 0 && b < 0) return `${-a}–${-b} BCE`;
  if (a < 0 && b > 0) return `${-a} BCE – ${b} CE`;
  return `${a}–${b}`;
}

export function fmtLife(t) {
  const c = (flag) => (flag ? 'c. ' : '');
  return `${c(t.ba)}${fmtYear(t.b)} – ${c(t.da)}${fmtYear(t.d)}`;
}

/** Parse "1200", "350 BCE", "-350", "c. 500 BC", "1200 AD" → integer year, or null. */
export function parseYear(s) {
  if (s == null) return null;
  const m = String(s).trim().toLowerCase().replace(/^c\.?\s*/, '').match(/^(-?\d{1,4})\s*(bce|bc|b\.c\.|ce|ad|a\.d\.)?$/);
  if (!m) return null;
  let y = parseInt(m[1], 10);
  if (m[2] && m[2].startsWith('b')) y = -Math.abs(y);
  return y;
}

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

// Search key: strips diacritics and collapses common romanisation variants (sh/ś, ch/c, kh/k, aspirated consonants,
// doubled vowels), so "Atisha", "Atiśa" and "Atisa" all match. Applied to both the query and the index.
export const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f\u02bc\u02be\u02bf\u2019']/g, '').toLowerCase()
  .replace(/([sckgtdbpjz])h/g, '$1').replace(/([aeiou])\1/g, '$1');

export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export function debounce(fn, ms) { let h; return (...a) => { clearTimeout(h); h = setTimeout(() => fn(...a), ms); }; }
