// Turns content/ into a finished site in _site/.
//   node build.mjs            published pages only
//   DRAFTS=1 node build.mjs   also builds the articles in content/drafts/
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';
import { renderBody, smart } from './src/markdown.mjs';
import { layout, homePage, plainPage, writingPage, photosPage, postPage, notFoundPage, redirectPage, atomFeed, esc } from './src/templates.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
export const LANGS = ['en', 'zh'];
const PAGES = ['research', 'teaching', 'experience', 'projects', 'writing', 'photos', 'about'];

const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), 'utf8');

/** Splits "--- key: value ---" front matter from the text below it. */
export function parseFile(text, name) {
  const m = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error(`${name}: the file must start with a block between two --- lines`);
  const meta = {};
  for (const line of m[1].split('\n')) {
    if (!line.trim()) continue;
    const i = line.indexOf(':');
    if (i < 1) throw new Error(`${name}: cannot read this line: "${line}" (expected "key: value")`);
    meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  if (!meta.title) throw new Error(`${name}: "title:" is missing`);
  return { meta, body: m[2] };
}

/** Width and height from a WebP file, so the page does not jump while loading. */
function webpSize(file) {
  const b = fs.readFileSync(file);
  const kind = b.toString('latin1', 12, 16);
  if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (kind === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
  if (kind === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  throw new Error(`${file}: not a WebP image`);
}

function loadPhotos() {
  const data = JSON.parse(read('content', 'photos.json'));
  const byId = new Map();
  let no = 0;
  for (const roll of data.rolls) for (const f of roll.frames) {
    if (byId.has(f.id)) throw new Error(`photos.json: "${f.id}" is listed twice`);
    const large = path.join(ROOT, 'static', 'photos', `${f.id}-l.webp`);
    for (const p of [large, ...['s', 'm'].map(size => path.join(ROOT, 'static', 'photos', `${f.id}-${size}.webp`))]) if (!fs.existsSync(p)) throw new Error(`photos.json: missing picture ${path.relative(ROOT, p)}`);
    const [w, h] = webpSize(large);
    Object.assign(f, { no: ++no, w, h, roll });
    byId.set(f.id, f);
  }
  const home = data.home.map(row => row.map(id => byId.get(id) ?? (() => { throw new Error(`photos.json: home lists unknown photo "${id}"`); })()));
  return { rolls: data.rolls, home };
}

/** The photograph each page opens with. */
function loadScenes() {
  const scenes = JSON.parse(read('content', 'scenes.json'));
  for (const [page, s] of Object.entries(scenes)) {
    for (const size of ['wide', 'mid', 'tall', ...(['research', 'teaching'].includes(page) ? ['door'] : [])]) if (!fs.existsSync(path.join(ROOT, 'static', 'scenes', `${s.photo}-${size}.webp`))) throw new Error(`scenes.json: ${page} needs static/scenes/${s.photo}-${size}.webp`);
    [s.w, s.h] = webpSize(path.join(ROOT, 'static', 'scenes', `${s.photo}-wide.webp`));
  }
  return scenes;
}

function loadPosts(withDrafts) {
  const posts = new Map();
  const list = folder => {
    const dir = path.join(ROOT, 'content', folder);
    return fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.md')).sort().map(file => [folder, file]) : [];
  };
  for (const [folder, file] of [...list('writing'), ...(withDrafts ? list('drafts') : [])]) {
    const m = file.match(/^([a-z0-9-]+)\.(en|zh)\.md$/);
    if (!m) throw new Error(`content/${folder}/${file}: name it like my-article.en.md or my-article.zh.md`);
    const { meta, body } = parseFile(read('content', folder, file), file);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.date ?? '')) throw new Error(`${file}: "date:" must look like 2026-12-29`);
    const draft = folder === 'drafts';
    if (!posts.has(m[1])) posts.set(m[1], {});
    posts.get(m[1])[m[2]] = { slug: m[1], lang: m[2], ...meta, draft, body };
  }
  return posts;
}

/** Characters set in the Chinese typeface; everything else comes from Newsreader. */
const CHINESE = /[\u00b7\u2014\u2018-\u201d\u2026\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]/g;

/**
 * Cuts the Chinese typeface down to the characters the pages use, so visitors load a few hundred KB instead of the whole file.
 * The result is kept in node_modules/.cache and made again only when a new character appears.
 */
async function chineseFont(text, name, out) {
  const source = path.join(ROOT, 'fonts', 'NotoSerifSC.woff2');
  const chars = [...new Set(text.match(CHINESE))].sort().join('');
  const key = crypto.createHash('sha1').update(chars + fs.statSync(source).size).digest('hex').slice(0, 8);
  const cache = path.join(ROOT, 'node_modules', '.cache', 'fonts', `${key}.woff2`);
  if (!fs.existsSync(cache)) {
    fs.mkdirSync(path.dirname(cache), { recursive: true });
    fs.writeFileSync(cache, await subsetFont(fs.readFileSync(source), chars, { targetFormat: 'woff2' }));
  }
  fs.copyFileSync(cache, path.join(out, 'fonts', `${name}.woff2`));
  return `/fonts/${name}.woff2?v=${key}`;
}

export async function build({ drafts = process.env.DRAFTS === '1', out = path.join(ROOT, '_site') } = {}) {
  const site = JSON.parse(read('content', 'site.json'));
  const photos = loadPhotos();
  const scenes = loadScenes();
  const posts = loadPosts(drafts);
  const sitemap = [];

  fs.rmSync(out, { recursive: true, force: true });
  fs.cpSync(path.join(ROOT, 'static'), out, { recursive: true, filter: p => !path.basename(p).startsWith('.DS_') });
  const hash = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 8);
  fs.copyFileSync(path.join(ROOT, 'src', 'site.js'), path.join(out, 'site.js'));
  // The addresses of the style sheet and Chinese typeface are filled in at the end, once every page is written.
  const assets = { css: '%CSS%', js: `/site.js?v=${hash(read('src/site.js'))}` };

  const pages = [];
  const write = (url, html) => {
    if (url.endsWith('/') || url.endsWith('.html')) { pages.push([url, html]); return; }
    save(url, html);
  };
  const save = (url, html) => {
    const file = path.join(out, url.endsWith('/') ? url + 'index.html' : url);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, html);
  };
  const base = lang => (lang === 'en' ? '/' : `/${lang}/`);
  const postList = lang => [...posts.values()].map(p => p[lang]).filter(Boolean)
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(p => ({ ...p, url: `${base(lang)}writing/${p.slug}/` }));

  const ctxFor = lang => ({
    lang, site, photos, scenes, assets, base: base(lang), posts: postList(lang),
    // A link to an article that is still a draft becomes plain text, so nothing public points at a missing page.
    finish: html => smart(html, lang).replace(/<a href="((?:\/zh)?\/writing\/([a-z0-9-]+)\/)">([\s\S]*?)<\/a>/g,
      (all, _u, slug, text) => (posts.get(slug)?.[lang] ? all : text)),
  });

  for (const lang of LANGS) {
    const ctx = ctxFor(lang);
    const page = (name, url, render) => {
      const { meta, body } = parseFile(read('content', 'pages', lang, `${name}.md`), `pages/${lang}/${name}.md`);
      const html = ctx.finish(render(ctx, { ...meta, name }, renderBody(body, ctx)));
      const alternates = Object.fromEntries(LANGS.map(l => [l, base(l) + url]));
      write(base(lang) + url, layout(ctx, { ...meta, name, url: base(lang) + url, alternates, html }));
      sitemap.push(base(lang) + url);
    };
    page('home', '', homePage);
    for (const name of PAGES) page(name, `${name}/`, { photos: photosPage, writing: writingPage }[name] ?? plainPage);

    for (const p of ctx.posts) {
      const versions = posts.get(p.slug);
      const alternates = Object.fromEntries(LANGS.filter(l => versions[l]).map(l => [l, `${base(l)}writing/${p.slug}/`]));
      const html = ctx.finish(postPage(ctx, p, renderBody(p.body, ctx, { article: true })));
      write(p.url, layout(ctx, { title: p.title, description: p.description, name: 'writing', url: p.url, alternates, html, article: p }));
      if (!p.draft) sitemap.push(p.url);
    }
  }

  // Addresses from the 2021 site keep working.
  const redirects = JSON.parse(read('content', 'redirects.json'));
  for (const [from, to] of Object.entries(redirects)) write(from, redirectPage(site, to));

  write('/404.html', layout(ctxFor('en'), { title: 'Page not found', description: '', name: '404', url: '/404.html', alternates: {}, noindex: true, html: notFoundPage(ctxFor('en')) }));
  write('/atom.xml', atomFeed(site, postList('en').concat(postList('zh')).filter(p => !p.draft), p => renderBody(p.body, ctxFor(p.lang), { article: true })));
  write('/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap.map(u => `<url><loc>${esc(site.url + u)}</loc></url>`).join('\n')}\n</urlset>\n`);
  write('/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
  write('/.nojekyll', '');

  const isZh = url => url.startsWith('/zh/');
  const textOf = zh => pages.filter(([u]) => isZh(u) === zh).map(p => p[1]).join('') + (zh ? read('src/site.js') : '');
  const fontZh = await chineseFont(textOf(true), 'song', out);
  const fontEn = await chineseFont(textOf(false), 'song-few', out);
  const css = read('src/style.css').replace('/fonts/song.woff2', fontZh).replace('/fonts/song-few.woff2', fontEn);
  fs.writeFileSync(path.join(out, 'style.css'), css);
  for (const [url, html] of pages) save(url, html.replace('%CSS%', `/style.css?v=${hash(css)}`).replace('%FONT%', isZh(url) ? fontZh : fontEn));
  return { pages: sitemap.length, drafts: [...posts.values()].flatMap(p => Object.values(p)).filter(p => p.draft).length };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const t = Date.now();
    const r = await build();
    console.log(`Built ${r.pages} pages in ${Date.now() - t} ms${r.drafts ? `, plus ${r.drafts} draft files` : ''}. Output: _site/`);
  } catch (e) {
    console.error(`Build stopped. ${e.message}`);
    process.exit(1);
  }
}
