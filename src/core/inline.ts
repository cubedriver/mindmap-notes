// Einfacher Inline-Markdown-Renderer für Thementexte:
// **fett**, *kursiv*, ~~durchgestrichen~~, ==markiert==, `Code`,
// [Link](url), [[Wikilink|Alias]], ![[Bild.png]], ![alt](url), #tag, nackte URLs.

export interface InlineContext {
  resolveImage?: (link: string) => string | null;
  onImageLoad?: () => void;
}

const TOKEN_RE = new RegExp(
  [
    '(`+)([\\s\\S]*?[^`])\\1(?!`)', // 1,2 code
    '!\\[\\[([^\\]]+)\\]\\]', // 3 embed
    '!\\[([^\\]]*)\\]\\(([^)\\s]+)(?:\\s+"[^"]*")?\\)', // 4,5 image
    '\\[\\[([^\\]]+)\\]\\]', // 6 wikilink
    '\\[([^\\]]+)\\]\\(([^)\\s]+)(?:\\s+"[^"]*")?\\)', // 7,8 link
    '\\*\\*([\\s\\S]+?)\\*\\*', // 9 bold
    '__([\\s\\S]+?)__', // 10 bold
    '\\*([^*\\s](?:[^*]*?[^*\\s])?)\\*', // 11 italic
    '_([^_\\s](?:[^_]*?[^_\\s])?)_(?![\\p{L}\\p{N}])', // 12 italic (nicht direkt nach Buchstabe/Ziffer, siehe tokens)
    '~~([\\s\\S]+?)~~', // 13 strike
    '==([\\s\\S]+?)==', // 14 highlight
    '#([\\p{L}_][\\p{L}\\p{N}_\\-/]*)', // 15 tag (nicht direkt nach Buchstabe/Ziffer/#/&, siehe tokens)
    "(https?:\\/\\/[^\\s<]+[^\\s<.,;:!?)\\]'\"])", // 16 url
  ].join('|'),
  'gu',
);

const IMAGE_EXT = /\.(png|jpe?g|gif|webp|svg|bmp|avif)$/i;

// Statt Lookbehind (läuft auf iOS vor 16.4 nicht) wird das Zeichen vor einem Treffer hier geprüft.
const NOT_BEFORE_ITALIC = /[\p{L}\p{N}]/u;
const NOT_BEFORE_TAG = /[\p{L}\p{N}#/&]/u;

/** Zeichen direkt vor Position `i` (ganzer Codepoint). */
function charBefore(text: string, i: number): string {
  if (i <= 0) return '';
  const code = text.charCodeAt(i - 1);
  return code >= 0xdc00 && code <= 0xdfff && i >= 2 ? text.slice(i - 2, i) : text[i - 1];
}

/** Treffer von `re`, außer denen, die `reject` ablehnt; danach geht die Suche ein Zeichen weiter. */
function* matchesWhere(text: string, re: RegExp, reject: (m: RegExpExecArray) => boolean): Generator<RegExpExecArray> {
  re.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (reject(m)) {
      re.lastIndex = m.index + ((text.codePointAt(m.index) ?? 0) > 0xffff ? 2 : 1);
      continue;
    }
    if (m[0] === '') re.lastIndex++;
    yield m;
  }
}

/** Alle Inline-Auszeichnungen eines Textes in Reihenfolge. */
function tokens(text: string): RegExpExecArray[] {
  return [
    ...matchesWhere(text, TOKEN_RE, (m) => {
      const before = charBefore(text, m.index);
      if (m[12] !== undefined) return NOT_BEFORE_ITALIC.test(before);
      if (m[15] !== undefined) return NOT_BEFORE_TAG.test(before);
      return false;
    }),
  ];
}

export function renderInline(text: string, parent: HTMLElement, ctx: InlineContext = {}): void {
  const doc = parent.ownerDocument;
  const el = (tag: string, cls?: string) => {
    const e = doc.createElement(tag);
    if (cls) e.className = cls;
    return e;
  };
  let last = 0;
  const matches = tokens(text);
  for (const m of matches) {
    if (m.index > last) parent.append(text.slice(last, m.index));
    last = m.index + m[0].length;
    if (m[2] !== undefined) {
      const c = el('code');
      c.textContent = m[2];
      parent.append(c);
    } else if (m[3] !== undefined) {
      const [target, alias] = m[3].split('|');
      const src = IMAGE_EXT.test(target.trim()) ? ctx.resolveImage?.(target.trim()) : null;
      if (src) {
        const img = el('img', 'mm-image') as HTMLImageElement;
        img.src = src;
        img.alt = target;
        img.draggable = false;
        const width = Number(alias);
        if (width > 0) img.style.width = `${Math.min(width, 400)}px`;
        img.addEventListener('load', () => ctx.onImageLoad?.(), { once: true });
        parent.append(img);
      } else {
        parent.append(link(doc, alias ?? target, target.trim(), true));
      }
    } else if (m[5] !== undefined) {
      const img = el('img', 'mm-image') as HTMLImageElement;
      img.src = /^[a-z]+:/i.test(m[5]) ? m[5] : (ctx.resolveImage?.(decodeURI(m[5])) ?? m[5]);
      img.alt = m[4];
      img.draggable = false;
      img.addEventListener('load', () => ctx.onImageLoad?.(), { once: true });
      parent.append(img);
    } else if (m[6] !== undefined) {
      const [target, alias] = m[6].split('|');
      parent.append(link(doc, alias ?? target, target.trim(), true));
    } else if (m[7] !== undefined) {
      const a = link(doc, '', m[8], false);
      renderInline(m[7], a, ctx);
      parent.append(a);
    } else if (m[9] !== undefined || m[10] !== undefined) {
      const b = el('strong');
      renderInline(m[9] ?? m[10], b, ctx);
      parent.append(b);
    } else if (m[11] !== undefined || m[12] !== undefined) {
      const i = el('em');
      renderInline(m[11] ?? m[12], i, ctx);
      parent.append(i);
    } else if (m[13] !== undefined) {
      const s = el('del');
      renderInline(m[13], s, ctx);
      parent.append(s);
    } else if (m[14] !== undefined) {
      const h = el('mark');
      renderInline(m[14], h, ctx);
      parent.append(h);
    } else if (m[15] !== undefined) {
      const t = el('span', 'mm-tag');
      t.textContent = '#' + m[15];
      parent.append(t);
    } else if (m[16] !== undefined) {
      parent.append(link(doc, m[16], m[16], false));
    }
  }
  if (last < text.length) parent.append(text.slice(last));
}

function link(doc: Document, label: string, href: string, internal: boolean): HTMLAnchorElement {
  const a = doc.createElement('a');
  a.className = internal ? 'mm-link mm-internal-link' : 'mm-link mm-external-link';
  a.dataset.href = href;
  a.dataset.internal = internal ? '1' : '';
  if (!internal) a.href = href;
  a.textContent = label;
  a.draggable = false;
  return a;
}

/** Text ohne Markdown-Auszeichnung (für Export, Gliederung, Tooltips). */
export function plainText(text: string): string {
  const s = text
    .replace(/!\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g, '🖼 $1')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '🖼 $1')
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2')
    .replace(/\[\[([^\]]+)\]\]/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/(\*\*|__|~~|==)(.+?)\1/g, '$2');
  return stripEmphasis(s).replace(/`([^`]+)`/g, '$1');
}

/** Einfache Hervorhebung *x* / _x_ entfernen, aber nicht mitten im Wort (wie snake_case). */
function stripEmphasis(text: string): string {
  const re = /([*_])([^*_\s](?:.*?[^*_\s])?)\1/gu;
  let out = '';
  let last = 0;
  for (const m of matchesWhere(text, re, (m) => NOT_BEFORE_ITALIC.test(charBefore(text, m.index)))) {
    out += text.slice(last, m.index) + m[2];
    last = m.index + m[0].length;
  }
  return out + text.slice(last);
}

/**
 * Position im angezeigten Text (ohne Markdown-Zeichen) → Position im Markdown-Text.
 * Gleicht beide Zeichenfolgen der Reihe nach ab; Formatierungszeichen wie `**`,
 * `==` oder `[[` gibt es nur im Markdown und werden übersprungen.
 */
export function rawOffset(raw: string, rendered: string, offset: number): number {
  if (offset <= 0) return 0;
  let j = 0;
  for (let i = 0; i < raw.length; i++) {
    if (j >= offset) return i;
    if (raw[i] === rendered[j]) j++;
  }
  return raw.length;
}
