// Turns content/cv.md and content/cv.zh.md into one-page PDFs in static/ with the Chrome installed on this Mac: npm run cv
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseFile } from '../build.mjs';
import { renderBody, smart } from '../src/markdown.mjs';

const run = promisify(execFile);
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
if (!fs.existsSync(CHROME)) { console.error('Google Chrome was not found. Set CHROME to its location and run again.'); process.exit(1); }

const fonts = {
  latin: pathToFileURL(path.join(ROOT, 'static', 'fonts', 'newsreader.woff2')),
  chinese: pathToFileURL(path.join(ROOT, 'fonts', 'NotoSerifSC.woff2')),
};
// On the Chinese CV the curly double quotation marks and dashes come from the Chinese typeface, as on the site.
const TYPE = {
  en: `@font-face{font-family:Newsreader;src:url("${fonts.latin}");font-weight:200 800}body{font:400 9.4pt/1.33 Newsreader,serif;word-spacing:.07em}`,
  zh: `@font-face{font-family:Newsreader;src:url("${fonts.latin}");font-weight:200 800;unicode-range:U+20-B6,U+B8-24F,U+2013,U+2018-2019,U+2212}@font-face{font-family:Song;src:url("${fonts.chinese}");font-weight:400 700}body{font:400 9.5pt/1.5 Newsreader,Song,serif}`,
};

async function make({ from, to, lang, name }) {
  const { meta, body } = parseFile(fs.readFileSync(path.join(ROOT, 'content', from), 'utf8'), `content/${from}`);
  const { lead, sections } = renderBody(body, { posts: [], lang });
  const page = `<!doctype html><html lang="${lang === 'zh' ? 'zh-CN' : 'en-GB'}"><meta charset="utf-8"><title>${meta.title}</title><style>
${TYPE[lang]}
@page{size:A4;margin:12mm 16mm 10mm}
*{box-sizing:border-box}body{margin:0;color:#111}
h1,h2,h3,p,ul{margin:0}a{color:inherit;text-decoration:none}
h1{font-size:25pt;font-weight:600;letter-spacing:-.02em;line-height:1.1}
.lead{margin-top:4pt}.sec{margin-top:10pt}
h2{font-size:10.5pt;font-weight:600;border-bottom:.8pt solid #111;padding-bottom:2pt;margin-bottom:5pt}
.entry{break-inside:avoid}.entry+.entry{margin-top:4.5pt}
.entry h3{display:grid;grid-template-columns:33mm max-content 1fr;column-gap:3mm;font-size:inherit;font-weight:400}
.when{color:#555;font-variant-numeric:tabular-nums}.what{font-weight:600}.what:empty{display:none}.what:empty+.where{grid-column:2/4}
.detail{margin-left:36mm}
.detail ul{padding-left:11pt}.sec-body>p+p{margin-top:3pt}
</style><h1>${name}</h1><div class="lead">${lead}</div>${smart(sections, lang)}</html>`;

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cv-'));
  const src = path.join(dir, 'cv.html'), out = path.join(ROOT, 'static', to);
  fs.writeFileSync(src, page);
  try {
    await run(CHROME, ['--headless=new', '--disable-gpu', '--no-first-run', `--user-data-dir=${path.join(dir, 'profile')}`, '--allow-file-access-from-files', '--no-pdf-header-footer', '--virtual-time-budget=3000', `--print-to-pdf=${out}`, pathToFileURL(src).href], { timeout: 45000 });
    const pages = (fs.readFileSync(out, 'latin1').match(/\/Type\s*\/Page\b/g) ?? []).length;
    if (pages !== 1) { console.error(`${to} runs to ${pages} pages. The site calls it a one-page CV, so shorten content/${from}.`); process.exitCode = 1; }
    console.log(`Saved ${path.relative(ROOT, out)} (${(fs.statSync(out).size / 1024).toFixed(0)} KB)`);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

await Promise.all([
  make({ from: 'cv.md', to: 'xin-ni-cv.pdf', lang: 'en', name: 'Xin Ni' }),
  make({ from: 'cv.zh.md', to: 'xin-ni-cv-zh.pdf', lang: 'zh', name: '倪鑫' }),
]);
