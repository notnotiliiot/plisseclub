import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCalendar } from '../src/calendar/calendar.ts';
import { createWardrobe } from '../src/wardrobe/wardrobe.ts';
import { createOutfitCollection } from '../src/outfits/outfits.ts';

function createCalendarScenario() {
  const wardrobe = createWardrobe();
  const outfits = createOutfitCollection();
  const calendar = createCalendar(outfits);
  const top = wardrobe.addGarment({ name: 'T-shirt', color: 'white', category: 'Top' });
  const sneakers = wardrobe.addGarment({ name: 'Sneakers', color: 'white', category: 'Shoes' });
  const boots = wardrobe.addGarment({ name: 'Boots', color: 'black', category: 'Shoes' });
  const friday = outfits.saveOutfit('Vrijdag', [top.id, sneakers.id]);

  return { outfits, calendar, top, sneakers, boots, friday };
}

test('planned outfit shows the latest saved composition on every planned day', () => {
  const { outfits, calendar, top, sneakers, boots, friday } = createCalendarScenario();
  calendar.planOutfit('maandag', friday.id);
  calendar.planOutfit('dinsdag', friday.id);

  const change = outfits.prepareChange(friday.id, [top.id, boots.id]);
  assert.deepEqual(calendar.getOutfitsForDate('maandag')[0].garmentIds, [top.id, sneakers.id]);
  assert.deepEqual(calendar.getOutfitsForDate('dinsdag')[0].garmentIds, [top.id, sneakers.id]);

  outfits.updateOutfit(change);

  assert.deepEqual(calendar.getOutfitsForDate('maandag')[0].garmentIds, [top.id, boots.id]);
  assert.deepEqual(calendar.getOutfitsForDate('dinsdag')[0].garmentIds, [top.id, boots.id]);
});

test('planning still shows the original outfit when a changed version is saved as new', () => {
  const { outfits, calendar, top, sneakers, boots, friday } = createCalendarScenario();
  calendar.planOutfit('maandag', friday.id);

  const change = outfits.prepareChange(friday.id, [top.id, boots.id]);
  const newOutfit = outfits.saveAsNew(change, 'Vrijdag met laarzen');

  const monday = calendar.getOutfitsForDate('maandag');
  assert.equal(monday.length, 1);
  assert.equal(monday[0].id, friday.id);
  assert.deepEqual(monday[0].garmentIds, [top.id, sneakers.id]);
  assert.notEqual(newOutfit.id, friday.id);
});

test('calendar returns two planned outfits for the same day', () => {
  const { outfits, calendar, top, sneakers, boots } = createCalendarScenario();
  const evening = outfits.saveOutfit('Zaterdagavond', [top.id, boots.id]);
  const day = outfits.saveOutfit('Zaterdagdag', [top.id, sneakers.id]);
  calendar.planOutfit('zaterdag', day.id);
  calendar.planOutfit('zaterdag', evening.id);

  const saturday = calendar.getOutfitsForDate('zaterdag');
  assert.equal(saturday.length, 2);
  assert.deepEqual(saturday.map(({ garmentIds }) => garmentIds), [
    [top.id, sneakers.id],
    [top.id, boots.id],
  ]);
});

test('moves one planned outfit and keeps its latest saved composition', () => {
  const { outfits, calendar, top, sneakers, boots } = createCalendarScenario();
  const evening = outfits.saveOutfit('Zaterdagavond', [top.id, boots.id]);
  const day = outfits.saveOutfit('Zaterdagdag', [top.id, sneakers.id]);
  calendar.planOutfit('2026-12-05', day.id);
  calendar.planOutfit('2026-12-05', evening.id);

  calendar.moveOutfit('2026-12-05', '2026-12-06', evening.id);

  assert.deepEqual(calendar.getOutfitsForDate('2026-12-05').map(({ id }) => id), [day.id]);
  assert.deepEqual(calendar.getOutfitsForDate('2026-12-06').map(({ id }) => id), [evening.id]);

  const change = outfits.prepareChange(evening.id, [top.id, sneakers.id]);
  outfits.updateOutfit(change);

  assert.deepEqual(calendar.getOutfitsForDate('2026-12-06')[0].garmentIds, [top.id, sneakers.id]);
});

test('removes one planned occurrence without removing the saved outfit or other occurrence', () => {
  const { outfits, calendar, friday } = createCalendarScenario();
  calendar.planOutfit('2026-12-05', friday.id);
  calendar.planOutfit('2026-12-06', friday.id);

  calendar.removeOutfit('2026-12-05', friday.id);

  assert.deepEqual(calendar.getOutfitsForDate('2026-12-05'), []);
  assert.deepEqual(calendar.getOutfitsForDate('2026-12-06').map(({ id }) => id), [friday.id]);
  assert.equal(outfits.getOutfitById(friday.id).id, friday.id);
});

test('planning the same outfit twice on one date keeps one planning and allows another outfit', () => {
  const { calendar, outfits, friday } = createCalendarScenario();
  const other = outfits.saveOutfit('Zaterdagavond', ['garment-evening']);

  calendar.planOutfit('zaterdag', friday.id);
  calendar.planOutfit('zaterdag', friday.id);
  calendar.planOutfit('zaterdag', other.id);

  assert.deepEqual(calendar.getOutfitsForDate('zaterdag').map(({ id }) => id), [friday.id, other.id]);
});

test('moving an outfit to a date where it is already planned keeps one target planning', () => {
  const { calendar, friday } = createCalendarScenario();
  calendar.planOutfit('zaterdag', friday.id);
  calendar.planOutfit('zondag', friday.id);

  calendar.moveOutfit('zaterdag', 'zondag', friday.id);

  assert.deepEqual(calendar.getOutfitsForDate('zaterdag'), []);
  assert.deepEqual(calendar.getOutfitsForDate('zondag').map(({ id }) => id), [friday.id]);
});
