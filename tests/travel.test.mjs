import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTravelCollection } from '../src/travel/travel.ts';
import { createWardrobe } from '../src/wardrobe/wardrobe.ts';
import { createOutfitCollection } from '../src/outfits/outfits.ts';

function createTravelScenario() {
  const wardrobe = createWardrobe();
  const outfits = createOutfitCollection();
  const travel = createTravelCollection(outfits);
  const top = wardrobe.addGarment({ name: 'T-shirt', color: 'white', category: 'Top' });
  const sneakers = wardrobe.addGarment({ name: 'Sneakers', color: 'white', category: 'Shoes' });
  const boots = wardrobe.addGarment({ name: 'Boots', color: 'black', category: 'Shoes' });
  const friday = outfits.saveOutfit('Vrijdag', [top.id, sneakers.id]);

  return { outfits, travel, top, sneakers, boots, friday };
}

test('creates a trip and reads its planned outfit with the saved composition', () => {
  const { travel, top, sneakers, friday } = createTravelScenario();
  const weekend = travel.createTrip('Weekend Antwerpen', '2026-12-11', '2026-12-13');
  travel.planOutfit(weekend.id, '2026-12-11', friday.id);

  const reread = travel.getTrip(weekend.id);
  assert.equal(reread.name, 'Weekend Antwerpen');
  assert.deepEqual(reread.dates, ['2026-12-11', '2026-12-12', '2026-12-13']);
  assert.deepEqual(reread.outfitsByDate['2026-12-11'][0].garmentIds, [top.id, sneakers.id]);
});

test('trip planning shows the updated saved outfit composition', () => {
  const { outfits, travel, top, sneakers, boots, friday } = createTravelScenario();
  const weekend = travel.createTrip('Weekend Antwerpen', '2026-12-11', '2026-12-13');
  travel.planOutfit(weekend.id, '2026-12-11', friday.id);
  const change = outfits.prepareChange(friday.id, [top.id, boots.id]);

  assert.deepEqual(travel.getTrip(weekend.id).outfitsByDate['2026-12-11'][0].garmentIds, [top.id, sneakers.id]);
  outfits.updateOutfit(change);

  assert.deepEqual(travel.getTrip(weekend.id).outfitsByDate['2026-12-11'][0].garmentIds, [top.id, boots.id]);
});

test('trip planning keeps the original outfit when the changed version is saved as new', () => {
  const { outfits, travel, top, sneakers, boots, friday } = createTravelScenario();
  const weekend = travel.createTrip('Weekend Antwerpen', '2026-12-11', '2026-12-13');
  travel.planOutfit(weekend.id, '2026-12-11', friday.id);
  const change = outfits.prepareChange(friday.id, [top.id, boots.id]);
  const newOutfit = outfits.saveAsNew(change, 'Vrijdag met laarzen');

  const day = travel.getTrip(weekend.id).outfitsByDate['2026-12-11'];
  assert.equal(day.length, 1);
  assert.equal(day[0].id, friday.id);
  assert.deepEqual(day[0].garmentIds, [top.id, sneakers.id]);
  assert.notEqual(newOutfit.id, friday.id);
});
