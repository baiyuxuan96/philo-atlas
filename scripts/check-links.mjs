// Checks that every source URL in the built profiles resolves (HTTP < 400).
// Usage: npm run build && node scripts/check-links.mjs
import { readdir, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = join(resolve(fileURLToPath(new URL('..', import.meta.url))), 'data', 'build', 'profiles');
const urls = new Map();
for (const f of await readdir(DIR)) {
  const p = JSON.parse(await readFile(join(DIR, f), 'utf8'));
  for (const s of p.src) if (s.url) urls.set(s.url, [...(urls.get(s.url) || []), p.id]);
}
const list = [...urls.keys()];
const bad = [];
let i = 0;
async function worker() {
  while (i < list.length) {
    const u = list[i++];
    try {
      const r = await fetch(u, { method: 'GET', redirect: 'follow', headers: { 'User-Agent': 'philo-atlas-linkcheck/0.1' } });
      if (r.status >= 400) bad.push([r.status, u]);
    } catch (e) { bad.push(['ERR', u]); }
  }
}
await Promise.all(Array.from({ length: 6 }, worker));
for (const [s, u] of bad) console.log(`${s}\t${u}\t(${urls.get(u).join(', ')})`);
console.log(`${list.length - bad.length}/${list.length} source links OK`);
process.exit(bad.length ? 1 : 0);
