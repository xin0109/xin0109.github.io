import { Marked } from 'marked';

export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const md = new Marked({ gfm: true });
md.use({ renderer: {
  link({ href, title, tokens }) {
    const out = /^https?:/.test(href) ? ' rel="noopener"' : '';
    return `<a href="${esc(href)}"${title ? ` title="${esc(title)}"` : ''}${out}>${this.parser.parseInline(tokens)}</a>`;
  },
  table(token) {
    const cell = (c, tag) => `<${tag}${c.align ? ` class="${c.align}"` : ''}>${this.parser.parseInline(c.tokens)}</${tag}>`;
    return `<div class="scroll" tabindex="0"><table><thead><tr>${token.header.map(c => cell(c, 'th')).join('')}</tr></thead><tbody>${token.rows.map(r => `<tr>${r.map(c => cell(c, 'td')).join('')}</tr>`).join('')}</tbody></table></div>`;
  },
} });

/** Curly quotes in running text; tags, code and scripts are left alone. */
export function smart(html, lang) {
  let skip = 0;
  return html.split(/(<[^>]+>)/).map(part => {
    if (part.startsWith('<')) {
      if (/^<(pre|code|script|style)\b/.test(part)) skip++;
      else if (/^<\/(pre|code|script|style)>/.test(part)) skip--;
      return part;
    }
    if (skip) return part;
    const s = part.replace(/&#39;/g, "'").replace(/(\w)'(?=\w)/g, '$1’').replace(/s'(?=\s)/g, 's’');
    return lang === 'en' ? s.replace(/(^|[\s(])(?:"|&quot;)(?=\S)/g, '$1“').replace(/"|&quot;/g, '”') : s;
  }).join('');
}

const inline = s => md.parseInline(s.trim());
const id = s => { const m = s.match(/\s*\{#([\w-]+)\}\s*$/); return m ? [s.slice(0, m.index), ` id="${m[1]}"`] : [s, '']; };

/** Splits text at lines starting with the given heading mark, ignoring fenced code. */
function split(text, mark) {
  const parts = [{ head: null, lines: [] }];
  let fence = false;
  for (const line of text.split('\n')) {
    if (/^```/.test(line)) fence = !fence;
    if (!fence && line.startsWith(mark + ' ')) parts.push({ head: line.slice(mark.length + 1), lines: [] });
    else parts.at(-1).lines.push(line);
  }
  return parts.map(p => ({ head: p.head, text: p.lines.join('\n').trim() }));
}

/** "### when | what | where" becomes one row of the ledger. */
function entries(text, ctx) {
  let html = '', open = false;
  for (const part of split(text, '###')) {
    if (part.head === null) { html += block(part.text, ctx); continue; }
    if (!open) { html += '<div class="ledger">'; open = true; }
    const [head, anchor] = id(part.head);
    const cols = head.split('|').map(s => inline(s));
    const [when, what, where] = cols.length === 1 ? ['', cols[0], ''] : cols;
    html += `<article class="entry"${anchor}><h3><span class="when">${when}</span> <span class="what">${what}</span>${where ? ` <span class="where">${where}</span>` : ''}</h3>${part.text ? `<div class="detail">${block(part.text, ctx)}</div>` : ''}</article>`;
  }
  return html + (open ? '</div>' : '');
}

function block(text, ctx) {
  if (!text) return '';
  return md.parse(text).replace(/<!-- posts(?::(\d+))? -->/g, (_, n) => postRows(ctx, n ? +n : Infinity));
}

function postRows(ctx, limit) {
  const list = ctx.posts.slice(0, limit);
  if (!list.length) return '';
  return `<div class="ledger">${list.map(p => `<article class="entry"><h3><span class="when"><time datetime="${p.date}">${p.date}</time></span> <span class="what"><a href="${p.url}">${esc(p.title)}</a>${p.draft ? ` <span class="draft">${ctx.lang === 'zh' ? '草稿' : 'draft'}</span>` : ''}</span></h3>${p.description ? `<div class="detail"><p>${esc(p.description)}</p></div>` : ''}</article>`).join('')}</div>`;
}

export function renderBody(text, ctx, { article = false } = {}) {
  if (article) return block(text, ctx);
  const [lead, ...sections] = split(text, '##');
  const out = { lead: entries(lead.text, ctx), list: [] };
  for (const s of sections) {
    const [head, anchor] = id(s.head);
    const body = entries(s.text, ctx);
    if (!body.trim()) continue; // e.g. a list of articles while all of them are drafts
    out.list.push(`<section class="sec"${anchor}><h2>${inline(head)}</h2><div class="sec-body">${body}</div></section>`);
  }
  out.sections = out.list.join('');
  return out;
}
