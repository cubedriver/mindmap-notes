// Bausteine für die Dokumente (Anleitung, Handbuch). Erzeugt HTML-Zeichenketten.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { iconPaths } from '../../src/core/icons.ts';

export const ROOT = join(import.meta.dirname, '..', '..');
export const IMG = join(ROOT, 'docs', 'img');
export const VERSION: string = (await import(join(ROOT, 'manifest.json'), { with: { type: 'json' } })).default.version;

/** Symbol der Werkzeugleiste als Inline-SVG. */
export function tbIcon(name: string, primary = false): string {
  return `<span class="tbicon${primary ? ' primary' : ''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${iconPaths(name)}</svg></span>`;
}

export function logo(size = 30, color = '#5b5bd6'): string {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${iconPaths('mindmap')}</svg>`;
}

/** Bildschirmfoto (Originalgröße w×h CSS-Pixel), Ausschnitt r = [x, y, b, h] mit nummerierten Markierungen. */
export function shot(
  name: string,
  r: [number, number, number, number] | null,
  caption = '',
  marks: [number, number, string][] = [],
  full: [number, number] = [1400, 820],
  width = '100%',
): string {
  const [W, H] = full;
  const [x, y, w, h] = r ?? [0, 0, W, H];
  const img = `../img/shots/${name}.png`;
  const marksHtml = marks
    .map(([mx, my, label]) => `<span class="callout" style="left:${(((mx - x) / w) * 100).toFixed(2)}%;top:${(((my - y) / h) * 100).toFixed(2)}%">${label}</span>`)
    .join('');
  return `<figure style="width:${width}"><div class="frame"><div class="crop" style="aspect-ratio:${w}/${h}"><img src="${img}" alt="" style="width:${((W / w) * 100).toFixed(3)}%;left:${((-x / w) * 100).toFixed(3)}%;top:${((-y / h) * 100).toFixed(3)}%"></div>${marksHtml}</div>${caption ? `<figcaption>${caption}</figcaption>` : ''}</figure>`;
}

/** KI-Illustration aus docs/img/ai; fehlt sie, eine gezeichnete Ersatzgrafik. */
export function art(name: string, cls = 'wide', alt = ''): string {
  const file = join(IMG, 'ai', `${name}.png`);
  if (existsSync(file)) return `<div class="art ${cls}"><img src="../img/ai/${name}.png" alt="${alt}"></div>`;
  return `<div class="art ${cls}">${fallbackArt(name)}</div>`;
}

function fallbackArt(seed: string): string {
  const colors = ['#e5484d', '#f08c2e', '#e2b13c', '#3ba55d', '#1f9fb2', '#5b5bd6', '#c058c9'];
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const pick = (i: number) => colors[(h + i * 3) % colors.length];
  const branches = [
    [130, 60], [120, 115], [135, 170], [470, 55], [485, 112], [465, 168],
  ]
    .map(([x, y], i) => {
      const left = x < 300;
      const cx = 300, cy = 112;
      const sx = left ? cx - 55 : cx + 55;
      const c = pick(i);
      return `<path d="M${sx} ${cy} C ${(sx + x) / 2} ${cy}, ${(sx + x) / 2} ${y}, ${x + (left ? 40 : -40)} ${y}" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="${x - 40}" y="${y - 14}" width="80" height="28" rx="14" fill="#fff" stroke="${c}" stroke-width="3"/><rect x="${x - 24}" y="${y - 3}" width="48" height="6" rx="3" fill="${c}" opacity=".35"/>`;
    })
    .join('');
  return `<svg class="fallback-art" viewBox="0 0 600 225" xmlns="http://www.w3.org/2000/svg"><rect width="600" height="225" rx="18" fill="#f3f2fb"/><g opacity=".5">${Array.from({ length: 12 }, (_, i) => `<circle cx="${40 + i * 48}" cy="${(i * 37) % 200 + 12}" r="2" fill="#c9c8ee"/>`).join('')}</g>${branches}<rect x="235" y="90" width="130" height="44" rx="14" fill="#2b2f3a"/><rect x="262" y="108" width="76" height="8" rx="4" fill="#fff" opacity=".85"/></svg>`;
}

export function note(kind: 'tip' | 'warn' | 'ok', title: string, body: string): string {
  const ic = kind === 'tip' ? 'i' : kind === 'warn' ? '!' : '✓';
  return `<div class="note ${kind}"><div class="ic">${ic}</div><div>${title ? `<b class="h">${title}</b>` : ''}${body}</div></div>`;
}

export function page(title: string, docName: string, body: string): string {
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>${title}</title><link rel="stylesheet" href="../tools/doc.css"><style>@page { @bottom-left { content: "${docName}"; font: 8pt var(--font); color: #8a8f9c; } } @page cover { @bottom-left { content: none; } }</style></head><body>${body}</body></html>`;
}

export function cover(o: { kicker: string; title: string; sub: string; artName: string; meta: string }): string {
  return `<section class="cover">
  <div class="brand">${logo(30)} Mindmap Notes für Obsidian</div>
  <h1>${o.title}</h1>
  <p class="sub">${o.sub}</p>
  <div class="art">${art(o.artName, '', '').replace(/^<div class="art ">|<\/div>$/g, '')}</div>
  <div class="meta"><div><span class="pill">${o.kicker}</span></div><div>${o.meta}</div></div>
</section>`;
}
