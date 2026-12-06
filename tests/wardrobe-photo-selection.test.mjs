import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWardrobe } from '../src/wardrobe/wardrobe.ts';
import { createWardrobePhotoSelection } from '../src/wardrobe/photo-selection.ts';

function processor(result) {
  return { async removeBackground(bytes) { return result(bytes); } };
}

const photo = { fileName: 'pink-sweater.jpg', bytes: new Uint8Array([1, 2, 3]) };

test('previews and saves a processed photo as one wardrobe garment', async () => {
  const wardrobe = createWardrobe();
  const processed = new Uint8Array([9, 8, 7]);
  const selection = createWardrobePhotoSelection(processor(() => processed));

  const preview = await selection.choose(photo);
  assert.deepEqual(wardrobe.getGarments(), []);
  assert.deepEqual(preview.processedBytes, processed);

  selection.chooseImage('processed');
  const garment = selection.confirm(wardrobe, { name: '', category: 'Top' });
  const reread = wardrobe.getGarments()[0];

  assert.equal(garment.id, reread.id);
  assert.equal(reread.name, 'Top');
  assert.equal(reread.category, 'Top');
  assert.match(reread.imageRef, /:processed$/);
  assert.deepEqual(selection.readImage(reread.imageRef), processed);
});

test('saves the original photo when the user prefers it', async () => {
  const wardrobe = createWardrobe();
  const selection = createWardrobePhotoSelection(processor(() => new Uint8Array([9, 8, 7])));

  await selection.choose(photo);
  selection.chooseImage('original');
  const garment = selection.confirm(wardrobe, { name: 'Roze trui', category: 'Top' });

  assert.deepEqual(selection.readImage(garment.imageRef), photo.bytes);
});

test('cancelling a wardrobe photo preview leaves no garment or temporary selection', async () => {
  const wardrobe = createWardrobe();
  const selection = createWardrobePhotoSelection(processor(() => new Uint8Array([9, 8, 7])));

  await selection.choose(photo);
  selection.cancel();

  assert.deepEqual(selection.getPreview(), undefined);
  assert.deepEqual(wardrobe.getGarments(), []);
});

test('can save two garments in sequence with independent photo choices', async () => {
  const wardrobe = createWardrobe();
  const pinkSweater = { fileName: 'pink-sweater.jpg', bytes: new Uint8Array([1, 2, 3]) };
  const jeans = { fileName: 'jeans.jpg', bytes: new Uint8Array([4, 5, 6]) };
  const processedSweater = new Uint8Array([9, 8, 7]);
  const processedJeans = new Uint8Array([6, 5, 4]);
  const selection = createWardrobePhotoSelection(processor((bytes) => (
    bytes[0] === pinkSweater.bytes[0] ? processedSweater : processedJeans
  )));

  await selection.choose(pinkSweater);
  selection.chooseImage('processed');
  const sweater = selection.confirm(wardrobe, { name: 'Roze trui', category: 'Top' });

  await selection.choose(jeans);
  selection.chooseImage('original');
  const jeansGarment = selection.confirm(wardrobe, { name: 'Jeans', category: 'Onderstuk' });

  const garments = wardrobe.getGarments();
  assert.equal(garments.length, 2);
  assert.notEqual(sweater.id, jeansGarment.id);
  assert.deepEqual(selection.readImage(sweater.imageRef), processedSweater);
  assert.deepEqual(selection.readImage(jeansGarment.imageRef), jeans.bytes);
  assert.deepEqual(garments.map(({ category }) => category), ['Top', 'Onderstuk']);
});

test('cancelling the second wardrobe photo selection keeps the first garment', async () => {
  const wardrobe = createWardrobe();
  const pinkSweater = { fileName: 'pink-sweater.jpg', bytes: new Uint8Array([1, 2, 3]) };
  const jeans = { fileName: 'jeans.jpg', bytes: new Uint8Array([4, 5, 6]) };
  const selection = createWardrobePhotoSelection(processor(() => new Uint8Array([9, 8, 7])));

  await selection.choose(pinkSweater);
  selection.chooseImage('processed');
  const sweater = selection.confirm(wardrobe, { name: 'Roze trui', category: 'Top' });
  const sweaterImage = selection.readImage(sweater.imageRef);

  await selection.choose(jeans);
  selection.cancel();

  assert.deepEqual(selection.getPreview(), undefined);
  assert.deepEqual(wardrobe.getGarments(), [{ ...sweater }]);
  assert.deepEqual(selection.readImage(sweater.imageRef), sweaterImage);
});
