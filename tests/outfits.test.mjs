import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWardrobe } from '../src/wardrobe/wardrobe.ts';
import { createOutfitCollection } from '../src/outfits/outfits.ts';

test('saves two outfits that reuse the same existing jeans', () => {
  const wardrobe = createWardrobe();
  const outfits = createOutfitCollection();

  const whiteTShirt = wardrobe.addGarment({ name: 'T-shirt', color: 'white', category: 'Top' });
  const pinkTop = wardrobe.addGarment({ name: 'Top', color: 'pink', category: 'Top' });
  const jeans = wardrobe.addGarment({ name: 'Jeans', color: 'blue', category: 'Bottom' });

  outfits.saveOutfit('Vrijdag', [whiteTShirt.id, jeans.id]);
  outfits.saveOutfit('Zaterdag', [pinkTop.id, jeans.id]);

  const friday = outfits.getOutfit('Vrijdag');
  const saturday = outfits.getOutfit('Zaterdag');

  assert.deepEqual(friday.garmentIds, [whiteTShirt.id, jeans.id]);
  assert.deepEqual(saturday.garmentIds, [pinkTop.id, jeans.id]);
  assert.equal(friday.garmentIds[1], jeans.id);
  assert.equal(saturday.garmentIds[1], jeans.id);
  assert.equal(wardrobe.getGarments().length, 3);
});
