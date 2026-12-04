import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { EN } from '../src/core/i18n-en.ts';
import { configureLanguage, getLang, onLangChange, setLang, tr, type Lang } from '../src/core/i18n.ts';
import { HELP, HELP_ART_NAMES, helpArt, helpEntry } from '../src/core/help.ts';
import { HELP_EN } from '../src/core/help-en.ts';
import { THEMES } from '../src/core/themes.ts';

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : p.endsWith('.ts') ? [p] : [];
  });

/** alle tr('…')-Texte im Code (ohne Kommentare) */
function literalKeys(): Map<string, string> {
  const keys = new Map<string, string>();
  for (const f of files('src')) {
    for (const [i, line] of readFileSync(f, 'utf8').split('\n').entries()) {
      if (/^\s*(\/\/|\*|\/\*)/.test(line)) continue;
      for (const m of line.matchAll(/\btr\('((?:[^'\\]|\\.)*)'/g)) {
        keys.set(m[1].replace(/\\n/g, '\n').replace(/\\'/g, "'"), `${f}:${i + 1}`);
      }
    }
  }
  return keys;
}

const holes = (s: string) => [...s.matchAll(/\{\d+\}/g)].map((m) => m[0]).sort().join();

test('jeder Text der Oberfläche hat eine englische Übersetzung', () => {
  const missing = [...literalKeys()].filter(([k]) => !(k in EN)).map(([k, at]) => `${at}  ${k}`);
  assert.deepEqual(missing, []);
});

test('Übersetzungen behalten die Platzhalter', () => {
  const bad = Object.entries(EN).filter(([de, en]) => holes(de) !== holes(en)).map(([de]) => de);
  assert.deepEqual(bad, []);
});

test('Namen der Stilvorlagen und Formatknöpfe sind übersetzt', () => {
  const tips = [...readFileSync('src/core/editor.ts', 'utf8').matchAll(/\btip: '([^']+)'/g)].map((m) => m[1]);
  assert.ok(tips.length >= 8);
  const missing = [...THEMES.map((t) => t.name), ...tips].filter((k) => !(k in EN));
  assert.deepEqual(missing, []);
});

test('jede Hilfekarte gibt es auf Englisch, mit gleich vielen Schritten und Tasten', () => {
  assert.deepEqual(Object.keys(HELP_EN).sort(), Object.keys(HELP).sort());
  for (const [key, de] of Object.entries(HELP)) {
    const en = HELP_EN[key];
    assert.equal(en.steps?.length, de.steps?.length, `${key}: Schritte`);
    assert.equal(en.keys?.length, de.keys?.length, `${key}: Tasten`);
    assert.equal(!!en.needs, !!de.needs, `${key}: needs`);
  }
});

/** sichtbare Texte einer Grafik */
const texts = (svg: string) =>
  [...svg.matchAll(/>([^<>]+)</g)]
    .map((m) => m[1].trim())
    .filter((s) => /[A-Za-zÄÖÜäöüß]{2,}/.test(s.replace(/&\w+;/g, '')));

// Wörter, die in beiden Sprachen gleich sind
const SAME = new Set(['Tab', 'Budget', 'Porto', 'Oslo', 'Hotel', 'Neon', 'Minimal', 'PNG', 'SVG', 'DE', 'EN', 'B', 'I', 'S', 'A', 'ATP', 'DNA', '## Budget', '- Porto']);

test('Grafiken der Hilfekarten zeigen auf Englisch keine deutschen Beschriftungen', () => {
  const before = getLang();
  try {
    setLang('de');
    const de = Object.fromEntries(HELP_ART_NAMES().map((n) => [n, texts(helpArt(n))]));
    setLang('en');
    const left: string[] = [];
    for (const n of HELP_ART_NAMES()) {
      const en = texts(helpArt(n));
      assert.equal(en.length, de[n].length, `${n}: gleiche Anzahl Texte`);
      en.forEach((t, i) => {
        if (n !== 'lang' && t === de[n][i] && !SAME.has(t)) left.push(`${n}: ${t}`);
      });
    }
    assert.deepEqual(left, []);
    assert.equal(helpEntry('child')!.title, 'Add subtopic');
    assert.equal(tr('Vorlage „{0}“ gespeichert.', 'Blau'), 'Preset “Blau” saved.');
  } finally {
    setLang(before);
  }
});

test('Sprache: Startwert und Speichern kommen von außen (Plugin-Einstellungen bzw. Demo)', () => {
  const before = getLang();
  const saved: Lang[] = [];
  const heard: Lang[] = [];
  const off = onLangChange((l) => heard.push(l));
  try {
    const other: Lang = before === 'de' ? 'en' : 'de';
    configureLanguage({ initial: other, save: (l) => saved.push(l) });
    assert.equal(getLang(), other);
    assert.deepEqual(saved, [], 'der Startwert wird nicht zurückgespeichert');
    setLang(before);
    setLang(before); // keine Änderung → nichts speichern
    assert.deepEqual(saved, [before]);
    assert.deepEqual(heard, [other, before]);
  } finally {
    off();
    configureLanguage({});
    setLang(before);
  }
});

test('der Kern speichert nichts selbst im Browser (kein localStorage in src/)', () => {
  const hits = files('src').filter((f) => readFileSync(f, 'utf8').includes('localStorage'));
  assert.deepEqual(hits, []);
});
