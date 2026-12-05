import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFavoriteRack } from '../src/favorites/favorite-rack.ts';
import { createWardrobe } from '../src/wardrobe/wardrobe.ts';
import { createOutfitCollection } from '../src/outfits/outfits.ts';

function createFavoriteRackScenario() {
  const wardrobe = createWardrobe();
  const outfits = createOutfitCollection();
  const rack = createFavoriteRack(wardrobe);
  const top = wardrobe.addGarment({ name: 'Top', color: 'white', category: 'Top' });
  const jeans = wardrobe.addGarment({ name: 'Jeans', color: 'blue', category: 'Bottom' });
  const friday = outfits.saveOutfit('Vrijdag', [top.id, jeans.id]);

  return { wardrobe, outfits, rack, top, jeans, friday };
}

test('hangs an existing garment on the favorite rack without removing it from wardrobe or outfit', () => {
  const { wardrobe, outfits, rack, top, jeans, friday } = createFavoriteRackScenario();

  rack.addGarment(top.id);

  assert.deepEqual(rack.getGarments().map((garment) => garment.id), [top.id]);
  assert.equal(wardrobe.getGarments().length, 2);
  assert.deepEqual(outfits.getOutfit('Vrijdag').garmentIds, [top.id, jeans.id]);
  assert.equal(friday.id, outfits.getOutfit('Vrijdag').id);
});

test('removes a garment from the favorite rack without removing it from wardrobe or outfit', () => {
  const { wardrobe, outfits, rack, top, jeans } = createFavoriteRackScenario();

  rack.addGarment(top.id);
  rack.addGarment(jeans.id);
  rack.removeGarment(top.id);

  assert.deepEqual(rack.getGarments().map((garment) => garment.id), [jeans.id]);
  assert.equal(wardrobe.getGarments().some((garment) => garment.id === top.id), true);
  assert.deepEqual(outfits.getOutfit('Vrijdag').garmentIds, [top.id, jeans.id]);
});

test('moves the last garment to the first position on the favorite rack', () => {
  const wardrobe = createWardrobe();
  const rack = createFavoriteRack(wardrobe);
  const top = wardrobe.addGarment({ name: 'Top', color: 'white', category: 'Top' });
  const jeans = wardrobe.addGarment({ name: 'Jeans', color: 'blue', category: 'Bottom' });
  const jacket = wardrobe.addGarment({ name: 'Jacket', color: 'green', category: 'Outerwear' });

  rack.addGarment(top.id);
  rack.addGarment(jeans.id);
  rack.addGarment(jacket.id);
  rack.moveGarment(jacket.id, 0);

  assert.deepEqual(rack.getGarments().map((garment) => garment.id), [jacket.id, top.id, jeans.id]);
});

test('moves the first garment to the last position on the favorite rack', () => {
  const wardrobe = createWardrobe();
  const rack = createFavoriteRack(wardrobe);
  const top = wardrobe.addGarment({ name: 'Top', color: 'white', category: 'Top' });
  const jeans = wardrobe.addGarment({ name: 'Jeans', color: 'blue', category: 'Bottom' });
  const jacket = wardrobe.addGarment({ name: 'Jacket', color: 'green', category: 'Outerwear' });

  rack.addGarment(top.id);
  rack.addGarment(jeans.id);
  rack.addGarment(jacket.id);
  rack.moveGarment(top.id, 2);

  assert.deepEqual(rack.getGarments().map((garment) => garment.id), [jeans.id, jacket.id, top.id]);
});
