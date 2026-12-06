import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWishlist } from '../src/wishlist/wishlist.ts';
import { createWishlistPhotoSelection } from '../src/wishlist/photo-selection.ts';
import { readFile } from 'node:fs/promises';

const hmProduct = {
  productUrl: 'https://www2.hm.com/nl_be/productpage.1349263001.html',
  name: 'Groene jas',
};

async function getFixturePhoto() {
  const data = await readFile(new URL('./fixtures/hm-green-jacket.svg', import.meta.url));
  return { fileName: 'hm-green-jacket.svg', bytes: new Uint8Array(data) };
}

test('chosen photo is previewable while the wishlist stays empty', async () => {
  const wishlist = createWishlist();
  const selection = createWishlistPhotoSelection();
  const photo = await getFixturePhoto();

  const preview = await selection.choose(hmProduct.productUrl, photo);

  assert.deepEqual(preview, {
    productUrl: hmProduct.productUrl,
    imageRef: 'local-photo:hm-green-jacket.svg',
    bytes: photo.bytes,
  });
  assert.deepEqual(wishlist.getItems(), []);
});

test('confirming the chosen photo uses the existing wishlist action', async () => {
  const wishlist = createWishlist();
  const selection = createWishlistPhotoSelection();
  const photo = await getFixturePhoto();
  await selection.choose(hmProduct.productUrl, photo);

  const saved = selection.confirm(wishlist, hmProduct);
  const reread = wishlist.getItem(saved.id);

  assert.equal(reread.productUrl, hmProduct.productUrl);
  assert.equal(reread.imageRef, 'local-photo:hm-green-jacket.svg');
  assert.deepEqual(selection.getPreview(), undefined);
});

test('reads back distinct original bytes for two photos with the same file name', async () => {
  const wishlist = createWishlist();
  const selection = createWishlistPhotoSelection();
  const firstProduct = { productUrl: 'https://shop.example/first', name: 'Eerste jas' };
  const secondProduct = { productUrl: 'https://shop.example/second', name: 'Tweede jas' };

  await selection.choose(firstProduct.productUrl, { fileName: 'image.jpg', bytes: new Uint8Array([1, 2, 3]) });
  const first = selection.confirm(wishlist, firstProduct);
  await selection.choose(secondProduct.productUrl, { fileName: 'image.jpg', bytes: new Uint8Array([9, 8, 7]) });
  const second = selection.confirm(wishlist, secondProduct);

  assert.notEqual(first.imageRef, second.imageRef);
  assert.deepEqual(selection.readImage(first.imageRef), new Uint8Array([1, 2, 3]));
  assert.deepEqual(selection.readImage(second.imageRef), new Uint8Array([9, 8, 7]));
});

test('cancelling the chosen photo leaves the wishlist empty and clears the temporary selection', async () => {
  const wishlist = createWishlist();
  const selection = createWishlistPhotoSelection();
  await selection.choose(hmProduct.productUrl, await getFixturePhoto());

  selection.cancel();

  assert.deepEqual(wishlist.getItems(), []);
  assert.deepEqual(selection.getPreview(), undefined);
});
