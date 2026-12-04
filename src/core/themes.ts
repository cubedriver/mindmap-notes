// Stilvorlagen (SimpleMind nennt sie "Style Sheets"). 17 Vorlagen, davon 6 dunkle.

export type NodeFill = 'outline' | 'tint' | 'solid';
export type NodeShape = 'rounded' | 'pill' | 'rect' | 'underline';
export type LineStyle = 'tapered' | 'curve' | 'elbow' | 'straight';

export interface Theme {
  id: string;
  name: string;
  dark: boolean;
  background: string;
  /** Punktraster im Hintergrund */
  dots: string | null;
  nodeBg: string;
  nodeText: string;
  rootBg: string;
  rootText: string;
  rootBorder: string;
  /** Textfarbe auf vollflächig gefärbten Themen */
  solidText: string;
  palette: string[];
  /** Standardfarbe freier Textboxen (Notizzettel) */
  noteColor: string;
  fill: NodeFill;
  shape: NodeShape;
  line: LineStyle;
  lineWidth: number;
  font: string;
  selection: string;
}

const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif";
const ROUNDED = "ui-rounded, 'SF Pro Rounded', 'Nunito', " + SANS;
const SERIF = "'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, serif";
const MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace";

const VIVID = ['#E8505B', '#F0932B', '#E8B51A', '#5BAF4A', '#22A6B3', '#4A69BD', '#9B59B6', '#E056A0'];
const VIVID_LIGHT = ['#FF7A84', '#FFAD5C', '#FFD45E', '#86D873', '#4FD1DC', '#7C9BFF', '#C08BE0', '#FF85C2'];
const PASTEL = ['#E99595', '#F2B77A', '#E6CB6A', '#9CCB8A', '#86C6CF', '#93A6DB', '#BCA0D8', '#E3A0C2'];

function theme(t: Partial<Theme> & Pick<Theme, 'id' | 'name'>): Theme {
  return {
    dark: false,
    background: '#FFFFFF',
    dots: null,
    nodeBg: '#FFFFFF',
    nodeText: '#1F2328',
    rootBg: '#FFFFFF',
    rootText: '#1F2328',
    rootBorder: '#3C4650',
    solidText: '#FFFFFF',
    palette: VIVID,
    noteColor: '#E8B51A',
    fill: 'outline',
    shape: 'rounded',
    line: 'tapered',
    lineWidth: 2,
    font: SANS,
    selection: '#2F80ED',
    ...t,
  };
}

export const THEMES: Theme[] = [
  theme({
    id: 'obsidian',
    name: 'Obsidian (passt sich an)',
    background: 'var(--background-primary, #FFFFFF)',
    nodeBg: 'var(--background-primary, #FFFFFF)',
    nodeText: 'var(--text-normal, #1F2328)',
    rootBg: 'var(--interactive-accent, #7C5CFF)',
    rootText: 'var(--text-on-accent, #FFFFFF)',
    rootBorder: 'var(--interactive-accent, #7C5CFF)',
    selection: 'var(--interactive-accent, #7C5CFF)',
    font: 'var(--font-interface, ' + SANS + ')',
  }),
  theme({ id: 'classic', name: 'Klassisch', dots: '#E6E9ED' }),
  theme({ id: 'pastel', name: 'Pastell', background: '#FBFAF7', palette: PASTEL, noteColor: '#E6CB6A', fill: 'tint', rootBg: '#FFF4D6', rootBorder: '#E6CB6A', font: ROUNDED }),
  theme({ id: 'bold', name: 'Kräftig', fill: 'solid', rootBg: '#2D3436', rootText: '#FFFFFF', rootBorder: '#2D3436', line: 'curve', lineWidth: 2.5 }),
  theme({ id: 'minimal', name: 'Minimal', shape: 'underline', line: 'curve', lineWidth: 1.6, rootBorder: '#1F2328' }),
  theme({ id: 'capsule', name: 'Kapsel', shape: 'pill', fill: 'tint', background: '#F6F8FB', rootBg: '#1F2328', rootText: '#FFFFFF', rootBorder: '#1F2328' }),
  theme({
    id: 'paper', name: 'Papier', background: '#F7F1E3', noteColor: '#B5651D', nodeBg: '#FFFBF2', nodeText: '#3B2F25', rootBg: '#EADBC2', rootText: '#3B2F25',
    rootBorder: '#8C4A2F', palette: ['#8C4A2F', '#B5651D', '#6B8E23', '#2F6F8F', '#8E44AD', '#A0522D'], font: SERIF, line: 'curve',
  }),
  theme({
    id: 'ocean', name: 'Ozean', background: '#F2F8FB', noteColor: '#48A9A6', fill: 'tint', rootBg: '#0B6E99', rootText: '#FFFFFF', rootBorder: '#0B6E99',
    palette: ['#0B6E99', '#1797B5', '#2A9D8F', '#3D5A80', '#0096C7', '#48A9A6'],
  }),
  theme({
    id: 'forest', name: 'Wald', background: '#F4F7F1', noteColor: '#B5893B', fill: 'tint', rootBg: '#2D6A4F', rootText: '#FFFFFF', rootBorder: '#2D6A4F',
    palette: ['#2D6A4F', '#52B788', '#7F8C3A', '#B5893B', '#40916C', '#6A994E'],
  }),
  theme({
    id: 'sunset', name: 'Sonnenuntergang', background: '#FFF8F2', noteColor: '#EDAE49', fill: 'solid', rootBg: '#3D2C2E', rootText: '#FFE8D6', rootBorder: '#3D2C2E',
    palette: ['#D1495B', '#EDAE49', '#E76F51', '#C8553D', '#F28482', '#B23A48'],
  }),
  theme({
    id: 'graphite', name: 'Graphit', background: '#F4F5F7', noteColor: '#9CA3AF', palette: ['#4B5563', '#6B7280', '#374151', '#9CA3AF'], rootBg: '#374151',
    rootText: '#FFFFFF', rootBorder: '#374151', line: 'elbow', shape: 'rect', lineWidth: 1.6,
  }),
  theme({ id: 'bw', name: 'Schwarzweiß', palette: ['#111111'], noteColor: '#111111', rootBorder: '#111111', line: 'straight', shape: 'rect', lineWidth: 1.6, font: MONO }),
  theme({
    id: 'blueprint', name: 'Blaupause', dark: true, background: '#0F3460', noteColor: '#A9D6FF', dots: '#1C4A80', nodeBg: '#0F3460', nodeText: '#E3F2FF',
    rootBg: '#0F3460', rootText: '#FFFFFF', rootBorder: '#FFFFFF', palette: ['#CFE8FF', '#A9D6FF', '#FFFFFF', '#8EC5FF'],
    line: 'elbow', shape: 'rect', lineWidth: 1.6, font: MONO, selection: '#FFD166',
  }),
  theme({
    id: 'chalk', name: 'Kreidetafel', dark: true, background: '#26352C', noteColor: '#FFD166', nodeBg: '#26352C', nodeText: '#F3F1E7', rootBg: '#26352C',
    rootText: '#FFFFFF', rootBorder: '#F3F1E7', palette: ['#F3F1E7', '#FFD166', '#8BE9FD', '#FF9EC7', '#B8E986', '#FFB86C'],
    shape: 'underline', line: 'curve', font: ROUNDED, selection: '#FFD166',
  }),
  theme({
    id: 'night', name: 'Nacht', dark: true, background: '#1E2127', noteColor: '#FFD45E', dots: '#2A2E36', nodeBg: '#262A31', nodeText: '#E6E8EB',
    rootBg: '#262A31', rootText: '#FFFFFF', rootBorder: '#C9D1D9', palette: VIVID_LIGHT, selection: '#58A6FF',
  }),
  theme({
    id: 'midnight', name: 'Mitternacht', dark: true, background: '#11152A', noteColor: '#FFD45E', nodeBg: '#1B2040', nodeText: '#E8EAF6',
    rootBg: '#E8EAF6', rootText: '#11152A', rootBorder: '#E8EAF6', palette: VIVID_LIGHT, fill: 'solid', solidText: '#11152A',
    shape: 'pill', selection: '#FFD166',
  }),
  theme({
    id: 'neon', name: 'Neon', dark: true, background: '#0B0B12', noteColor: '#B8FF2E', nodeBg: '#0B0B12', nodeText: '#F5F5FF', rootBg: '#0B0B12',
    rootText: '#FFFFFF', rootBorder: '#FF2E88', palette: ['#FF2E88', '#00E5FF', '#B8FF2E', '#FFB400', '#A259FF', '#2EFFC7'],
    line: 'curve', lineWidth: 2.2, selection: '#FFFFFF',
  }),
];

export function getTheme(id: string | null | undefined): Theme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

/** Farbauswahl für einzelne Themen (Zweigfarbe) und Textboxen. */
export const COLOR_CHOICES = [
  '#E8505B', '#F0932B', '#E8B51A', '#5BAF4A', '#22A6B3', '#4A69BD', '#9B59B6', '#E056A0', '#8C6239', '#6B7280', '#111111',
];

/** Textfarben: dunkle, gut lesbare Töne für helle Flächen, dazu Weiß für dunkle. */
export const TEXT_COLOR_CHOICES = [
  '#1F2328', '#C62F3A', '#C2410C', '#A16207', '#2F7A2A', '#0E7490', '#2F4FA8', '#7E3AA0', '#B02A78', '#6B7280', '#FFFFFF',
];

/** Hintergrundfarben für einzelne Elemente: Weiß, zarte Töne, kräftige Töne, Dunkel. */
export const FILL_CHOICES = [
  '#FFFFFF', '#FDE2E4', '#FFE8CC', '#FFF3BF', '#D3F9D8', '#C5F6FA', '#D0EBFF', '#E5DBFF', '#FFDEEB', '#F1F3F5', '#1F2328',
  '#E8505B', '#F0932B', '#E8B51A', '#5BAF4A', '#22A6B3', '#4A69BD', '#9B59B6', '#E056A0', '#8C6239', '#6B7280',
];

/** Gut lesbare Textfarbe auf einer Fläche (#RRGGBB); null bei unbekanntem Format. */
export function readableOn(hex: string): string | null {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex.trim());
  if (!m) return null;
  const lin = (v: string) => {
    const c = parseInt(v, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const l = 0.2126 * lin(m[1]) + 0.7152 * lin(m[2]) + 0.0722 * lin(m[3]);
  return l < 0.25 ? '#FFFFFF' : '#1F2328';
}

// ───────────────────────── Eigene Farbpaletten ─────────────────────────

/** Höchstzahl an Zweigfarben einer eigenen Palette. */
export const MAX_PALETTE_COLORS = 12;

/** Gespeicherte Vorlage einer eigenen Farbpalette (in den Plugin-Einstellungen). */
export interface PaletteTemplate {
  id: string;
  name: string;
  /** Zweigfarben in der Reihenfolge der Hauptthemen */
  colors: string[];
  /** Deckkraft der Hintergründe von Themen und Textboxen, 0–100 */
  opacity: number;
}

const HEX = /^#[0-9a-f]{6}$/i;

/** Nur gültige Farben (#RRGGBB) übernehmen, höchstens MAX_PALETTE_COLORS. */
export function cleanColors(list: unknown): string[] {
  if (!Array.isArray(list)) return [];
  return list
    .filter((c): c is string => typeof c === 'string' && HEX.test(c.trim()))
    .map((c) => c.trim().toUpperCase())
    .slice(0, MAX_PALETTE_COLORS);
}

/** Deckkraft auf 0–100 begrenzen; ungültig = null. */
export function cleanOpacity(v: unknown): number | null {
  if (typeof v !== 'number' || !Number.isFinite(v)) return null;
  return Math.round(Math.min(100, Math.max(0, v)));
}

/** Gespeicherte Vorlagen prüfen (z. B. nach dem Laden aus data.json). */
export function cleanTemplates(list: unknown): PaletteTemplate[] {
  if (!Array.isArray(list)) return [];
  const out: PaletteTemplate[] = [];
  for (const raw of list) {
    if (!raw || typeof raw !== 'object') continue;
    const t = raw as Record<string, unknown>;
    const colors = cleanColors(t.colors);
    if (!colors.length || typeof t.name !== 'string' || !t.name.trim()) continue;
    out.push({
      id: typeof t.id === 'string' && t.id ? t.id : newPaletteId(),
      name: t.name.trim().slice(0, 60),
      colors,
      opacity: cleanOpacity(t.opacity) ?? 100,
    });
  }
  return out;
}

export function newPaletteId(): string {
  return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

/** Stilvorlage mit eigener Palette (Zweigfarben) statt der eingebauten. */
export function withPalette(theme: Theme, colors: string[] | null): Theme {
  if (!colors?.length) return theme;
  return { ...theme, palette: colors };
}
