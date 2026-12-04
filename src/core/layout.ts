// Layout: automatische horizontale Anordnung (SimpleMind-Standard: Zweige
// links und rechts vom Hauptthema, ausbalanciert). Jedes Thema lässt sich
// zusätzlich frei verschieben: die Verschiebung (offset) gilt relativ zur
// automatischen Position und nimmt den ganzen Teilbaum mit. Hauptthemen mit
// fester Position (pos) stehen dort, wo man sie hingezogen hat.

import type { MindDoc, MindNode } from './model.ts';

export interface Size {
  w: number;
  h: number;
}

export interface Box {
  id: string;
  /** Mittelpunkt */
  x: number;
  y: number;
  w: number;
  h: number;
  depth: number;
  /** 1 = rechts vom Elternthema, -1 = links */
  side: 1 | -1;
  color: string;
  parentId: string | null;
  /** Hauptzweig (Kind des Hauptthemas), zu dem der Knoten gehört */
  branchId: string | null;
  rootId: string;
}

export interface LayoutOptions {
  palette: string[];
  rootColor: string;
  /** Abstand Hauptthema → erste Ebene */
  rootGap: number;
  /** Abstand zwischen tieferen Ebenen */
  hGap: number;
  /** vertikaler Abstand zwischen Geschwistern */
  vGap: number;
  /** Abstand zwischen mehreren Mindmaps auf einer Seite */
  mapGap: number;
  /**
   * Zeigt ein Thema seine Unterthemen nicht? Standard: eingeklappt. Der Editor
   * blendet so auch die Unterthemen von Sub-Mindmaps aus.
   */
  closed?: (n: MindNode) => boolean;
}

export interface LayoutResult {
  boxes: Map<string, Box>;
  /** sichtbare Knoten in Zeichenreihenfolge */
  order: string[];
  bounds: { minX: number; minY: number; maxX: number; maxY: number };
}

export const DEFAULT_LAYOUT: Omit<LayoutOptions, 'palette' | 'rootColor'> = {
  rootGap: 64,
  hGap: 40,
  vGap: 12,
  mapGap: 90,
};

export function visibleChildren(n: MindNode, closed?: (n: MindNode) => boolean): MindNode[] {
  return (closed ? closed(n) : n.collapsed) ? [] : n.children;
}

export function layoutDoc(doc: MindDoc, size: (id: string) => Size, opts: LayoutOptions): LayoutResult {
  const boxes = new Map<string, Box>();
  const order: string[] = [];
  const heights = new Map<string, number>();

  const subH = (n: MindNode): number => {
    const cached = heights.get(n.id);
    if (cached !== undefined) return cached;
    const kids = visibleChildren(n, opts.closed);
    const own = size(n.id).h;
    const sum = kids.reduce((a, k) => a + subH(k), 0) + opts.vGap * Math.max(0, kids.length - 1);
    const h = Math.max(own, sum);
    heights.set(n.id, h);
    return h;
  };

  const place = (
    n: MindNode,
    cx: number,
    cy: number,
    side: 1 | -1,
    depth: number,
    color: string,
    parentId: string,
    branchId: string,
    rootId: string,
    parentX: number,
  ) => {
    if (n.offset) {
      cx += n.offset.x;
      cy += n.offset.y;
      // auf die andere Seite gezogen: Unterthemen wachsen in die neue Richtung
      side = cx >= parentX ? 1 : -1;
    }
    const s = size(n.id);
    boxes.set(n.id, { id: n.id, x: cx, y: cy, w: s.w, h: s.h, depth, side, color, parentId, branchId, rootId });
    order.push(n.id);
    placeChildren(n, visibleChildren(n, opts.closed), cx, cy, s.w, side, depth + 1, color, branchId, rootId, opts.hGap);
  };

  const placeChildren = (
    parent: MindNode,
    kids: MindNode[],
    cx: number,
    cy: number,
    parentW: number,
    side: 1 | -1,
    depth: number,
    inherited: string | null,
    branchId: string | null,
    rootId: string,
    gap: number,
  ) => {
    if (!kids.length) return;
    const total = kids.reduce((a, k) => a + subH(k), 0) + opts.vGap * (kids.length - 1);
    let y = cy - total / 2;
    for (const k of kids) {
      const h = subH(k);
      const kw = size(k.id).w;
      const kx = cx + side * (parentW / 2 + gap + kw / 2);
      const color = k.color ?? inherited ?? opts.palette[parent.children.indexOf(k) % opts.palette.length];
      place(k, kx, y + h / 2, side, depth, color, parent.id, branchId ?? k.id, rootId, cx);
      y += h + opts.vGap;
    }
  };

  let cursorY = 0;
  let first = true;
  for (const root of doc.roots) {
    const s = size(root.id);
    const kids = visibleChildren(root, opts.closed);
    // rechts zuerst, dann links – Aufteilung nach Höhe möglichst ausgewogen
    const hs = kids.map(subH);
    const total = hs.reduce((a, b) => a + b, 0);
    let split = kids.length;
    let best = Infinity;
    let acc = 0;
    for (let k = 1; k <= kids.length; k++) {
      acc += hs[k - 1];
      const diff = Math.abs(2 * acc - total);
      if (diff < best - 0.5) {
        best = diff;
        split = k;
      }
    }
    const right = kids.slice(0, split);
    const left = kids.slice(split).reverse();
    const sideH = (list: MindNode[]) =>
      list.reduce((a, k) => a + subH(k), 0) + opts.vGap * Math.max(0, list.length - 1);
    const mapH = Math.max(s.h, sideH(right), sideH(left));

    let cx: number;
    let cy: number;
    if (root.pos) {
      cx = root.pos.x;
      cy = root.pos.y;
    } else {
      if (first) cursorY = -mapH / 2;
      cx = 0;
      cy = cursorY + mapH / 2;
      cursorY += mapH + opts.mapGap;
      first = false;
    }

    const rootColor = root.color ?? opts.rootColor;
    boxes.set(root.id, {
      id: root.id, x: cx, y: cy, w: s.w, h: s.h, depth: 0, side: 1, color: rootColor, parentId: null, branchId: null, rootId: root.id,
    });
    order.push(root.id);
    placeChildren(root, right, cx, cy, s.w, 1, 1, null, null, root.id, opts.rootGap);
    placeChildren(root, left, cx, cy, s.w, -1, 1, null, null, root.id, opts.rootGap);
  }

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const b of boxes.values()) {
    minX = Math.min(minX, b.x - b.w / 2);
    maxX = Math.max(maxX, b.x + b.w / 2);
    minY = Math.min(minY, b.y - b.h / 2);
    maxY = Math.max(maxY, b.y + b.h / 2);
  }
  if (!boxes.size) minX = minY = maxX = maxY = 0;
  return { boxes, order, bounds: { minX, minY, maxX, maxY } };
}

export interface EdgeGeometry {
  d: string;
  filled: boolean;
  width: number;
}

/** Pfad der Verbindungslinie zwischen Eltern- und Kindthema. */
export function edgePath(
  p: Box,
  c: Box,
  line: 'tapered' | 'curve' | 'elbow' | 'straight',
  baseWidth: number,
  underline: boolean,
  /** Linien am Rand des Hauptthemas beginnen lassen (durchscheinende Hintergründe) */
  rootEdge = false,
): EdgeGeometry {
  const side = c.x >= p.x ? 1 : -1;
  const fromRoot = p.depth === 0;
  const sx = fromRoot && !rootEdge ? p.x : p.x + (side * p.w) / 2;
  const sy = fromRoot || !underline ? p.y : p.y + p.h / 2;
  const ex = c.x - (side * c.w) / 2;
  const ey = underline && c.depth > 0 ? c.y + c.h / 2 : c.y;
  const dx = ex - sx;
  const r = (v: number) => Math.round(v * 10) / 10;

  if (line === 'tapered') {
    // Kurve abtasten und senkrecht zur Laufrichtung verbreitern, damit die
    // Linie auch bei steilen Verläufen (frei verschobene Themen) gleich kräftig bleibt
    const w0 = fromRoot ? baseWidth * 4 : baseWidth * 1.6;
    const w1 = fromRoot ? baseWidth * 1.3 : baseWidth * 0.7;
    const c1x = sx + dx * 0.5;
    const c2x = ex - dx * 0.5;
    const N = 24;
    const left: string[] = [];
    const right: string[] = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const u = 1 - t;
      const x = u * u * u * sx + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * ex;
      const y = u * u * u * sy + 3 * u * u * t * sy + 3 * u * t * t * ey + t * t * t * ey;
      let tx = 3 * u * u * (c1x - sx) + 6 * u * t * (c2x - c1x) + 3 * t * t * (ex - c2x);
      let ty = 6 * u * t * (ey - sy);
      const len = Math.hypot(tx, ty) || 1;
      tx /= len;
      ty /= len;
      if (!Math.hypot(tx, ty)) tx = 1;
      const hw = (w0 + (w1 - w0) * t) / 2;
      left.push(`${r(x + ty * hw)},${r(y - tx * hw)}`);
      right.push(`${r(x - ty * hw)},${r(y + tx * hw)}`);
    }
    const d = `M${left.join(' L')} L${right.reverse().join(' L')} Z`;
    return { d, filled: true, width: 0 };
  }
  const width = fromRoot ? baseWidth * 1.5 : baseWidth;
  if (line === 'curve') {
    return { d: `M${r(sx)},${r(sy)} C${r(sx + dx * 0.5)},${r(sy)} ${r(ex - dx * 0.5)},${r(ey)} ${r(ex)},${r(ey)}`, filled: false, width };
  }
  if (line === 'elbow') {
    const mx = sx + dx / 2;
    return { d: `M${r(sx)},${r(sy)} H${r(mx)} V${r(ey)} H${r(ex)}`, filled: false, width };
  }
  return { d: `M${r(sx)},${r(sy)} L${r(ex)},${r(ey)}`, filled: false, width };
}
