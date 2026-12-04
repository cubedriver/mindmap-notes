// Markdown ⇄ Mindmap.
//
// Abbildung:
//   # Überschrift        → Hauptthema (mehrere H1 = mehrere Mindmaps auf einer Seite)
//   ## / ### …           → Unterthemen
//   - Listeneintrag      → Unterthemen (beliebig tief, auch "1." und "- [ ]")
//   Fließtext            → Notiz des Themas, unter dem er steht
//   Begriff :: Erklärung → Thema mit Erklärung; weitere Stichpunkte als
//                          eingerückte Zeilen „:: …“ direkt darunter
//   → verursacht: Ziel   → Querverbindung zu einem anderen Thema (Zeile direkt
//                          unter dem Ausgangsthema; Ziel = Titel, bei gleichen
//                          Titeln der Pfad „Oberthema / Thema“)
//
// Layout-Daten (Positionen, Farben, eingeklappte Zweige, Stil) stehen in einem
// Obsidian-Kommentarblock am Dateiende, der in der Leseansicht unsichtbar ist:
//
//   %% mindmap:settings
//   ```json
//   { ... }
//   ```
//   %%

import {
  createGroup,
  createNode,
  createRelation,
  createTextBox,
  defaultSettings,
  groupTags,
  pathKeys,
  splitExplain,
  walk,
  type BoxStyle,
  type Group,
  type FontSize,
  type LayoutMode,
  type MapSettings,
  type MindDoc,
  type MindNode,
  type Relation,
  type TextAlign,
  type TextBox,
} from './model.ts';
import { cleanColors, cleanOpacity } from './themes.ts';

interface StoredNodeMeta {
  /** Verschiebung im freien Layout */
  x?: number;
  y?: number;
  /** feste Position eines Hauptthemas */
  px?: number;
  py?: number;
  /** eingeklappt */
  c?: 1;
  /** eigene Farbe */
  col?: string;
  /** Schriftgröße */
  fs?: FontSize;
  /** Textfarbe */
  tc?: string;
  /** Hintergrundfarbe */
  bg?: string;
  /** Deckkraft des Hintergrunds, 0–100 */
  a?: number;
  /** Kern einer Sub-Mindmap */
  sub?: 1;
}

interface StoredText {
  text: string;
  x: number;
  y: number;
  w: number;
  /** Darstellung (Standard: Notizzettel) */
  st?: BoxStyle;
  col?: string;
  fs?: FontSize;
  tc?: string;
  /** Ausrichtung (Standard: links) */
  al?: TextAlign;
  bg?: string;
  a?: number;
  /** angeheftet an dieses Thema (Pfad der Titel); x/y gelten dann relativ zu dessen Mitte */
  at?: string;
  /** Tags der Umrandungen, zu denen die Box gehört */
  g?: string[];
  /** Sub-Mindmap (Pfad ihres Kernthemas), in der die freie Box steht */
  sc?: string;
}

interface StoredGroup {
  /** Tag, mit dem die Themen im Markdown markiert sind (ohne #) */
  tag: string;
  /** Titel, falls er vom Tag abweicht */
  title?: string;
  col?: string;
  bg?: string;
  a?: number;
}

interface StoredSettings {
  layout?: LayoutMode;
  theme?: string;
  branchBorders?: boolean;
  /** eigene Zweigfarben */
  palette?: string[];
  paletteName?: string;
  /** Deckkraft der Hintergründe, 0–100 */
  opacity?: number;
  nodes?: Record<string, StoredNodeMeta>;
  /** freie Textboxen */
  texts?: StoredText[];
  /** Umrandungen */
  groups?: StoredGroup[];
}

const FONT_SIZES: readonly string[] = ['s', 'l', 'xl'];
const BOX_STYLES: readonly string[] = ['sticky', 'outline', 'plain'];
const ALIGNS: readonly string[] = ['left', 'center', 'right'];

function readText(t: StoredText): TextBox | null {
  if (!t || typeof t !== 'object' || typeof t.text !== 'string') return null;
  const box = createTextBox(Number(t.x) || 0, Number(t.y) || 0, t.text);
  if (typeof t.w === 'number' && t.w > 0) box.w = t.w;
  if (BOX_STYLES.includes(t.st as string)) box.style = t.st!;
  if (typeof t.col === 'string') box.color = t.col;
  if (FONT_SIZES.includes(t.fs as string)) box.size = t.fs!;
  if (typeof t.tc === 'string') box.textColor = t.tc;
  if (ALIGNS.includes(t.al as string)) box.align = t.al!;
  if (typeof t.bg === 'string') box.fill = t.bg;
  box.alpha = cleanOpacity(t.a);
  return box;
}

function writeText(b: TextBox, keys: Map<string, string>, tags: string[]): StoredText {
  const t: StoredText = { text: b.text, x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.w) };
  if (b.style !== 'sticky') t.st = b.style;
  if (b.color) t.col = b.color;
  if (b.size) t.fs = b.size;
  if (b.textColor) t.tc = b.textColor;
  if (b.align !== 'left') t.al = b.align;
  if (b.fill) t.bg = b.fill;
  if (b.alpha !== null) t.a = b.alpha;
  const at = b.anchor ? keys.get(b.anchor) : undefined;
  if (at !== undefined) t.at = at;
  const sc = !b.anchor && b.scope ? keys.get(b.scope) : undefined;
  if (sc !== undefined) t.sc = sc;
  if (tags.length) t.g = tags;
  return t;
}

/** Tag am Zeilenende (mit Leerzeichen davor), z. B. „Budget #Marketing“ */
const TRAILING_TAG_RE = /\s+#([\p{L}\p{N}_\-/]+)$/u;

const FRONTMATTER_RE = /^---\n(?:([\s\S]*?)\n)?---[ \t]*(?:\n|$)/;
const SETTINGS_RE = /(?:^|\n)%% mindmap:settings\n```json\n([\s\S]*?)\n```\n%%[ \t]*(?=\n|$)/;
const HEADING_RE = /^ {0,3}(#{1,6})(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$/;
const LIST_RE = /^([ \t]*)([-*+]|\d{1,9}[.)])(?:[ \t]+(.*))?$/;
const CHECK_RE = /^\[([ xX])\](?:[ \t]+(.*))?$/;
const FENCE_RE = /^[ \t]*(`{3,}|~{3,})/;
/** weiterer Stichpunkt einer Erklärung: „:: …“ */
const EXPLAIN_LINE_RE = /^[ \t]*::(?:[ \t]+(.*))?$/;
/** Querverbindung: „→ Ziel“ oder „→ Beschriftung: Ziel“ (auch „->“) */
const RELATION_LINE_RE = /^[ \t]*(?:→|->)[ \t]*(.+)$/;

/** Optisch gemessene Einrückung (Tab = bis zur nächsten 4er-Spalte). */
function indentWidth(ws: string): number {
  let col = 0;
  for (const ch of ws) col = ch === '\t' ? col + 4 - (col % 4) : col + 1;
  return col;
}

/** Entfernt führende Leerzeichen/Tabs bis zur angegebenen Spalte. */
function stripIndent(line: string, width: number): string {
  let col = 0;
  let i = 0;
  while (i < line.length && col < width) {
    const ch = line[i];
    if (ch === ' ') col += 1;
    else if (ch === '\t') col += 4 - (col % 4);
    else break;
    i++;
  }
  return line.slice(i);
}

function splitCheckbox(text: string): { checked: boolean | null; text: string } {
  const m = CHECK_RE.exec(text);
  if (!m) return { checked: null, text };
  return { checked: m[1] !== ' ', text: m[2] ?? '' };
}

function trimBlankLines(lines: string[]): string {
  let a = 0;
  let b = lines.length;
  while (a < b && lines[a].trim() === '') a++;
  while (b > a && lines[b - 1].trim() === '') b--;
  return lines.slice(a, b).join('\n');
}

export function parseMarkdown(source: string, defaults: Partial<MapSettings> = {}): MindDoc {
  let text = source.replace(/\r\n?/g, '\n');

  let frontmatter: string | null = null;
  const fm = FRONTMATTER_RE.exec(text);
  if (fm) {
    frontmatter = fm[1] ?? '';
    text = text.slice(fm[0].length);
  }

  let stored: StoredSettings = {};
  const sm = SETTINGS_RE.exec(text);
  if (sm) {
    try {
      stored = JSON.parse(sm[1]) as StoredSettings;
    } catch {
      stored = {};
    }
    text = text.slice(0, sm.index) + text.slice(sm.index + sm[0].length);
  }

  const roots: MindNode[] = [];
  const preamble: string[] = [];
  const notes = new Map<MindNode, string[]>();

  let headingStack: { level: number; node: MindNode }[] = [];
  let listStack: { indent: number; contentIndent: number; node: MindNode }[] = [];
  let target: MindNode | null = null;
  let targetStrip = 0;
  let fence: string | null = null;

  const addLine = (line: string) => {
    if (!target) {
      preamble.push(line);
      return;
    }
    let arr = notes.get(target);
    if (!arr) notes.set(target, (arr = []));
    arr.push(targetStrip ? stripIndent(line, targetStrip) : line);
  };

  const attach = (node: MindNode, parent: MindNode | null) => {
    if (parent) parent.children.push(node);
    else roots.push(node);
  };

  for (const line of text.split('\n')) {
    if (fence) {
      addLine(line);
      const t = line.trim();
      if (t.startsWith(fence[0].repeat(fence.length)) && /^(`+|~+)$/.test(t)) fence = null;
      continue;
    }

    const fenceOpen = FENCE_RE.exec(line);
    const heading = fenceOpen ? null : HEADING_RE.exec(line);
    if (heading) {
      const level = heading[1].length;
      const { checked, text: title } = splitCheckbox(heading[2] ?? '');
      const node = createNode(title, 'heading');
      node.checked = checked;
      while (headingStack.length && headingStack[headingStack.length - 1].level >= level) headingStack.pop();
      attach(node, headingStack.length ? headingStack[headingStack.length - 1].node : null);
      headingStack.push({ level, node });
      listStack = [];
      target = node;
      targetStrip = 0;
      continue;
    }

    const item = fenceOpen ? null : LIST_RE.exec(line);
    if (item) {
      const indent = indentWidth(item[1]);
      const { checked, text: title } = splitCheckbox(item[3] ?? '');
      const node = createNode(title, 'list');
      node.checked = checked;
      node.ordered = /\d/.test(item[2]);
      while (listStack.length && listStack[listStack.length - 1].indent >= indent) listStack.pop();
      const parent = listStack.length
        ? listStack[listStack.length - 1].node
        : headingStack.length
          ? headingStack[headingStack.length - 1].node
          : null;
      attach(node, parent);
      const contentIndent = indent + item[2].length + 1;
      listStack.push({ indent, contentIndent, node });
      target = node;
      targetStrip = contentIndent;
      continue;
    }

    if (line.trim() === '') {
      addLine('');
      continue;
    }

    const leading = indentWidth(/^[ \t]*/.exec(line)![0]);
    if (listStack.length && leading > 0) {
      // eingerückter Text gehört zum letzten Listeneintrag
      const top = listStack[listStack.length - 1];
      target = top.node;
      targetStrip = top.contentIndent;
    } else if (listStack.length) {
      // nicht eingerückter Text beendet die Liste
      const top = headingStack.length ? headingStack[headingStack.length - 1].node : listStack[0].node;
      listStack = [];
      target = top;
      targetStrip = 0;
    }
    addLine(line);
    if (fenceOpen) fence = fenceOpen[1];
  }

  for (const [node, lines] of notes) node.note = trimBlankLines(lines);

  // Textboxen (Index im gespeicherten Block bleibt für Anheften und Umrandungen erhalten)
  const storedTexts = Array.isArray(stored.texts) ? stored.texts : [];
  const textPairs = storedTexts
    .map((raw) => ({ raw, box: readText(raw) }))
    .filter((x): x is { raw: StoredText; box: TextBox } => !!x.box);

  // Umrandungen: Tags am Zeilenende der Themen gehören zur Umrandung und werden
  // aus dem Text genommen (beim Speichern wieder angehängt)
  const groups: Group[] = [];
  const byTag = new Map<string, Group>();
  for (const sg of Array.isArray(stored.groups) ? stored.groups : []) {
    if (!sg || typeof sg.tag !== 'string' || !sg.tag.trim()) continue;
    const tag = sg.tag.trim().replace(/^#/, '');
    if (byTag.has(tag.toLowerCase())) continue;
    const g = createGroup(typeof sg.title === 'string' && sg.title.trim() ? sg.title.trim() : tag, []);
    if (typeof sg.col === 'string') g.color = sg.col;
    if (typeof sg.bg === 'string') g.fill = sg.bg;
    g.alpha = cleanOpacity(sg.a);
    groups.push(g);
    byTag.set(tag.toLowerCase(), g);
  }
  if (byTag.size) {
    walk(roots, (n) => {
      for (let m = TRAILING_TAG_RE.exec(n.text); m; m = TRAILING_TAG_RE.exec(n.text)) {
        const g = byTag.get(m[1].toLowerCase());
        if (!g) break;
        if (!g.members.includes(n.id)) g.members.unshift(n.id);
        n.text = n.text.slice(0, m.index);
      }
    });
    for (const { raw, box } of textPairs) {
      if (!Array.isArray(raw.g)) continue;
      for (const tag of raw.g) {
        const g = typeof tag === 'string' ? byTag.get(tag.replace(/^#/, '').toLowerCase()) : undefined;
        if (g && !g.members.includes(box.id)) g.members.push(box.id);
      }
    }
  }

  // Erklärungen („Begriff :: …“, darunter „:: …“) und Zeilen mit Querverbindungen
  // („→ …“) am Anfang der Notiz gehören nicht zur Notiz
  const relLines = new Map<MindNode, string[]>();
  walk(roots, (n) => {
    const sp = splitExplain(n.text);
    if (sp) {
      n.text = sp.text;
      if (sp.rest) n.explain.push(sp.rest);
    }
    if (!n.note) return;
    const lines = n.note.split('\n');
    let i = 0;
    for (; i < lines.length; i++) {
      const e = EXPLAIN_LINE_RE.exec(lines[i]);
      if (e) {
        if (e[1]?.trim()) n.explain.push(e[1].trim());
        continue;
      }
      if (RELATION_LINE_RE.test(lines[i])) {
        const list = relLines.get(n) ?? [];
        list.push(lines[i].trim());
        relLines.set(n, list);
        continue;
      }
      break;
    }
    if (i) n.note = trimBlankLines(lines.slice(i));
  });

  const doc: MindDoc = {
    frontmatter,
    preamble: trimBlankLines(preamble),
    roots,
    texts: textPairs.map((x) => x.box),
    groups,
    relations: [],
    settings: {
      ...defaultSettings(),
      ...defaults,
      ...(stored.layout === 'free' || stored.layout === 'horizontal' ? { layout: stored.layout } : {}),
      ...(typeof stored.theme === 'string' ? { theme: stored.theme } : {}),
      ...(typeof stored.branchBorders === 'boolean' ? { branchBorders: stored.branchBorders } : {}),
      ...readPalette(stored),
    },
  };

  const keys = pathKeys(doc);
  const byKey = new Map<string, MindNode>();
  walk(doc.roots, (n) => {
    byKey.set(keys.get(n.id)!, n);
  });
  for (const { raw, box } of textPairs) {
    const n = typeof raw.at === 'string' ? byKey.get(raw.at) : undefined;
    if (n) box.anchor = n.id;
    const sc = typeof raw.sc === 'string' ? byKey.get(raw.sc) : undefined;
    if (sc && !n) box.scope = sc.id;
  }
  if (relLines.size) doc.relations = readRelations(doc, relLines, byKey);

  if (stored.nodes) {
    for (const [key, meta] of Object.entries(stored.nodes)) {
      const n = byKey.get(key);
      if (!n || !meta) continue;
      if (typeof meta.x === 'number' && typeof meta.y === 'number') n.offset = { x: meta.x, y: meta.y };
      if (typeof meta.px === 'number' && typeof meta.py === 'number') n.pos = { x: meta.px, y: meta.py };
      if (meta.c) n.collapsed = true;
      if (typeof meta.col === 'string') n.color = meta.col;
      if (FONT_SIZES.includes(meta.fs as string)) n.size = meta.fs!;
      if (typeof meta.tc === 'string') n.textColor = meta.tc;
      if (typeof meta.bg === 'string') n.fill = meta.bg;
      n.alpha = cleanOpacity(meta.a);
      if (meta.sub) n.sub = true;
    }
  }

  return doc;
}

export interface SerializeOptions {
  /** Layout-Block am Dateiende weglassen (z. B. für die Zwischenablage). */
  omitSettings?: boolean;
}

export function serializeMarkdown(doc: MindDoc, options: SerializeOptions = {}): string {
  const out: string[] = [];
  const blank = () => {
    if (out.length && out[out.length - 1] !== '') out.push('');
  };
  const clean = (t: string) => t.replace(/\s*\n\s*/g, ' ');
  const box = (n: MindNode) => (n.checked === null ? '' : n.checked ? '[x] ' : '[ ] ');
  // Umrandungen: jedes Thema bekommt die Tags seiner Umrandungen ans Zeilenende
  const tagsOf = memberTags(doc);
  const relsOf = relationLines(doc);
  const points = (n: MindNode) => n.explain.map(clean).map((p) => p.trim()).filter(Boolean);
  const title = (n: MindNode) => {
    const t = clean(n.text);
    const tags = t.trim() ? (tagsOf.get(n.id) ?? []) : [];
    const ex = points(n);
    return t + (ex.length ? ` :: ${ex[0]}` : '') + tags.map((x) => ` #${x}`).join('');
  };
  // Zeilen direkt unter dem Thema: weitere Stichpunkte der Erklärung, Querverbindungen
  const extra = (n: MindNode) => [...points(n).slice(1).map((p) => `:: ${p}`), ...(relsOf.get(n.id) ?? [])];

  const writeGroup = (nodes: MindNode[], depth: number, headingsAllowed: boolean, indent: string) => {
    let seenHeading = false;
    let firstList = true;
    let ordinal = 1;
    for (const n of nodes) {
      // Nach einer Überschrift kann im Markdown kein Listeneintrag mehr auf
      // derselben Ebene folgen – er würde zum Kind der Überschrift. Deshalb
      // werden solche Geschwister ebenfalls Überschriften.
      const asHeading = headingsAllowed && depth < 6 && (n.kind === 'heading' || seenHeading);
      if (asHeading) {
        n.kind = 'heading';
        seenHeading = true;
        blank();
        out.push(`${'#'.repeat(depth + 1)} ${box(n)}${title(n)}`.trimEnd());
        out.push(...extra(n));
        if (n.note) {
          blank();
          out.push(...n.note.split('\n'));
        }
        blank();
        writeGroup(n.children, depth + 1, true, '');
      } else {
        n.kind = 'list';
        if (firstList && indent === '') blank();
        firstList = false;
        const marker = n.ordered ? `${ordinal++}.` : '-';
        out.push(`${indent}${marker} ${box(n)}${title(n)}`);
        for (const l of extra(n)) out.push(`${indent}\t${l}`);
        if (n.note) {
          for (const l of n.note.split('\n')) out.push(l === '' ? '' : `${indent}\t${l}`);
        }
        writeGroup(n.children, depth + 1, false, indent + '\t');
      }
    }
  };

  if (doc.frontmatter !== null) {
    out.push('---');
    if (doc.frontmatter !== '') out.push(...doc.frontmatter.split('\n'));
    out.push('---');
  }
  if (doc.preamble) {
    blank();
    out.push(...doc.preamble.split('\n'));
  }
  writeGroup(doc.roots, 0, true, '');

  if (!options.omitSettings) {
    const block = settingsBlock(doc);
    if (block) {
      blank();
      out.push(block);
    }
  }

  while (out.length && out[0] === '' && doc.frontmatter === null) out.shift();
  while (out.length && out[out.length - 1] === '') out.pop();
  return out.join('\n') + '\n';
}

/**
 * Querverbindungen aus den „→ …“-Zeilen. Das Ziel ist ein Pfad („A / B“) oder ein
 * eindeutiger Titel. Nicht auflösbare Zeilen bleiben als Notiz erhalten.
 */
function readRelations(doc: MindDoc, relLines: Map<MindNode, string[]>, byKey: Map<string, MindNode>): Relation[] {
  const byTitle = new Map<string, MindNode[]>();
  const byLower = new Map<string, MindNode[]>();
  walk(doc.roots, (n) => {
    const t = n.text.trim();
    if (!t) return;
    byTitle.set(t, [...(byTitle.get(t) ?? []), n]);
    byLower.set(t.toLowerCase(), [...(byLower.get(t.toLowerCase()) ?? []), n]);
  });
  const one = (list: MindNode[] | undefined) => (list?.length === 1 ? list[0] : undefined);
  const resolve = (ref: string) => {
    const r = ref.trim();
    return r ? (byKey.get(r) ?? one(byTitle.get(r)) ?? one(byLower.get(r.toLowerCase()))) : undefined;
  };
  const out: Relation[] = [];
  for (const [from, lines] of relLines) {
    const rest: string[] = [];
    for (const line of lines) {
      const body = RELATION_LINE_RE.exec(line)![1].trim();
      let to = resolve(body);
      let label = '';
      // „Beschriftung: Ziel“ – der Doppelpunkt kann auch im Ziel vorkommen
      for (let i = body.indexOf(': '); !to && i >= 0; i = body.indexOf(': ', i + 1)) {
        to = resolve(body.slice(i + 2));
        label = body.slice(0, i).trim();
      }
      if (to && to !== from && !out.some((r) => r.from === from.id && r.to === to.id)) {
        out.push(createRelation(from.id, to.id, label));
      } else if (!to || to === from) rest.push(line);
    }
    if (rest.length) from.note = [...rest, ...(from.note ? ['', from.note] : [])].join('\n');
  }
  return out;
}

/** „→ …“-Zeilen je Ausgangsthema. Ziel: Titel, wenn eindeutig, sonst der Pfad. */
function relationLines(doc: MindDoc): Map<string, string[]> {
  const out = new Map<string, string[]>();
  if (!doc.relations.length) return out;
  const keys = pathKeys(doc);
  const keySet = new Set(keys.values());
  const count = new Map<string, number>();
  const nodes = new Map<string, MindNode>();
  walk(doc.roots, (n) => {
    nodes.set(n.id, n);
    const t = n.text.trim();
    count.set(t, (count.get(t) ?? 0) + 1);
  });
  for (const r of doc.relations) {
    const from = nodes.get(r.from);
    const to = nodes.get(r.to);
    const title = to?.text.replace(/\s*\n\s*/g, ' ').trim();
    if (!from || !to || !title || from === to) continue;
    // eindeutiger Titel genügt – außer er sieht aus wie der Pfad eines anderen Themas
    const unique = count.get(to.text.trim()) === 1 && (!keySet.has(title) || keys.get(to.id) === title);
    const ref = unique ? title : keys.get(to.id)!;
    const label = r.label.replace(/\s+/g, ' ').trim();
    const list = out.get(r.from) ?? [];
    list.push(`→ ${label ? `${label}: ` : ''}${ref}`);
    out.set(r.from, list);
  }
  return out;
}

/** Tags je Thema bzw. Textbox (ID → Tags der Umrandungen, zu denen es gehört). */
function memberTags(doc: MindDoc): Map<string, string[]> {
  const tags = groupTags(doc.groups);
  const out = new Map<string, string[]>();
  for (const g of doc.groups) {
    for (const id of g.members) {
      const list = out.get(id) ?? [];
      list.push(tags.get(g.id)!);
      out.set(id, list);
    }
  }
  return out;
}

function settingsBlock(doc: MindDoc): string | null {
  const defaults = defaultSettings();
  const stored: StoredSettings = {};
  if (doc.settings.layout !== defaults.layout) stored.layout = doc.settings.layout;
  if (doc.settings.theme) stored.theme = doc.settings.theme;
  if (doc.settings.branchBorders) stored.branchBorders = true;
  if (doc.settings.palette?.length) {
    stored.palette = doc.settings.palette;
    if (doc.settings.paletteName) stored.paletteName = doc.settings.paletteName;
  }
  if (doc.settings.opacity !== null && doc.settings.opacity < 100) stored.opacity = doc.settings.opacity;

  const keys = pathKeys(doc);
  const nodes: Record<string, StoredNodeMeta> = {};
  walk(doc.roots, (n) => {
    const meta: StoredNodeMeta = {};
    if (n.offset && (n.offset.x || n.offset.y)) {
      meta.x = Math.round(n.offset.x);
      meta.y = Math.round(n.offset.y);
    }
    if (n.pos) {
      meta.px = Math.round(n.pos.x);
      meta.py = Math.round(n.pos.y);
    }
    if (n.collapsed && n.children.length) meta.c = 1;
    if (n.color) meta.col = n.color;
    if (n.size) meta.fs = n.size;
    if (n.textColor) meta.tc = n.textColor;
    if (n.fill) meta.bg = n.fill;
    if (n.alpha !== null) meta.a = n.alpha;
    if (n.sub) meta.sub = 1;
    if (Object.keys(meta).length) nodes[keys.get(n.id)!] = meta;
  });
  if (Object.keys(nodes).length) stored.nodes = nodes;
  const tagsOf = memberTags(doc);
  if (doc.texts.length) stored.texts = doc.texts.map((t) => writeText(t, keys, tagsOf.get(t.id) ?? []));

  // nur Umrandungen, die noch Themen (mit Text) oder Textboxen enthalten
  const tags = groupTags(doc.groups);
  const alive = new Set<string>(doc.texts.map((t) => t.id));
  walk(doc.roots, (n) => {
    if (n.text.trim()) alive.add(n.id);
  });
  const groups: StoredGroup[] = [];
  for (const g of doc.groups) {
    if (!g.members.some((id) => alive.has(id))) continue;
    const sg: StoredGroup = { tag: tags.get(g.id)! };
    if (g.title.trim() !== sg.tag) sg.title = g.title.trim();
    if (g.color) sg.col = g.color;
    if (g.fill) sg.bg = g.fill;
    if (g.alpha !== null) sg.a = g.alpha;
    groups.push(sg);
  }
  if (groups.length) stored.groups = groups;

  if (!Object.keys(stored).length) return null;
  // "%%" im Freitext würde den Obsidian-Kommentar vorzeitig beenden: als JSON-Escape schreiben
  const json = JSON.stringify(stored, null, 2).replace(/%%/g, '%\\u0025');
  return '%% mindmap:settings\n```json\n' + json + '\n```\n%%';
}

/** Eigene Palette und Deckkraft aus dem gespeicherten Block (ungültige Werte fallen weg). */
function readPalette(stored: StoredSettings): Partial<MapSettings> {
  const out: Partial<MapSettings> = {};
  const colors = cleanColors(stored.palette);
  if (colors.length) {
    out.palette = colors;
    if (typeof stored.paletteName === 'string' && stored.paletteName.trim()) out.paletteName = stored.paletteName.trim().slice(0, 60);
  }
  const opacity = cleanOpacity(stored.opacity);
  if (opacity !== null && opacity < 100) out.opacity = opacity;
  return out;
}

/** Ein Teilbaum als einfache Markdown-Liste (für Kopieren/Einfügen). */
export function subtreeToMarkdown(node: MindNode): string {
  const strip = (n: MindNode): MindNode => ({
    ...n,
    kind: 'list',
    collapsed: false,
    sub: false,
    color: null,
    offset: null,
    pos: null,
    children: n.children.map(strip),
  });
  return serializeMarkdown(
    { frontmatter: null, preamble: '', roots: [strip(node)], texts: [], groups: [], relations: [], settings: defaultSettings() },
    { omitSettings: true },
  );
}

/** Eingefügten Text in Themen umwandeln (Markdown oder einfache Zeilen). */
export function textToNodes(text: string): MindNode[] {
  const doc = parseMarkdown(text);
  if (doc.roots.length) return doc.roots;
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => createNode(l, 'list'));
}
