import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseMarkdown } from '../src/core/markdown.ts';
import { DEFAULT_LAYOUT, edgePath, layoutDoc } from '../src/core/layout.ts';

const opts = { ...DEFAULT_LAYOUT, palette: ['red', 'green', 'blue'], rootColor: 'black' };
const size = () => ({ w: 100, h: 30 });

test('Zweige werden links und rechts verteilt', () => {
  const doc = parseMarkdown('# R\n- A\n- B\n- C\n- D\n');
  const { boxes } = layoutDoc(doc, size, opts);
  const [a, b, c, d] = doc.roots[0].children.map((n) => boxes.get(n.id)!);
  assert.equal(a.side, 1);
  assert.equal(b.side, 1);
  assert.equal(c.side, -1);
  assert.equal(d.side, -1);
  assert.ok(a.y < b.y, 'rechts von oben nach unten');
  assert.ok(d.y < c.y, 'links im Uhrzeigersinn (unten nach oben)');
  assert.equal(a.color, 'red');
  assert.equal(b.color, 'green');
});

test('Kinder erben die Zweigfarbe, eigene Farbe überschreibt', () => {
  const doc = parseMarkdown('# R\n- A\n\t- A1\n- B\n\t- B1\n');
  doc.roots[0].children[1].color = '#123456';
  const { boxes } = layoutDoc(doc, size, opts);
  const [a, b] = doc.roots[0].children;
  assert.equal(boxes.get(a.children[0].id)!.color, 'red');
  assert.equal(boxes.get(b.children[0].id)!.color, '#123456');
});

test('eingeklappte Zweige sind unsichtbar', () => {
  const doc = parseMarkdown('# R\n- A\n\t- A1\n');
  doc.roots[0].children[0].collapsed = true;
  const { boxes } = layoutDoc(doc, size, opts);
  assert.equal(boxes.size, 2);
});

test('freies Layout verschiebt den ganzen Teilbaum', () => {
  const doc = parseMarkdown('# R\n- A\n\t- A1\n');
  const before = layoutDoc(doc, size, opts).boxes;
  doc.settings.layout = 'free';
  doc.roots[0].children[0].offset = { x: 50, y: 80 };
  const after = layoutDoc(doc, size, opts).boxes;
  const a1 = doc.roots[0].children[0].children[0].id;
  assert.equal(after.get(a1)!.x - before.get(a1)!.x, 50);
  assert.equal(after.get(a1)!.y - before.get(a1)!.y, 80);
});

test('mehrere Mindmaps überlappen nicht', () => {
  const doc = parseMarkdown('# Eins\n- a\n- b\n# Zwei\n- c\n');
  const { boxes } = layoutDoc(doc, size, opts);
  const one = boxes.get(doc.roots[0].id)!;
  const two = boxes.get(doc.roots[1].id)!;
  assert.ok(two.y - one.y >= 30 + opts.mapGap);
});

test('Verbindungslinien', () => {
  const doc = parseMarkdown('# R\n- A\n');
  const { boxes } = layoutDoc(doc, size, opts);
  const p = boxes.get(doc.roots[0].id)!;
  const c = boxes.get(doc.roots[0].children[0].id)!;
  assert.equal(edgePath(p, c, 'tapered', 2, false).filled, true);
  assert.match(edgePath(p, c, 'elbow', 2, false).d, /^M.* H.* V.* H/);
});

test('frei verschobene Themen gelten in jedem Layout', () => {
  const doc = parseMarkdown('# R\n- A\n\t- A1\n');
  const before = layoutDoc(doc, size, opts).boxes;
  const a = doc.roots[0].children[0];
  a.offset = { x: -400, y: 0 };
  const after = layoutDoc(doc, size, opts).boxes;
  assert.equal(after.get(a.id)!.x - before.get(a.id)!.x, -400);
  // A liegt jetzt links vom Hauptthema → A1 wächst nach links
  assert.equal(after.get(a.children[0].id)!.side, -1);
  assert.ok(after.get(a.children[0].id)!.x < after.get(a.id)!.x);
});
