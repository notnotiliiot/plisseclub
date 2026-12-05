import { test } from 'node:test';
import assert from 'node:assert/strict';
import { garmentsToPack } from '../src/travel/packing-list.ts';

test('BR-05: three looks sharing the same jeans require one physical pair', () => {
  const outfits = [['jeans-1', 'top-1'], ['jeans-1', 'top-2'], ['jeans-1']];
  assert.deepEqual(garmentsToPack(outfits).sort(), ['jeans-1', 'top-1', 'top-2']);
});

test('BR-05: two separate garments of the same model both need packing', () => {
  assert.deepEqual(garmentsToPack([['jeans-1'], ['jeans-2']]).sort(), ['jeans-1', 'jeans-2']);
});

test('a trip without outfits has no outfit-derived garments', () => {
  assert.deepEqual(garmentsToPack([]), []);
});
