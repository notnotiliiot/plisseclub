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

test('updates the existing outfit after preparing a sneaker-to-boot change', () => {
  const wardrobe = createWardrobe();
  const outfits = createOutfitCollection();
  const top = wardrobe.addGarment({ name: 'T-shirt', color: 'white', category: 'Top' });
  const sneakers = wardrobe.addGarment({ name: 'Sneakers', color: 'white', category: 'Shoes' });
  const boots = wardrobe.addGarment({ name: 'Boots', color: 'black', category: 'Shoes' });

  const original = outfits.saveOutfit('Vrijdag', [top.id, sneakers.id]);
  const change = outfits.prepareChange(original.id, [top.id, boots.id]);

  assert.deepEqual(outfits.getOutfit('Vrijdag').garmentIds, [top.id, sneakers.id]);

  outfits.updateOutfit(change);

  const updated = outfits.getOutfit('Vrijdag');
  assert.equal(updated.id, original.id);
  assert.deepEqual(updated.garmentIds, [top.id, boots.id]);
  assert.equal(outfits.getOutfitCount(), 1);
});

test('saves the sneaker-to-boot change as a new outfit', () => {
  const wardrobe = createWardrobe();
  const outfits = createOutfitCollection();
  const top = wardrobe.addGarment({ name: 'T-shirt', color: 'white', category: 'Top' });
  const sneakers = wardrobe.addGarment({ name: 'Sneakers', color: 'white', category: 'Shoes' });
  const boots = wardrobe.addGarment({ name: 'Boots', color: 'black', category: 'Shoes' });

  const original = outfits.saveOutfit('Vrijdag', [top.id, sneakers.id]);
  const change = outfits.prepareChange(original.id, [top.id, boots.id]);

  assert.deepEqual(outfits.getOutfit('Vrijdag').garmentIds, [top.id, sneakers.id]);

  const copy = outfits.saveAsNew(change, 'Vrijdag met laarzen');

  assert.notEqual(copy.id, original.id);
  assert.equal(outfits.getOutfitCount(), 2);
  assert.deepEqual(outfits.getOutfit('Vrijdag').garmentIds, [top.id, sneakers.id]);
  assert.deepEqual(outfits.getOutfit('Vrijdag met laarzen').garmentIds, [top.id, boots.id]);
});
