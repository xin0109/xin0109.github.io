// Checks the finished site in _site/: links, picture descriptions, private details, picture metadata, page weight.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, '_site');
const problems = [];
const files = fs.readdirSync(OUT, { recursive: true }).filter(f => fs.statSync(path.join(OUT, f)).isFile());
const html = files.filter(f => f.endsWith('.html'));
const text = f => fs.readFileSync(path.join(OUT, f), 'utf8');
const exists = p => { const f = path.join(OUT, decodeURIComponent(p)); return fs.existsSync(f) && (fs.statSync(f).isFile() || fs.existsSync(path.join(f, 'index.html'))); };

let links = 0;
for (const f of html) {
  const s = text(f);
  for (const [, u] of s.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (!u.startsWith('/') && !u.startsWith('#')) continue;
    links++;
    const [p, hash] = u.replace(/\?[^#]*/, '').split('#');
    if (p && !exists(p)) { problems.push(`${f}: broken link ${u}`); continue; }
    if (hash) {
      const target = p ? text(path.join(p, p.endsWith('/') ? 'index.html' : '')) : s;
      if (!target.includes(`id="${hash}"`)) problems.push(`${f}: no section "${hash}" for ${u}`);
    }
  }
  if (/http-equiv="refresh"/.test(s)) continue;
  const described = s.replace(/<a class="(?:next|door)"[\s\S]*?<\/a>/g, ''); // these links have their own words, so their pictures are decoration
  for (const [img] of described.matchAll(/<img\b[^>]*>/g)) if (!/\balt="[^"]+"/.test(img)) problems.push(`${f}: picture without a description`);
  if ((s.match(/<h1\b/g) ?? []).length !== 1) problems.push(`${f}: expected exactly one main heading`);
  if (!/<title>[^<]+<\/title>/.test(s)) problems.push(`${f}: no title`);
  const share = s.match(/property="og:image" content="https?:\/\/[^/]+([^"]+)"/)?.[1];
  if (!share || !exists(share)) problems.push(`${f}: the share picture ${share ?? ''} is missing`);
}

// Telephone numbers never belong on the site. To search for other private words as well, list them
// one per line in a file outside this repository and run: PRIVATE_WORDS=/path/to/file npm run check
const words = process.env.PRIVATE_WORDS;
const banned = words ? fs.readFileSync(words, 'utf8').split('\n').map(s => s.trim()).filter(Boolean) : [];
const PHONE = /(?<![\d.\/_-])(?:\+?86[ -]?)?1[3-9]\d[ -]?\d{4}[ -]?\d{4}(?![\d\/])|\+\d{2}[ -]?\d{3,4}[ -]?\d{3}[ -]?\d{3,4}/;
for (const f of files.filter(f => /\.(html|xml|txt|js|css|svg)$/.test(f) && !f.startsWith('vendor'))) {
  const s = text(f);
  const phone = s.match(PHONE);
  if (phone) problems.push(`${f}: looks like a phone number: ${phone[0]}`);
  for (const w of banned) if (s.toLowerCase().includes(w.toLowerCase())) problems.push(`${f}: contains a private word from the list`);
}
for (const f of files.filter(f => /\.(webp|jpe?g|png)$/.test(f))) {
  const b = fs.readFileSync(path.join(OUT, f)).toString('latin1');
  if (/Exif\0\0|EXIF....|http:\/\/ns\.adobe\.com\/xap/s.test(b.slice(0, 4096)) || b.includes('GPSLatitude')) problems.push(`${f}: still carries camera metadata`);
}

const size = p => fs.statSync(path.join(OUT, p)).size;
for (const f of ['index.html', 'zh/index.html']) {
  const s = text(f);
  const parts = new Set([...s.matchAll(/(?:src|href)="(\/[^"?]+\.(?:webp|js|css|woff2))/g)].map(m => m[1]).filter(u => !(u.endsWith('-l.webp') && !s.includes(`src="${u}"`))));
  const total = size(f) + [...parts].reduce((a, u) => a + size(u), 0);
  console.log(`${f}: ${(total / 1024).toFixed(0)} KB with pictures, font and styles`);
  if (total > 1024 * 1024) problems.push(`${f}: heavier than 1 MB`);
}
console.log(`${html.length} pages, ${links} internal links checked${banned.length ? `, ${banned.length} private words searched` : ''}.`);
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('No problems found.');
