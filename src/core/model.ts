// Datenmodell der Mindmap. Unabhängig von Obsidian, damit der Kern auch in
// einer eigenständigen App (z. B. Tauri) oder im Browser laufen kann.

export type NodeKind = 'heading' | 'list';
export type LayoutMode = 'horizontal' | 'free';
/** Schriftgröße: null = Standard der Ebene. */
export type FontSize = 's' | 'l' | 'xl';
export type TextAlign = 'left' | 'center' | 'right';
/** Darstellung einer freien Textbox. */
export type BoxStyle = 'sticky' | 'outline' | 'plain';

/** Vergrößerungsfaktor je Schriftgröße. */
export const FONT_SCALE: Record<FontSize, number> = { s: 0.85, l: 1.25, xl: 1.6 };

export interface Point {
  x: number;
  y: number;
}

export interface MindNode {
  id: string;
  text: string;
  /** Wie der Knoten im Markdown steht: als Überschrift oder Listeneintrag. */
  kind: NodeKind;
  /** Nummerierte Liste (1. 2. 3.) statt Spiegelstrich. */
  ordered: boolean;
  /** null = keine Checkbox, sonst erledigt/offen. */
  checked: boolean | null;
  /** Freitext unter der Überschrift bzw. eingerückt unter dem Listeneintrag. */
  note: string;
  children: MindNode[];
  collapsed: boolean;
  /** Eigene Farbe (überschreibt die Zweigfarbe für den ganzen Teilbaum). */
  color: string | null;
  /** Freies Layout: Verschiebung gegenüber der automatischen Position. */
  offset: Point | null;
  /** Nur Hauptthemen: feste Position auf der Seite. */
  pos: Point | null;
  /** Eigene Schriftgröße (null = Standard der Ebene). */
  size: FontSize | null;
  /** Eigene Textfarbe (null = aus der Stilvorlage). */
  textColor: string | null;
  /** Eigene Hintergrundfarbe (null = aus der Stilvorlage). */
  fill: string | null;
  /** Eigene Deckkraft des Hintergrunds in Prozent (null = Einstellung der Mindmap). */
  alpha: number | null;
  /**
   * Erklärung zum Begriff (Stichpunkte). Im Markdown „Begriff :: Erklärung“,
   * weitere Stichpunkte als eingerückte Zeilen „:: …“ darunter.
   */
  explain: string[];
  /**
   * Kern einer Sub-Mindmap: die Unterthemen bilden eine eigene Detail-Mindmap,
   * die in der übergeordneten Mindmap ausgeblendet ist.
   */
  sub: boolean;
}

/**
 * Querverbindung zwischen zwei beliebigen Themen, z. B. „verursacht“. Im Markdown
 * eine Zeile „→ verursacht: Ziel“ unter dem Ausgangsthema.
 */
export interface Relation {
  id: string;
  /** Ausgangsthema (ID) */
  from: string;
  /** Zielthema (ID) */
  to: string;
  /** Beschriftung, z. B. „verursacht“ (leer = ohne) */
  label: string;
}

/**
 * Freie Textbox für Bemerkungen: steht unabhängig von den Themen auf der Seite,
 * enthält mehrzeiligen Markdown-Text.
 */
export interface TextBox {
  id: string;
  /** Markdown, mehrzeilig */
  text: string;
  /** linke obere Ecke auf der Seite */
  x: number;
  y: number;
  /** Breite; die Höhe ergibt sich aus dem Text */
  w: number;
  style: BoxStyle;
  /** Farbe der Box (null = aus der Stilvorlage) */
  color: string | null;
  size: FontSize | null;
  textColor: string | null;
  align: TextAlign;
  /** Eigene Hintergrundfarbe (null = aus der Farbe der Box abgeleitet) */
  fill: string | null;
  /** Eigene Deckkraft des Hintergrunds in Prozent (null = Einstellung der Mindmap) */
  alpha: number | null;
  /**
   * Thema, an das die Textbox angeheftet ist (ID), oder null. Angeheftet gelten
   * x/y relativ zum Mittelpunkt dieses Themas: die Box wandert mit ihm mit.
   */
  anchor: string | null;
  /**
   * Sub-Mindmap, in der eine freie Textbox steht (ID ihres Kernthemas), oder
   * null = oberste Ebene. Angeheftete Boxen folgen ihrem Thema.
   */
  scope: string | null;
}

/**
 * Umrandung: fasst ausgewählte Themen und Textboxen optisch zusammen. Im Markdown
 * bekommt jedes Thema der Umrandung ein Tag (#Titel) – so entsteht dort dieselbe
 * thematische Zuordnung.
 */
export interface Group {
  id: string;
  title: string;
  /** IDs der Themen und Textboxen */
  members: string[];
  /** Rahmenfarbe (null = neutral) */
  color: string | null;
  /** Hintergrundfarbe (null = Rahmenfarbe) */
  fill: string | null;
  /** Deckkraft des Hintergrunds in Prozent (null = Standard, zart) */
  alpha: number | null;
}

export interface MapSettings {
  layout: LayoutMode;
  /** null = Standard-Stil aus den Plugin-Einstellungen. */
  theme: string | null;
  branchBorders: boolean;
  /** Eigene Zweigfarben (Kopie aus dem Paletten-Manager); null = Farben der Stilvorlage. */
  palette: string[] | null;
  /** Name der eigenen Palette (nur zur Anzeige). */
  paletteName: string | null;
  /** Deckkraft der Hintergründe von Themen und Textboxen in Prozent; null = 100. */
  opacity: number | null;
}

export interface MindDoc {
  /** Inhalt des YAML-Frontmatters ohne die ----Zeilen, oder null. */
  frontmatter: string | null;
  /** Text vor dem ersten Thema (bleibt unverändert erhalten). */
  preamble: string;
  roots: MindNode[];
  /** Freie Textboxen */
  texts: TextBox[];
  /** Umrandungen */
  groups: Group[];
  /** Querverbindungen */
  relations: Relation[];
  settings: MapSettings;
}

export interface NodeRef {
  node: MindNode;
  parent: MindNode | null;
  siblings: MindNode[];
  index: number;
  depth: number;
}

let counter = 0;
export function newId(): string {
  counter++;
  return 'n' + counter.toString(36) + Math.random().toString(36).slice(2, 6);
}

export function createNode(text = '', kind: NodeKind = 'list'): MindNode {
  return {
    id: newId(),
    text,
    kind,
    ordered: false,
    checked: null,
    note: '',
    children: [],
    collapsed: false,
    color: null,
    offset: null,
    pos: null,
    size: null,
    textColor: null,
    fill: null,
    alpha: null,
    explain: [],
    sub: false,
  };
}

export function createRelation(from: string, to: string, label = ''): Relation {
  return { id: 'r' + newId(), from, to, label };
}

/**
 * „Begriff :: Erklärung“ aufteilen. `::` zählt nur mit Leerraum (oder Zeilenende)
 * dahinter und nicht in `Code`, damit z. B. „std::vector“ ein Titel bleibt.
 * null = keine Erklärung.
 */
export function splitExplain(line: string): { text: string; rest: string } | null {
  let code = false;
  for (let i = 0; i < line.length - 1; i++) {
    const ch = line[i];
    if (ch === '`') code = !code;
    else if (!code && ch === ':' && line[i + 1] === ':' && line[i - 1] !== ':' && (i + 2 === line.length || /\s/.test(line[i + 2]))) {
      const text = line.slice(0, i).trim();
      return text ? { text, rest: line.slice(i + 2).trim() } : null;
    }
  }
  return null;
}

export function createTextBox(x: number, y: number, text = ''): TextBox {
  return {
    id: 't' + newId(),
    text,
    x,
    y,
    w: 220,
    style: 'sticky',
    color: null,
    size: null,
    textColor: null,
    align: 'left',
    fill: null,
    alpha: null,
    anchor: null,
    scope: null,
  };
}

export function createGroup(title: string, members: string[]): Group {
  return { id: 'g' + newId(), title, members, color: null, fill: null, alpha: null };
}

/**
 * Tag einer Umrandung aus ihrem Titel: Leerzeichen und / werden zu -, andere
 * Sonderzeichen fallen weg. Reine Zahlen sind in Obsidian keine Tags.
 */
export function tagFromTitle(title: string): string {
  let s = title
    .normalize('NFC')
    .trim()
    .replace(/^#+/, '')
    .replace(/[\s/]+/g, '-')
    .replace(/[^\p{L}\p{N}_-]/gu, '')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!s) s = 'Gruppe';
  if (/^\d+$/.test(s)) s = 'Gruppe-' + s;
  return s;
}

/** Eindeutige Tags aller Umrandungen (Groß-/Kleinschreibung zählt in Obsidian nicht). */
export function groupTags(groups: Group[]): Map<string, string> {
  const used = new Set<string>();
  const out = new Map<string, string>();
  for (const g of groups) {
    const base = tagFromTitle(g.title);
    let tag = base;
    for (let i = 2; used.has(tag.toLowerCase()); i++) tag = `${base}-${i}`;
    used.add(tag.toLowerCase());
    out.set(g.id, tag);
  }
  return out;
}

export function defaultSettings(): MapSettings {
  return { layout: 'horizontal', theme: null, branchBorders: false, palette: null, paletteName: null, opacity: null };
}

export function emptyDoc(): MindDoc {
  return { frontmatter: null, preamble: '', roots: [], texts: [], groups: [], relations: [], settings: defaultSettings() };
}

export function walk(
  nodes: MindNode[],
  fn: (node: MindNode, parent: MindNode | null, depth: number) => void | false,
  parent: MindNode | null = null,
  depth = 0,
): void {
  for (const n of nodes) {
    if (fn(n, parent, depth) === false) continue;
    walk(n.children, fn, n, depth + 1);
  }
}

export function findNode(doc: MindDoc, id: string): NodeRef | null {
  const search = (list: MindNode[], parent: MindNode | null, depth: number): NodeRef | null => {
    for (let i = 0; i < list.length; i++) {
      const n = list[i];
      if (n.id === id) return { node: n, parent, siblings: list, index: i, depth };
      const r = search(n.children, n, depth + 1);
      if (r) return r;
    }
    return null;
  };
  return search(doc.roots, null, 0);
}

/** true, wenn `inner` im Teilbaum von `outer` liegt (oder derselbe Knoten ist). */
export function contains(outer: MindNode, inner: MindNode): boolean {
  if (outer === inner) return true;
  return outer.children.some((c) => contains(c, inner));
}

export function removeNode(doc: MindDoc, id: string): NodeRef | null {
  const ref = findNode(doc, id);
  if (ref) ref.siblings.splice(ref.index, 1);
  return ref;
}

export function setKindDeep(node: MindNode, kind: NodeKind): void {
  node.kind = kind;
  for (const c of node.children) setKindDeep(c, kind);
}

export function countDescendants(node: MindNode): number {
  return node.children.reduce((sum, c) => sum + 1 + countDescendants(c), 0);
}

export function cloneTree(node: MindNode, freshIds = true): MindNode {
  return {
    ...node,
    id: freshIds ? newId() : node.id,
    offset: node.offset ? { ...node.offset } : null,
    pos: node.pos ? { ...node.pos } : null,
    explain: [...node.explain],
    children: node.children.map((c) => cloneTree(c, freshIds)),
  };
}

/**
 * Stabiler Schlüssel je Knoten aus dem Pfad der Titel ("Projekt / Ziele / Q1").
 * Damit werden Positionen, Farben und eingeklappte Zweige im Markdown gespeichert,
 * ohne IDs in den Text schreiben zu müssen.
 */
export function pathKeys(doc: MindDoc): Map<string, string> {
  const keys = new Map<string, string>();
  const visit = (list: MindNode[], prefix: string) => {
    const seen = new Map<string, number>();
    for (const n of list) {
      const title = n.text.trim();
      const count = (seen.get(title) ?? 0) + 1;
      seen.set(title, count);
      const own = count > 1 ? `${title} #${count}` : title;
      const key = prefix ? `${prefix} / ${own}` : own;
      keys.set(n.id, key);
      visit(n.children, key);
    }
  };
  visit(doc.roots, '');
  return keys;
}
