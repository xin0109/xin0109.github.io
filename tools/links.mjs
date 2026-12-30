// Opens every outside link in the finished site in _site/ and reports the ones that are gone: npm run links
// Some sites refuse automatic visits. Those are listed separately, to be opened by hand now and then.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '_site');
const where = new Map();
for (const f of fs.readdirSync(OUT, { recursive: true }).filter(f => f.endsWith('.html'))) {
  const own = fs.readFileSync(path.join(OUT, f), 'utf8');
  for (const [, u] of own.matchAll(/<a\b[^>]*href="(https?:\/\/[^"]+)"/g)) {
    const url = u.replace(/&amp;/g, '&');
    if (!where.has(url)) where.set(url, f);
  }
}

async function visit(url, tries = 2) {
  try {
    const r = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(15000), headers: { 'user-agent': 'Mozilla/5.0 (link check)' } });
    await r.body?.cancel();
    if (r.ok) return 'ok';
    if (r.status === 404 || r.status === 410) return `gone (${r.status})`;
    return `no answer for a script (${r.status})`;
  } catch (e) {
    if (tries > 1) { await new Promise(r => setTimeout(r, 1500)); return visit(url, tries - 1); }
    return e.cause?.code === 'ENOTFOUND' ? 'gone (no such site)' : `no answer (${e.cause?.code ?? e.name})`;
  }
}

const queue = [...where.keys()], results = [];
await Promise.all(Array.from({ length: 6 }, async () => { for (let url; (url = queue.shift());) results.push([url, await visit(url)]); }));
const gone = results.filter(r => r[1].startsWith('gone')), unsure = results.filter(r => r[1].startsWith('no answer'));
console.log(`${results.length} outside links: ${results.length - gone.length - unsure.length} open, ${unsure.length} to check by hand, ${gone.length} gone.`);
const mark = process.env.GITHUB_ACTIONS ? '::warning::' : '';
for (const [url, why] of [...gone, ...unsure]) console.log(`${mark}${why}: ${url} (first used in ${where.get(url)})`);
if (gone.length) process.exit(1);
