// Local preview with drafts: npm run preview, then open http://localhost:4321
// The site is rebuilt whenever a page is opened, so save a file and refresh.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, '_site');
const PORT = Number(process.env.PORT) || 4321;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.pdf': 'application/pdf' };

const rebuild = () => {
  const r = spawnSync(process.execPath, ['build.mjs'], { cwd: ROOT, env: { ...process.env, DRAFTS: process.env.DRAFTS ?? '1' }, encoding: 'utf8' });
  return r.status === 0 ? null : r.stderr || 'Build failed';
};
let newest = 0;
const lastEdit = () => {
  let t = fs.statSync(path.join(ROOT, 'build.mjs')).mtimeMs;
  for (const d of ['content', 'src', 'static', 'fonts']) for (const f of fs.readdirSync(path.join(ROOT, d), { recursive: true })) t = Math.max(t, fs.statSync(path.join(ROOT, d, f)).mtimeMs);
  return t;
};

http.createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (url.endsWith('/')) {
    const t = lastEdit();
    if (t !== newest) {
      const err = rebuild();
      if (err) { res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' }); return res.end(err); }
      newest = t;
    }
  }
  let file = path.join(OUT, url);
  if (!file.startsWith(OUT)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
    if (!url.endsWith('/')) { res.writeHead(301, { location: url + '/' }); return res.end(); }
    file = path.join(file, 'index.html');
  }
  const found = fs.existsSync(file);
  if (!found) file = path.join(OUT, '404.html');
  res.writeHead(found ? 200 : 404, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
  fs.createReadStream(file).pipe(res);
}).listen(PORT, '127.0.0.1', () => {
  const err = rebuild();
  newest = lastEdit();
  console.log(err ?? `Preview with drafts: http://localhost:${PORT}`);
});
