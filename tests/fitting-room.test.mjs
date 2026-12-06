import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWardrobe } from '../src/wardrobe/wardrobe.ts';
import { createOutfitCollection } from '../src/outfits/outfits.ts';
import { createFittingRoom } from '../src/outfits/fitting-room.ts';

function scenario() {
  const wardrobe = createWardrobe();
  const outfits = createOutfitCollection();
  const fittingRoom = createFittingRoom(wardrobe, outfits);
  const jeans = wardrobe.addGarment({ name: 'Blauwe jeans', color: 'blauw', category: 'Onderstuk' });
  const sneakers = wardrobe.addGarment({ name: 'Witte sneakers', color: 'wit', category: 'Shoes' });
  const pinkTop = wardrobe.addGarment({ name: 'Roze top', color: 'roze', category: 'Top' });
  const creamTop = wardrobe.addGarment({ name: 'Crème top', color: 'crème', category: 'Top' });
  const stripedTop = wardrobe.addGarment({ name: 'Gestreepte top', category: 'Top' });
  const firstDress = wardrobe.addGarment({ name: 'Eerste jurk', category: 'Jurk' });
  const secondDress = wardrobe.addGarment({ name: 'Tweede jurk', category: 'Jurk' });
  return { wardrobe, outfits, fittingRoom, jeans, sneakers, pinkTop, creamTop, stripedTop, firstDress, secondDress };
}

test('changes only the selected top while jeans and shoes stay selected', () => {
  const { fittingRoom, jeans, sneakers, pinkTop, creamTop, stripedTop } = scenario();

  fittingRoom.choose('Onderstuk', jeans.id);
  fittingRoom.choose('Shoes', sneakers.id);
  fittingRoom.choose('Top', pinkTop.id);
  assert.deepEqual(fittingRoom.getCurrentGarmentIds(), [pinkTop.id, jeans.id, sneakers.id]);
  fittingRoom.choose('Top', creamTop.id);
  assert.deepEqual(fittingRoom.getCurrentGarmentIds(), [creamTop.id, jeans.id, sneakers.id]);
  fittingRoom.choose('Top', stripedTop.id);
  assert.deepEqual(fittingRoom.getCurrentGarmentIds(), [stripedTop.id, jeans.id, sneakers.id]);
});

test('keeps trying out combinations until explicitly saving Vrijdag', () => {
  const { fittingRoom, outfits, jeans, sneakers, pinkTop, creamTop, stripedTop } = scenario();
  fittingRoom.choose('Onderstuk', jeans.id);
  fittingRoom.choose('Shoes', sneakers.id);
  fittingRoom.choose('Top', pinkTop.id);
  fittingRoom.choose('Top', creamTop.id);
  fittingRoom.choose('Top', stripedTop.id);

  assert.equal(outfits.getOutfitCount(), 0);
  const saved = fittingRoom.save('Vrijdag');
  assert.deepEqual(saved.garmentIds, [stripedTop.id, jeans.id, sneakers.id]);
  assert.deepEqual(outfits.getOutfit('Vrijdag').garmentIds, [stripedTop.id, jeans.id, sneakers.id]);
  assert.equal(outfits.getOutfitCount(), 1);
});

test('trying again after saving does not change the saved outfit', () => {
  const { fittingRoom, outfits, jeans, sneakers, pinkTop, stripedTop } = scenario();
  fittingRoom.choose('Onderstuk', jeans.id);
  fittingRoom.choose('Shoes', sneakers.id);
  fittingRoom.choose('Top', stripedTop.id);
  fittingRoom.save('Vrijdag');

  fittingRoom.choose('Top', pinkTop.id);

  assert.deepEqual(outfits.getOutfit('Vrijdag').garmentIds, [stripedTop.id, jeans.id, sneakers.id]);
});

test('replaces top and jeans with a dress while keeping shoes, then saves the second dress', () => {
  const { fittingRoom, outfits, jeans, sneakers, pinkTop, firstDress, secondDress } = scenario();
  fittingRoom.choose('Top', pinkTop.id);
  fittingRoom.choose('Onderstuk', jeans.id);
  fittingRoom.choose('Shoes', sneakers.id);

  fittingRoom.choose('Jurk', firstDress.id);
  assert.deepEqual(fittingRoom.getCurrentGarmentIds(), [firstDress.id, sneakers.id]);

  fittingRoom.choose('Jurk', secondDress.id);
  assert.deepEqual(fittingRoom.getCurrentGarmentIds(), [secondDress.id, sneakers.id]);

  const saved = fittingRoom.save('Zondag');
  assert.deepEqual(saved.garmentIds, [secondDress.id, sneakers.id]);
  assert.deepEqual(outfits.getOutfit('Zondag').garmentIds, [secondDress.id, sneakers.id]);
});

test('remembers jeans while trying a dress and restores them when choosing the cream top', () => {
  const { fittingRoom, outfits, jeans, sneakers, pinkTop, creamTop, firstDress } = scenario();
  fittingRoom.choose('Top', pinkTop.id);
  fittingRoom.choose('Onderstuk', jeans.id);
  fittingRoom.choose('Shoes', sneakers.id);
  fittingRoom.choose('Jurk', firstDress.id);
  const saved = fittingRoom.save('Zondag');

  fittingRoom.choose('Top', creamTop.id);

  assert.deepEqual(fittingRoom.getCurrentGarmentIds(), [creamTop.id, jeans.id, sneakers.id]);
  assert.deepEqual(outfits.getOutfit('Zondag').garmentIds, [firstDress.id, sneakers.id]);
  assert.equal(saved.id, outfits.getOutfit('Zondag').id);
});

test('remembers the top when trying a dress and restores it when choosing jeans', () => {
  const { fittingRoom, jeans, sneakers, pinkTop, firstDress } = scenario();
  fittingRoom.choose('Top', pinkTop.id);
  fittingRoom.choose('Shoes', sneakers.id);
  fittingRoom.choose('Jurk', firstDress.id);

  fittingRoom.choose('Onderstuk', jeans.id);

  assert.deepEqual(fittingRoom.getCurrentGarmentIds(), [pinkTop.id, jeans.id, sneakers.id]);
});
