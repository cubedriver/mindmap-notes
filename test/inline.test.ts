import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rawOffset } from '../src/core/inline.ts';

test('Klickposition im angezeigten Text → Position im Markdown', () => {
  const raw = 'Flüge **≈ 600 €**';
  const shown = 'Flüge ≈ 600 €';
  assert.equal(rawOffset(raw, shown, 0), 0);
  assert.equal(rawOffset(raw, shown, 3), 3); // mitten in „Flüge“
  assert.equal(rawOffset(raw, shown, 8), 10); // hinter „≈ “ im Fettdruck
  assert.equal(rawOffset(raw, shown, shown.length), 15); // vor dem schließenden **
  assert.equal(rawOffset('[[Norwegen]]', 'Norwegen', 4), 6);
  assert.equal(rawOffset('Surfkurs ==ausprobieren==', 'Surfkurs ausprobieren', 21), 23);
  assert.equal(rawOffset('abc', 'abc', 99), 3);
});
