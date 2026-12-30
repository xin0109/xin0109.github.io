import { esc } from './markdown.mjs';
export { esc };

const T = {
  en: { skip: 'Skip to content', nav: 'Pages', menu: 'Menu', switch: '中文', switchLabel: '中文版', next: 'Next page', all: 'All thirty photographs', feed: 'RSS', draft: 'Draft. This page is only visible in the preview.', back: 'All writing', reach: (mail, cv) => `To get in touch, write to ${mail}. My CV is <a href="${cv}">one page (PDF)</a>.` },
  zh: { skip: '跳到正文', nav: '页面', menu: '菜单', switch: 'English', switchLabel: 'English version', next: '下一页', all: '全部三十张照片', feed: 'RSS', draft: '草稿，只在预览里能看到。', back: '全部文章', reach: (mail, cv) => `想联系我，请写邮件到 ${mail}。也可以看我的<a href="${cv}">一页简历（PDF）</a>。` },
};
const NAV = {
  en: { research: 'Research', teaching: 'Teaching', experience: 'Experience', projects: 'Projects', writing: 'Writing', photos: 'Photos', about: 'About' },
  zh: { research: '研究', teaching: '教学', experience: '经历', projects: '项目', writing: '文章', photos: '照片', about: '关于' },
};

export function layout(ctx, p) {
  const { site, lang, assets } = ctx;
  const t = T[lang], other = lang === 'en' ? 'zh' : 'en';
  const title = p.name === 'home' ? p.title : `${p.title} | ${site.name[lang]}`;
  const otherUrl = p.alternates[other] ?? (other === 'en' ? '/' : '/zh/');
  const nav = Object.entries(NAV[lang]).map(([k, v]) => `<a href="${ctx.base}${k}/"${p.name === k ? ` aria-current="${p.article ? 'true' : 'page'}"` : ''}>${v}</a>`).join('');
  const scene = ctx.scenes[p.name] ?? ctx.scenes.writing;
  const order = Object.keys(NAV[lang]);
  // The home page already leads to research and teaching, so it ends on experience.
  const next = p.name === 'home' ? 'experience' : order[(order.indexOf(p.name) + 1) % order.length];
  const person = p.name === 'home' ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name: site.name.en, alternateName: site.name.zh, url: site.url + '/', email: 'mailto:' + site.email, sameAs: [site.linkedin, site.github] }).replace(/</g, '\\u003c')}</script>` : '';
  return `<!doctype html>
<html lang="${lang === 'zh' ? 'zh-CN' : 'en-GB'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${p.description ? `<meta name="description" content="${esc(p.description)}">\n` : ''}${p.noindex || p.article?.draft ? '<meta name="robots" content="noindex">\n' : ''}<link rel="canonical" href="${site.url}${p.url}">
${Object.entries(p.alternates).map(([l, u]) => `<link rel="alternate" hreflang="${l === 'zh' ? 'zh-CN' : 'en'}" href="${site.url}${u}">`).join('\n')}
<link rel="alternate" type="application/atom+xml" title="${esc(site.name.en)}" href="/atom.xml">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="preload" href="/fonts/newsreader.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="%FONT%" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${assets.css}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(p.description)}">
<meta property="og:type" content="${p.article ? 'article' : 'website'}">
<meta property="og:url" content="${site.url}${p.url}">
<meta property="og:image" content="${site.url}/img/share-${lang}.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${GROUND[scene.photo]}">
${person}<script src="${assets.js}" type="module"></script>
</head>
<body class="${p.article ? 'article' : p.name}" data-world="${scene.paper ?? scene.photo}">
<a class="skip" href="#main">${t.skip}</a>
<header class="top">
<a class="id" href="${ctx.base}"><span lang="en">Xin Ni</span> <span lang="zh-CN">倪鑫</span></a>
<nav class="links" aria-label="${t.nav}">${nav}</nav>
<a class="lang" href="${otherUrl}" lang="${other === 'zh' ? 'zh-CN' : 'en'}" hreflang="${other === 'zh' ? 'zh-CN' : 'en'}" aria-label="${t.switchLabel}">${t.switch}</a>
<details class="menu"><summary>${t.menu}</summary><nav aria-label="${t.nav}">${order.map(k => `<a data-world="${ctx.scenes[k].photo}" href="${ctx.base}${k}/"${p.name === k ? ' aria-current="page"' : ''}>${NAV[lang][k]}</a>`).join('')}</nav></details>
</header>
<main id="main">
${p.html}
</main>
<div class="end" data-world="${ctx.scenes[next].photo === 'hill' ? 'grass' : ctx.scenes[next].photo}">
<a class="next" href="${ctx.base}${next}/">${picture(ctx.scenes[next], { alt: '' })}<span class="wrap"><small>${t.next}</small> <b>${NAV[lang][next]}</b></span></a>
<footer class="foot wrap">
<p><a href="mailto:${site.email}">${site.email}</a></p>
<p class="rights">${esc(site.rights[lang])}</p>
<p><a href="${site.linkedin}" rel="me noopener">LinkedIn</a> <a href="${site.github}" rel="me noopener">GitHub</a> <a href="/atom.xml">${t.feed}</a></p>
</footer>
</div>
</body>
</html>
`;
}

/** The flat colour each page photograph runs into. Keep in step with --ground in style.css. */
const GROUND = { cliffs: '#1d5f6b', sea: '#3b628a', city: '#20272b', ginkgo: '#9c4029', sand: '#dcb066', platform: '#143a2d', hill: '#bfd9e2', dock: '#061524', mirror: '#cfcd8a' };

function picture(scene, { alt, eager, door }) {
  const f = `/scenes/${scene.photo}`;
  // The entrance cards on the home page show a strip of the photograph, cut to size.
  const wide = door ? `src="${f}-door.webp"` : `src="${f}-wide.webp" srcset="${f}-mid.webp 1200w, ${f}-wide.webp 2000w" sizes="100vw"`;
  return `<picture><source media="(max-width: 640px)" srcset="${f}-tall.webp" width="960" height="1200"><img ${wide} alt="${esc(alt)}" width="${scene.w}" height="${scene.h}"${eager ? ' fetchpriority="high" decoding="sync"' : ' loading="lazy" decoding="async"'}></picture>`;
}
const scenery = (ctx, name, inside) => {
  const s = ctx.scenes[name];
  return `<div class="scene"${s.paper ? ` data-world="${s.photo}"` : ''}>${picture(s, { alt: s[ctx.lang], eager: true })}<div class="wrap">${inside}</div><p class="credit">${esc(s[ctx.lang])}</p></div>`;
};

const label = (f, lang) => (lang === 'zh' ? `${f.no}　${f.zh}` : `${f.no}. ${f.en}`);
const sizes = n => `(max-width: 640px) ${n > 2 ? 40 : 75}vw, ${Math.round(100 / n)}vw`;

/** One photograph. Its share of the row follows its shape, so nothing is cropped. */
const photo = (f, lang, n, caption) => `<li style="--r:${(f.w / f.h).toFixed(3)}"><a href="/photos/${f.id}-l.webp" data-pswp-width="${f.w}" data-pswp-height="${f.h}" data-caption="${esc(label(f, lang))}"><img src="/photos/${f.id}-s.webp" srcset="/photos/${f.id}-s.webp ${Math.round(Math.min(1, f.w / f.h) * 480)}w, /photos/${f.id}-m.webp ${Math.round(Math.min(1, f.w / f.h) * 960)}w, /photos/${f.id}-l.webp ${f.w}w" sizes="${sizes(n)}" alt="${esc(f[lang])}" width="${f.w}" height="${f.h}" loading="lazy" decoding="async"></a>${caption ? `<p>${esc(label(f, lang))}</p>` : ''}</li>`;
const wall = (rows, lang, caption) => `<div class="wall">${rows.map(r => `<ul class="row n${r.length}">${r.map(f => photo(f, lang, r.length, caption)).join('')}</ul>`).join('')}</div>`;

/** Keeps each sentence (or Chinese clause) together, so the statement breaks where a reader would pause. */
const phrases = s => s.split(/(?<=[。，、])|(?<=\.)\s+/).filter(Boolean).map(x => `<span>${esc(x)}</span>`).join(/[。，]/.test(s) ? '' : ' ');

/** How to get in touch. The home, teaching and about pages say it in their own words. */
const reach = ctx => `<div class="wrap"><p class="reach">${T[ctx.lang].reach(`<a href="mailto:${ctx.site.email}">${ctx.site.email}</a>`, ctx.lang === 'zh' ? '/xin-ni-cv-zh.pdf' : '/xin-ni-cv.pdf')}</p></div>`;

/** A way in for each kind of visitor: "door-research: title | one sentence" at the top of home.md. */
function door(ctx, meta, name) {
  const [title, line] = (meta[`door-${name}`] ?? '').split('|').map(s => s.trim());
  if (!title || !line) throw new Error(`home.md (${ctx.lang}): expected "door-${name}: title | one sentence"`);
  return `<a class="door" data-world="${ctx.scenes[name].photo}" href="${ctx.base}${name}/">${picture(ctx.scenes[name], { alt: '', door: true })}<span class="door-text"><b>${esc(title)}</b> <span>${esc(line)}</span></span></a>`;
}

export function homePage(ctx, meta, body) {
  const { photos, lang } = ctx;
  const [now = '', work = '', ...rest] = body.list;
  return `${scenery(ctx, 'home', `<h1>${phrases(meta.statement)}</h1>`)}
<div class="wrap intro">${body.lead}</div>
<div class="doors">${door(ctx, meta, 'research')}${door(ctx, meta, 'teaching')}</div>
<div class="wrap pair">${now}${work}</div>
${wall(photos.home, lang)}
<p class="wrap more"><a href="${ctx.base}photos/">${T[lang].all}</a></p>
${rest.length ? `<div class="chalk" data-world="chalk"><div class="wrap">${rest.join('')}</div></div>` : ''}`;
}

export const plainPage = (ctx, meta, body) => `${scenery(ctx, meta.name, `<h1>${esc(meta.title)}</h1>`)}
<div class="wrap intro">${body.lead}</div>
<div class="wrap">${body.sections}</div>${['teaching', 'about'].includes(meta.name) ? '' : reach(ctx)}`;

/** Writing sits in the sky of its photograph; what does not fit there continues on the grass. */
export function writingPage(ctx, meta, body) {
  const [first = '', ...rest] = body.list;
  return `${scenery(ctx, 'writing', `<h1>${esc(meta.title)}</h1><div class="intro">${body.lead}</div>${first}`)}
<div class="grass" data-world="grass">${rest.length ? `<div class="wrap">${rest.join('')}</div>` : ''}${reach(ctx)}</div>`;
}

/** Marked photographs share a wide row; the others follow in rows of three or four. */
function rowsOf(frames) {
  const big = frames.filter(f => f.pick), small = frames.filter(f => !f.pick), rows = big.length ? [big] : [];
  while (small.length) rows.push(small.splice(0, small.length % 4 === 0 ? 4 : Math.min(3, small.length)));
  return rows;
}

export function photosPage(ctx, meta, body) {
  const { photos, lang } = ctx;
  return `${scenery(ctx, 'photos', `<h1>${esc(meta.title)}</h1>`)}
<div class="wrap intro">${body.lead}</div>
${photos.rolls.map(r => `<section class="roll" id="${r.id}"><h2 class="wrap">${esc(r[lang])}</h2>
${wall(rowsOf(r.frames), lang, true)}</section>`).join('\n')}
${body.sections}`;
}

export function postPage(ctx, p, html) {
  const t = T[ctx.lang];
  return `<div class="scene"><article class="post wrap"><header><h1>${esc(p.title)}</h1><p class="date"><time datetime="${p.date}">${p.date}</time></p>${p.draft ? `<p class="draft-note">${t.draft}</p>` : ''}</header>
<div class="prose">${html}</div>
<p class="more"><a href="${ctx.base}writing/">${t.back}</a></p></article>${picture(ctx.scenes.writing, { alt: ctx.scenes.writing[ctx.lang] })}</div>`;
}

export const notFoundPage = ctx => `${scenery(ctx, '404', '<h1>Nothing here but water</h1>')}
<div class="wrap intro"><p>The page you asked for is not here. It may have belonged to the 2021 version of this site.</p><p>Go to the <a href="/">home page</a> or the <a href="/writing/">articles</a>.</p><p lang="zh-CN">这个页面不存在，可能是 2021 年旧网站的内容。请回<a href="/zh/">首页</a>。</p></div>`;

export const redirectPage = (site, to) => `<!doctype html><html lang="en"><meta charset="utf-8"><title>Moved</title><link rel="canonical" href="${site.url}${to}"><meta http-equiv="refresh" content="0; url=${to}"><p>This page has moved to <a href="${to}">${site.url}${to}</a>.</p></html>\n`;

export function atomFeed(site, posts, html) {
  const list = [...posts].sort((a, b) => b.date.localeCompare(a.date));
  return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom"><title>${esc(site.name.en)}</title><id>${site.url}/</id><link href="${site.url}/"/><link rel="self" href="${site.url}/atom.xml"/><updated>${list[0]?.date ?? '2026-12-29'}T00:00:00Z</updated><author><name>${esc(site.name.en)}</name></author>
${list.map(p => `<entry xml:lang="${p.lang === 'zh' ? 'zh-CN' : 'en'}"><title>${esc(p.title)}</title><id>${site.url}${p.url}</id><link href="${site.url}${p.url}"/><updated>${p.date}T00:00:00Z</updated><summary>${esc(p.description)}</summary><content type="html">${esc(html(p).replace(/(href|src)="\//g, `$1="${site.url}/`))}</content></entry>`).join('\n')}
</feed>
`;
}
