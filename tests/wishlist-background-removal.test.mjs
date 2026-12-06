import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWishlist } from '../src/wishlist/wishlist.ts';
import { createWishlistPhotoSelection } from '../src/wishlist/photo-selection.ts';

const product = {
  productUrl: 'https://www2.hm.com/nl_be/productpage.1349263001.html',
  name: 'Groene trui',
};

function processor(result) {
  return { async removeBackground(bytes) { return result(bytes); } };
}

test('shows a cutout preview and saves the processed image when selected', async () => {
  const original = new Uint8Array([1, 2, 3]);
  const cutout = new Uint8Array([9, 8, 7]);
  const selection = createWishlistPhotoSelection(processor(() => cutout));
  const wishlist = createWishlist();

  const preview = await selection.choose(product.productUrl, { fileName: 'sweater.png', bytes: original });
  assert.deepEqual(preview.processedBytes, cutout);
  assert.deepEqual(wishlist.getItems(), []);

  selection.chooseImage('processed');
  const saved = selection.confirm(wishlist, product);
  assert.equal(saved.productUrl, product.productUrl);
  assert.deepEqual(selection.readImage(saved.imageRef), cutout);
});

test('can choose the original after viewing the cutout', async () => {
  const original = new Uint8Array([4, 5, 6]);
  const selection = createWishlistPhotoSelection(processor(() => new Uint8Array([0])));
  const wishlist = createWishlist();

  await selection.choose(product.productUrl, { fileName: 'sweater.png', bytes: original });
  selection.chooseImage('original');
  const saved = selection.confirm(wishlist, product);

  assert.deepEqual(selection.readImage(saved.imageRef), original);
});

test('keeps the original on processing failure and clears temporary state on cancel', async () => {
  const original = new Uint8Array([7, 7, 7]);
  const selection = createWishlistPhotoSelection(processor(() => { throw new Error('processor unavailable'); }));
  const wishlist = createWishlist();

  await assert.rejects(selection.choose(product.productUrl, { fileName: 'sweater.png', bytes: original }), /processor unavailable/);
  assert.deepEqual(selection.getPreview().originalBytes, original);
  selection.cancel();
  assert.deepEqual(selection.getPreview(), undefined);
  assert.deepEqual(wishlist.getItems(), []);
});
