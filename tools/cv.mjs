// Turns content/cv.md into static/xin-ni-cv.pdf with the Chrome installed on this Mac: npm run cv
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseFile } from '../build.mjs';
import { renderBody, smart } from '../src/markdown.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
if (!fs.existsSync(CHROME)) { console.error('Google Chrome was not found. Set CHROME to its location and run again.'); process.exit(1); }

const { meta, body } = parseFile(fs.readFileSync(path.join(ROOT, 'content', 'cv.md'), 'utf8'), 'content/cv.md');
const { lead, sections } = renderBody(body, { posts: [], lang: 'en' });
const font = pathToFileURL(path.join(ROOT, 'static', 'fonts', 'newsreader.woff2'));
const page = `<!doctype html><html lang="en-GB"><meta charset="utf-8"><title>${meta.title}</title><style>
@font-face{font-family:Newsreader;src:url("${font}");font-weight:200 800}
@page{size:A4;margin:12mm 16mm 10mm}
*{box-sizing:border-box}body{margin:0;font:400 9.5pt/1.36 Newsreader,serif;word-spacing:.07em;color:#111}
h1,h2,h3,p,ul{margin:0}a{color:inherit;text-decoration:none}
h1{font-size:25pt;font-weight:600;letter-spacing:-.02em;line-height:1.1}
.lead{margin-top:4pt}.sec{margin-top:10pt}
h2{font-size:10.5pt;font-weight:600;border-bottom:.8pt solid #111;padding-bottom:2pt;margin-bottom:5pt}
.entry{break-inside:avoid}.entry+.entry{margin-top:4.5pt}
.entry h3{display:grid;grid-template-columns:33mm max-content 1fr;column-gap:3mm;font-size:9.5pt;font-weight:400}
.when{color:#555;font-variant-numeric:tabular-nums}.what{font-weight:600}.what:empty{display:none}
.detail{margin-left:36mm}
.detail ul{padding-left:11pt}.sec-body>p+p{margin-top:3pt}
</style><h1>Xin Ni</h1><div class="lead">${lead}</div>${smart(sections, 'en')}</html>`;

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cv-'));
const src = path.join(dir, 'cv.html'), out = path.join(ROOT, 'static', 'xin-ni-cv.pdf');
fs.writeFileSync(src, page);
try {
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-first-run', `--user-data-dir=${path.join(dir, 'profile')}`, '--allow-file-access-from-files', '--no-pdf-header-footer', '--virtual-time-budget=3000', `--print-to-pdf=${out}`, pathToFileURL(src).href], { stdio: 'ignore', timeout: 45000 });
  const pages = (fs.readFileSync(out, 'latin1').match(/\/Type\s*\/Page\b/g) ?? []).length;
  if (pages !== 1) { console.error(`The CV runs to ${pages} pages. The site calls it a one-page CV, so shorten content/cv.md.`); process.exitCode = 1; }
  console.log(`Saved ${path.relative(ROOT, out)} (${(fs.statSync(out).size / 1024).toFixed(0)} KB)`);
} finally { fs.rmSync(dir, { recursive: true, force: true }); }
