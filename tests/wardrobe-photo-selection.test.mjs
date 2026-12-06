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
