import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWardrobe } from '../src/wardrobe/wardrobe.ts';
import { createOutfitCollection } from '../src/outfits/outfits.ts';
import { createFavoriteRack } from '../src/favorites/favorite-rack.ts';

test('adds two physically distinct but identical white T-shirts to the wardrobe', () => {
  const wardrobe = createWardrobe();

  wardrobe.addGarment({ name: 'T-shirt', color: 'white', category: 'Top' });
  wardrobe.addGarment({ name: 'T-shirt', color: 'white', category: 'Top' });

  const garments = wardrobe.getGarments();
  assert.equal(garments.length, 2);
  assert.deepEqual(
    garments.map(({ name, color, category }) => ({ name, color, category })),
    [
      { name: 'T-shirt', color: 'white', category: 'Top' },
      { name: 'T-shirt', color: 'white', category: 'Top' },
    ],
  );
  assert.notEqual(garments[0].id, garments[1].id);
});

test('filters wardrobe by category, color, both, and can clear filters', () => {
  const wardrobe = createWardrobe();
  const pinkTop = wardrobe.addGarment({ name: 'Roze top', category: 'Top', color: 'roze' });
  const blackTop = wardrobe.addGarment({ name: 'Zwarte top', category: 'Top', color: 'zwart' });
  const blackJeans = wardrobe.addGarment({ name: 'Zwarte jeans', category: 'Onderstuk', color: 'zwart' });
  const colorlessSweater = wardrobe.addGarment({ name: 'Trui zonder kleur', category: 'Top' });

  assert.deepEqual(
    wardrobe.getGarments({ category: 'Top' }).map(({ id }) => id),
    [pinkTop.id, blackTop.id, colorlessSweater.id],
  );
  assert.deepEqual(
    wardrobe.getGarments({ color: 'zwart' }).map(({ id }) => id),
    [blackTop.id, blackJeans.id],
  );
  assert.deepEqual(
    wardrobe.getGarments({ category: 'Top', color: 'zwart' }).map(({ id }) => id),
    [blackTop.id],
  );
  assert.deepEqual(wardrobe.getGarments({ category: 'Schoenen', color: 'paars' }), []);
  assert.deepEqual(
    wardrobe.getGarments({}).map(({ id }) => id),
    [pinkTop.id, blackTop.id, blackJeans.id, colorlessSweater.id],
  );
});

test('updates a garment without changing its identity, photo, outfit, or favorite rack references', () => {
  const wardrobe = createWardrobe();
  const outfits = createOutfitCollection();
  const rack = createFavoriteRack(wardrobe);
  const sweater = wardrobe.addGarment({
    name: 'Top',
    category: 'Top',
    imageRef: 'local-photo:pink-sweater.png:processed',
  });
  const friday = outfits.saveOutfit('Vrijdag', [sweater.id]);
  rack.addGarment(sweater.id);

  wardrobe.updateGarment(sweater.id, { name: 'Roze kabeltrui', color: 'roze' });

  const filtered = wardrobe.getGarments({ category: 'Top', color: 'roze' });
  assert.deepEqual(filtered, [{ ...sweater, name: 'Roze kabeltrui', color: 'roze' }]);
  assert.equal(filtered[0].id, sweater.id);
  assert.equal(filtered[0].imageRef, sweater.imageRef);
  assert.deepEqual(outfits.getOutfit('Vrijdag').garmentIds, [sweater.id]);
  assert.equal(outfits.getOutfit('Vrijdag').id, friday.id);
  assert.deepEqual(rack.getGarments().map(({ id }) => id), [sweater.id]);
  assert.equal(wardrobe.getGarments().length, 1);

  wardrobe.updateGarment(sweater.id, { color: 'fuchsia' });
  const renamed = wardrobe.getGarments()[0];
  assert.equal(renamed.name, 'Roze kabeltrui');
  assert.equal(renamed.color, 'fuchsia');
});
