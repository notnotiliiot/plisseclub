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

test('packing list is scoped to one trip and deduplicates garments across travel looks', () => {
  const wardrobe = createWardrobe();
  const outfits = createOutfitCollection();
  const travel = createTravelCollection(outfits);
  const whiteTShirt = wardrobe.addGarment({ name: 'T-shirt', color: 'white', category: 'Top' });
  const pinkTop = wardrobe.addGarment({ name: 'Top', color: 'pink', category: 'Top' });
  const jeans = wardrobe.addGarment({ name: 'Jeans', color: 'blue', category: 'Bottom' });
  const jacket = wardrobe.addGarment({ name: 'Jacket', color: 'green', category: 'Outerwear' });
  const friday = outfits.saveOutfit('Vrijdag', [whiteTShirt.id, jeans.id]);
  const saturday = outfits.saveOutfit('Zaterdag', [pinkTop.id, jeans.id]);
  const otherTripLook = outfits.saveOutfit('Andere reis', [jacket.id]);
  const antwerp = travel.createTrip('Weekend Antwerpen', '2026-12-11', '2026-12-13');
  const otherTrip = travel.createTrip('Weekend Gent', '2026-12-11', '2026-12-12');

  travel.planOutfit(antwerp.id, '2026-12-11', friday.id);
  travel.planOutfit(antwerp.id, '2026-12-12', saturday.id);
  travel.planOutfit(otherTrip.id, '2026-12-11', otherTripLook.id);

  assert.deepEqual(travel.getPackingList(antwerp.id).garmentIds.sort(), [
    whiteTShirt.id,
    pinkTop.id,
    jeans.id,
  ].sort());
  assert.deepEqual(travel.getPackingList(otherTrip.id).garmentIds, [jacket.id]);
});

test('packing list follows current outfit compositions for one trip', () => {
  const { outfits, travel, top, sneakers, boots } = createTravelScenario();
  const secondLook = outfits.saveOutfit('Zaterdag', [top.id, sneakers.id]);
  const weekend = travel.createTrip('Weekend Antwerpen', '2026-12-11', '2026-12-13');
  const firstLook = outfits.saveOutfit('Vrijdag', [top.id, sneakers.id]);
  travel.planOutfit(weekend.id, '2026-12-11', firstLook.id);
  travel.planOutfit(weekend.id, '2026-12-12', secondLook.id);

  const firstChange = outfits.prepareChange(firstLook.id, [top.id, boots.id]);
  outfits.updateOutfit(firstChange);
  assert.deepEqual(travel.getPackingList(weekend.id).garmentIds.sort(), [top.id, sneakers.id, boots.id].sort());

  const secondChange = outfits.prepareChange(secondLook.id, [top.id, boots.id]);
  outfits.updateOutfit(secondChange);
  assert.deepEqual(travel.getPackingList(weekend.id).garmentIds.sort(), [top.id, boots.id].sort());
});

test('packing list combines unique garments with loose items for one trip', () => {
  const wardrobe = createWardrobe();
  const outfits = createOutfitCollection();
  const travel = createTravelCollection(outfits);
  const whiteTShirt = wardrobe.addGarment({ name: 'T-shirt', color: 'white', category: 'Top' });
  const pinkTop = wardrobe.addGarment({ name: 'Top', color: 'pink', category: 'Top' });
  const jeans = wardrobe.addGarment({ name: 'Jeans', color: 'blue', category: 'Bottom' });
  const friday = outfits.saveOutfit('Vrijdag', [whiteTShirt.id, jeans.id]);
  const saturday = outfits.saveOutfit('Zaterdag', [pinkTop.id, jeans.id]);
  const antwerp = travel.createTrip('Weekend Antwerpen', '2026-12-11', '2026-12-13');

  travel.planOutfit(antwerp.id, '2026-12-11', friday.id);
  travel.planOutfit(antwerp.id, '2026-12-12', saturday.id);
  travel.addPackingItem(antwerp.id, 'paar sokken', 3);

  const packingList = travel.getPackingList(antwerp.id);
  assert.deepEqual(packingList.garmentIds.sort(), [whiteTShirt.id, pinkTop.id, jeans.id].sort());
  assert.deepEqual(packingList.looseItems, [{ description: 'paar sokken', quantity: 3 }]);
});

test('a trip without outfits can have its own loose packing item', () => {
  const { travel } = createTravelScenario();
  const antwerp = travel.createTrip('Weekend Antwerpen', '2026-12-11', '2026-12-13');
  const otherTrip = travel.createTrip('Weekend Gent', '2026-12-11', '2026-12-12');
  travel.addPackingItem(otherTrip.id, 'oplader', 1);

  assert.deepEqual(travel.getPackingList(otherTrip.id), {
    garmentIds: [],
    looseItems: [{ description: 'oplader', quantity: 1 }],
  });
  assert.deepEqual(travel.getPackingList(antwerp.id), { garmentIds: [], looseItems: [] });
});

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
