import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanTemplates, getTheme, MAX_PALETTE_COLORS, withPalette } from '../src/core/themes.ts';

test('gespeicherte Vorlagen werden geprüft', () => {
  const list = cleanTemplates([
    { id: 'a', name: '  Firma ', colors: ['#112233', 'blau'], opacity: 70.4 },
    { id: 'b', name: '', colors: ['#112233'] },
    { name: 'Ohne Farben', colors: [] },
    { name: 'Viele', colors: Array(20).fill('#000000'), opacity: -5 },
    'kaputt',
  ]);
  assert.equal(list.length, 2);
  assert.deepEqual(list[0], { id: 'a', name: 'Firma', colors: ['#112233'], opacity: 70 });
  assert.equal(list[1].colors.length, MAX_PALETTE_COLORS);
  assert.equal(list[1].opacity, 0);
  assert.ok(list[1].id);
  assert.deepEqual(cleanTemplates(null), []);
});

test('eigene Palette ersetzt nur die Zweigfarben der Stilvorlage', () => {
  const base = getTheme('classic');
  const t = withPalette(base, ['#010203']);
  assert.deepEqual(t.palette, ['#010203']);
  assert.equal(t.background, base.background);
  assert.equal(withPalette(base, null), base);
  assert.equal(withPalette(base, []), base);
});
