import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWardrobe } from '../src/wardrobe/wardrobe.ts';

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
