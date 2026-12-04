import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseMarkdown, serializeMarkdown, subtreeToMarkdown, textToNodes } from '../src/core/markdown.ts';
import { createGroup, createNode, createRelation, createTextBox, splitExplain, tagFromTitle, type MindNode } from '../src/core/model.ts';

const titles = (nodes: MindNode[]): unknown =>
  nodes.map((n) => (n.children.length ? [n.text, titles(n.children)] : n.text));

test('Überschriften und Listen werden zu einem Baum', () => {
  const doc = parseMarkdown(`# Projekt

## Ziele
- Umsatz
\t- Q1
\t- Q2
- Kunden

## Team
1. Anna
2. Ben
`);
  assert.deepEqual(titles(doc.roots), [
    ['Projekt', [['Ziele', [['Umsatz', ['Q1', 'Q2']], 'Kunden']], ['Team', ['Anna', 'Ben']]]],
  ]);
  assert.equal(doc.roots[0].children[1].children[0].ordered, true);
});

test('kanonisches Markdown bleibt beim Hin- und Rückweg unverändert', () => {
  const md = `---
tags: [demo]
mindmap-plugin: basic
---

Einleitung vor der Mindmap.

# Projekt

Eine Notiz zum Projekt.

Zweiter Absatz.

## Ziele

- [ ] Umsatz steigern
\t- [x] Q1 **erledigt**
\t\tNotiz zu Q1
\t- Q2 mit [[Wikilink|Alias]]
- Kunden

## Team

1. Anna
2. Ben

# Zweite Mindmap

- Idee
`;
  const out = serializeMarkdown(parseMarkdown(md));
  assert.equal(out, md);
});

test('Checkboxen, Notizen und Frontmatter', () => {
  const doc = parseMarkdown(md`---\na: 1\n---\n# R\n- [x] fertig\n  mit Notiz\n- [ ] offen\n`);
  assert.equal(doc.frontmatter, 'a: 1');
  const [done, open] = doc.roots[0].children;
  assert.equal(done.checked, true);
  assert.equal(done.note, 'mit Notiz');
  assert.equal(open.checked, false);
});

test('Code-Blöcke werden nicht als Themen gelesen', () => {
  const doc = parseMarkdown('# R\n\n```\n# kein Thema\n- auch nicht\n```\n\n- echt\n');
  assert.deepEqual(titles(doc.roots), [['R', ['echt']]]);
  assert.match(doc.roots[0].note, /# kein Thema/);
});

test('Layout-Daten überleben den Rückweg', () => {
  const doc = parseMarkdown('# R\n- A\n\t- A1\n- B\n');
  const [a, b] = doc.roots[0].children;
  a.collapsed = true;
  b.color = '#ff0000';
  b.offset = { x: 10, y: -20 };
  doc.roots[0].pos = { x: 100, y: 50 };
  doc.settings.layout = 'free';
  doc.settings.theme = 'night';
  const out = serializeMarkdown(doc);
  assert.match(out, /%% mindmap:settings/);
  const again = parseMarkdown(out);
  const [a2, b2] = again.roots[0].children;
  assert.equal(a2.collapsed, true);
  assert.equal(b2.color, '#ff0000');
  assert.deepEqual(b2.offset, { x: 10, y: -20 });
  assert.deepEqual(again.roots[0].pos, { x: 100, y: 50 });
  assert.equal(again.settings.layout, 'free');
  assert.equal(again.settings.theme, 'night');
  assert.equal(serializeMarkdown(again), out);
});

test('ohne Layout-Daten wird kein Einstellungsblock geschrieben', () => {
  const out = serializeMarkdown(parseMarkdown('# R\n- A\n'));
  assert.equal(out, '# R\n\n- A\n');
});

test('Listeneintrag nach Überschrift-Geschwister wird zur Überschrift', () => {
  const doc = parseMarkdown('# R\n\n## A\n');
  const b = createNode('B', 'list');
  doc.roots[0].children.push(b);
  const out = serializeMarkdown(doc);
  assert.equal(out, '# R\n\n## A\n\n## B\n');
  assert.deepEqual(titles(parseMarkdown(out).roots), [['R', ['A', 'B']]]);
});

test('Überschrift unter Listeneintrag wird zur Liste', () => {
  const doc = parseMarkdown('# R\n- A\n');
  doc.roots[0].children[0].children.push(createNode('H', 'heading'));
  assert.equal(serializeMarkdown(doc), '# R\n\n- A\n\t- H\n');
});

test('mehrere Mindmaps auf einer Seite', () => {
  const doc = parseMarkdown('# Eins\n- a\n# Zwei\n- b\n');
  assert.equal(doc.roots.length, 2);
});

test('Teilbaum als Liste kopieren und wieder einfügen', () => {
  const doc = parseMarkdown('# R\n## A\n- x\n\t- y\n');
  const md = subtreeToMarkdown(doc.roots[0].children[0]);
  assert.equal(md, '- A\n\t- x\n\t\t- y\n');
  assert.deepEqual(titles(textToNodes(md)), [['A', [['x', ['y']]]]]);
  assert.deepEqual(titles(textToNodes('Zeile 1\nZeile 2')), ['Zeile 1', 'Zeile 2']);
});

test('Windows-Zeilenenden und leere Datei', () => {
  assert.equal(parseMarkdown('').roots.length, 0);
  assert.deepEqual(titles(parseMarkdown('# A\r\n- b\r\n').roots), [['A', ['b']]]);
});

function md(strings: TemplateStringsArray): string {
  return strings.raw.join('').replace(/\\n/g, '\n');
}

test('Textboxen und Textformat überleben den Rückweg', () => {
  const doc = parseMarkdown('# Projekt\n\n## Ziele\n');
  doc.roots[0].children[0].size = 'xl';
  doc.roots[0].children[0].textColor = '#C62F3A';
  doc.texts.push({
    id: 't1', text: '**Wichtig:** bis Freitag\n\n- Punkt A\n- 100 %% sicher', x: 120.4, y: -80, w: 240,
    style: 'outline', color: '#22A6B3', size: 'l', textColor: null, align: 'center', fill: null, alpha: null, anchor: null, scope: null,
  });
  doc.texts.push({
    id: 't2', text: 'Zweite', x: 0, y: 0, w: 220, style: 'sticky', color: null, size: null, textColor: null, align: 'left',
    fill: null, alpha: null, anchor: null, scope: null,
  });
  const md = serializeMarkdown(doc);
  // "%%" im Text darf den Obsidian-Kommentar nicht beenden
  assert.equal(md.match(/%%/g)!.length, 2);
  const back = parseMarkdown(md);
  assert.equal(back.roots[0].children[0].size, 'xl');
  assert.equal(back.roots[0].children[0].textColor, '#C62F3A');
  assert.equal(back.texts.length, 2);
  const [a, b] = back.texts;
  assert.equal(a.text, '**Wichtig:** bis Freitag\n\n- Punkt A\n- 100 %% sicher');
  assert.deepEqual([a.x, a.y, a.w, a.style, a.color, a.size, a.align], [120, -80, 240, 'outline', '#22A6B3', 'l', 'center']);
  assert.deepEqual([b.style, b.color, b.size, b.align], ['sticky', null, null, 'left']);
  assert.equal(serializeMarkdown(back), md);
});

test('ungültige Textbox-Daten werden ignoriert', () => {
  const md = '# A\n\n%% mindmap:settings\n```json\n{"texts":[{"x":1},{"text":"ok","x":5,"y":6,"w":-3,"st":"x","fs":"huge"}]}\n```\n%%\n';
  const doc = parseMarkdown(md);
  assert.equal(doc.texts.length, 1);
  assert.deepEqual([doc.texts[0].text, doc.texts[0].w, doc.texts[0].style, doc.texts[0].size], ['ok', 220, 'sticky', null]);
});

test('eigene Farbpalette und Deckkraft werden in der Mindmap gespeichert', () => {
  const doc = parseMarkdown('# A\n\n## B\n');
  doc.settings.palette = ['#112233', '#AABBCC'];
  doc.settings.paletteName = 'Firma';
  doc.settings.opacity = 60;
  const out = serializeMarkdown(doc);
  const again = parseMarkdown(out);
  assert.deepEqual(again.settings.palette, ['#112233', '#AABBCC']);
  assert.equal(again.settings.paletteName, 'Firma');
  assert.equal(again.settings.opacity, 60);
  assert.equal(serializeMarkdown(again), out);
});

test('ungültige Paletten- und Deckkraftwerte werden verworfen', () => {
  const md = '# A\n\n%% mindmap:settings\n```json\n{"palette":["red","#12345","#abcdef"],"opacity":250}\n```\n%%\n';
  const doc = parseMarkdown(md);
  assert.deepEqual(doc.settings.palette, ['#ABCDEF']);
  assert.equal(doc.settings.opacity, null); // 250 → 100 = deckend = Standard
  const none = parseMarkdown('# A\n\n%% mindmap:settings\n```json\n{"palette":[1,2],"opacity":"x"}\n```\n%%\n');
  assert.equal(none.settings.palette, null);
  assert.equal(none.settings.opacity, null);
});

test('volle Deckkraft und Stilvorlagen-Farben erzeugen keinen Einstellungsblock', () => {
  const doc = parseMarkdown('# A\n');
  doc.settings.opacity = 100;
  assert.doesNotMatch(serializeMarkdown(doc), /mindmap:settings/);
});

test('Hintergrundfarbe und Deckkraft je Element überleben den Rückweg', () => {
  const doc = parseMarkdown('# Projekt\n\n## Ziele\n');
  const ziele = doc.roots[0].children[0];
  ziele.fill = '#FFF3BF';
  ziele.alpha = 40;
  ziele.color = '#E8505B';
  const box = createTextBox(10, 20, 'Notiz');
  box.fill = '#D0EBFF';
  box.alpha = 0;
  doc.texts.push(box);
  const back = parseMarkdown(serializeMarkdown(doc));
  const z = back.roots[0].children[0];
  assert.equal(z.fill, '#FFF3BF');
  assert.equal(z.alpha, 40);
  assert.equal(z.color, '#E8505B');
  assert.equal(back.texts[0].fill, '#D0EBFF');
  assert.equal(back.texts[0].alpha, 0);
  // ohne eigene Werte bleibt alles beim Standard
  assert.equal(back.roots[0].fill, null);
  assert.equal(back.roots[0].alpha, null);
});

test('angeheftete Textbox merkt sich ihr Thema über den Titelpfad', () => {
  const doc = parseMarkdown('# Projekt\n\n## Ziele\n\n## Team\n');
  const team = doc.roots[0].children[1];
  const box = createTextBox(40, -60, 'gehört zum Team');
  box.anchor = team.id;
  doc.texts.push(box);
  const md = serializeMarkdown(doc);
  assert.match(md, /"at": "Projekt \/ Team"/);
  const back = parseMarkdown(md);
  assert.equal(back.texts[0].anchor, back.roots[0].children[1].id);
  assert.equal(back.texts[0].x, 40);
  // verschwundenes Thema: Box bleibt, aber frei
  const gone = parseMarkdown(md.replace('## Team', '## Mannschaft'));
  assert.equal(gone.texts[0].anchor, null);
});

test('Umrandung schreibt Tags ins Markdown und liest sie wieder', () => {
  const doc = parseMarkdown('# Projekt\n\n## Ziele\n- Umsatz\n- Kunden\n\n## Team\n');
  const [ziele, team] = doc.roots[0].children;
  const box = createTextBox(0, 0, 'Bemerkung');
  doc.texts.push(box);
  const g = createGroup('Q1 Fokus', [ziele.children[0].id, team.id, box.id]);
  g.color = '#4A69BD';
  doc.groups.push(g);
  const md = serializeMarkdown(doc);
  assert.match(md, /^- Umsatz #Q1-Fokus$/m);
  assert.match(md, /^## Team #Q1-Fokus$/m);
  assert.match(md, /^- Kunden$/m);
  const back = parseMarkdown(md);
  assert.equal(back.groups.length, 1);
  const bg = back.groups[0];
  assert.equal(bg.title, 'Q1 Fokus');
  assert.equal(bg.color, '#4A69BD');
  const [bz, bt] = back.roots[0].children;
  assert.equal(bz.children[0].text, 'Umsatz');
  assert.equal(bt.text, 'Team');
  assert.deepEqual(new Set(bg.members), new Set([bz.children[0].id, bt.id, back.texts[0].id]));
  // Hin und zurück bleibt das Markdown gleich
  assert.equal(serializeMarkdown(back), md);
  // Tag im Markdown von Hand ergänzt: Thema gehört dann auch dazu
  const more = parseMarkdown(md.replace('- Kunden', '- Kunden #q1-fokus'));
  assert.equal(more.groups[0].members.length, 4);
  // fremde Tags bleiben normaler Text
  const other = parseMarkdown(md.replace('- Kunden', '- Kunden #wichtig'));
  assert.equal(other.roots[0].children[0].children[1].text, 'Kunden #wichtig');
});

test('Tag aus dem Titel einer Umrandung', () => {
  assert.equal(tagFromTitle('Marketing & Vertrieb'), 'Marketing-Vertrieb');
  assert.equal(tagFromTitle('Q1/Q2 Ziele'), 'Q1-Q2-Ziele');
  assert.equal(tagFromTitle('2025'), 'Gruppe-2025');
  assert.equal(tagFromTitle('  '), 'Gruppe');
  assert.equal(tagFromTitle('Größe'), 'Größe');
});

test('Begriff :: Erklärung mit mehreren Stichpunkten', () => {
  const md = `# Biologie

## Osmose :: Diffusion von Wasser
:: durch eine halbdurchlässige Membran

Notiz bleibt Notiz.

- Zelle :: kleinste Einheit des Lebens
\t- Mitochondrium :: Kraftwerk der Zelle
\t\t:: erzeugt ATP
\t\t:: eigene DNA
\t\tFreitext zum Mitochondrium
- Ribosom
`;
  const doc = parseMarkdown(md);
  const [osmose, zelle, ribosom] = [doc.roots[0].children[0], doc.roots[0].children[0].children[0], doc.roots[0].children[0].children[1]];
  assert.equal(osmose.text, 'Osmose');
  assert.deepEqual(osmose.explain, ['Diffusion von Wasser', 'durch eine halbdurchlässige Membran']);
  assert.equal(osmose.note, 'Notiz bleibt Notiz.');
  assert.equal(zelle.text, 'Zelle');
  assert.deepEqual(zelle.explain, ['kleinste Einheit des Lebens']);
  const mito = zelle.children[0];
  assert.equal(mito.text, 'Mitochondrium');
  assert.deepEqual(mito.explain, ['Kraftwerk der Zelle', 'erzeugt ATP', 'eigene DNA']);
  assert.equal(mito.note, 'Freitext zum Mitochondrium');
  assert.deepEqual(ribosom.explain, []);
  assert.equal(serializeMarkdown(doc), md);

  // nur Stichpunkte darunter (Titelzeile endet mit „::“)
  const loose = parseMarkdown('- Atom ::\n\t:: Kern\n\t:: Hülle\n');
  assert.equal(loose.roots[0].text, 'Atom');
  assert.deepEqual(loose.roots[0].explain, ['Kern', 'Hülle']);
  assert.equal(serializeMarkdown(loose), '- Atom :: Kern\n\t:: Hülle\n');
});

test('„::“ ohne Leerzeichen dahinter oder in Code trennt nicht', () => {
  assert.equal(splitExplain('std::vector'), null);
  assert.equal(splitExplain('`f :: Int` Signatur'), null);
  assert.equal(splitExplain(':: nur Erklärung'), null);
  assert.deepEqual(splitExplain('Begriff:: Erklärung'), { text: 'Begriff', rest: 'Erklärung' });
  assert.deepEqual(splitExplain('A :: b :: c'), { text: 'A', rest: 'b :: c' });
});

test('Erklärung und Umrandungs-Tag in einer Zeile', () => {
  const doc = parseMarkdown('# Länder\n- Portugal\n- Norwegen\n');
  const [pt] = doc.roots[0].children;
  pt.explain = ['Hauptstadt Lissabon', 'Euro'];
  doc.groups.push(createGroup('Favoriten', [pt.id]));
  const md = serializeMarkdown(doc);
  assert.match(md, /^- Portugal :: Hauptstadt Lissabon #Favoriten\n\t:: Euro$/m);
  const back = parseMarkdown(md);
  assert.equal(back.roots[0].children[0].text, 'Portugal');
  assert.deepEqual(back.roots[0].children[0].explain, ['Hauptstadt Lissabon', 'Euro']);
  assert.equal(back.groups[0].members.length, 1);
  assert.equal(serializeMarkdown(back), md);
});

test('Querverbindungen werden als „→ Beschriftung: Ziel“ geschrieben und gelesen', () => {
  const doc = parseMarkdown(`# Wirtschaft
- Inflation
- Kaufkraft
- Zinsen
\t- Folgen
- Sparen
\t- Folgen
`);
  const [inflation, kaufkraft, zinsen, sparen] = doc.roots[0].children;
  doc.relations.push(createRelation(inflation.id, kaufkraft.id, 'senkt'));
  doc.relations.push(createRelation(zinsen.id, inflation.id, ''));
  doc.relations.push(createRelation(inflation.id, sparen.children[0].id, 'beeinflusst'));
  const md = serializeMarkdown(doc);
  assert.match(md, /^- Inflation\n\t→ senkt: Kaufkraft\n\t→ beeinflusst: Wirtschaft \/ Sparen \/ Folgen$/m);
  assert.match(md, /^- Zinsen\n\t→ Inflation$/m);

  const back = parseMarkdown(md);
  const [bi, bk, bz, bs] = back.roots[0].children;
  assert.equal(bi.note, '');
  assert.deepEqual(
    back.relations.map((r) => [r.from, r.to, r.label]),
    [
      [bi.id, bk.id, 'senkt'],
      [bi.id, bs.children[0].id, 'beeinflusst'],
      [bz.id, bi.id, ''],
    ],
  );
  assert.equal(serializeMarkdown(back), md);
});

test('Querverbindung von Hand: Titel ohne Groß-/Kleinschreibung, Doppelpunkt im Ziel, Unbekanntes bleibt Notiz', () => {
  const doc = parseMarkdown(`# Geschichte
## Revolution
→ führte zu: napoleon
-> Zeit: 1789
→ gibt es nicht
Weitere Notiz.

## Napoleon

## Zeit: 1789
`);
  const [rev, nap, zeit] = doc.roots[0].children;
  assert.deepEqual(
    doc.relations.map((r) => [r.from, r.to, r.label]),
    [
      [rev.id, nap.id, 'führte zu'],
      [rev.id, zeit.id, ''],
    ],
  );
  assert.equal(rev.note, '→ gibt es nicht\n\nWeitere Notiz.');
});

test('Sub-Mindmaps: Kern und Textboxen der Ebene überleben den Rückweg', () => {
  const doc = parseMarkdown('# Projekt\n\n## Ziele\n- Umsatz\n\t- Q1\n- Kunden\n');
  const umsatz = doc.roots[0].children[0].children[0];
  umsatz.sub = true;
  const box = createTextBox(10, 20, 'Detail');
  box.scope = umsatz.id;
  doc.texts.push(box, createTextBox(0, 0, 'Oben'));
  const md = serializeMarkdown(doc);
  // die Gliederung bleibt unverändert, die Markierung steht im Layout-Block
  assert.match(md, /- Umsatz\n\t- Q1\n- Kunden/);
  assert.match(md, /"sub": 1/);
  const back = parseMarkdown(md);
  const u2 = back.roots[0].children[0].children[0];
  assert.equal(u2.sub, true);
  assert.equal(back.roots[0].children[0].sub, false);
  assert.equal(back.texts[0].scope, u2.id);
  assert.equal(back.texts[1].scope, null);
  assert.equal(serializeMarkdown(back), md);
});
