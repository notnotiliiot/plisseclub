import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWishlist } from '../src/wishlist/wishlist.ts';
import { createWardrobe } from '../src/wardrobe/wardrobe.ts';

const greenJacketProduct = {
  productUrl: 'https://shop.example/green-jacket',
  name: 'Groene jas',
  suggestedImageRef: 'webshop-photo:green-jacket-front',
};

function createWishlistScenario() {
  const wardrobe = createWardrobe();
  const wishlist = createWishlist();
  return { wardrobe, wishlist };
}

test('saves a wishlist item with the accepted webshop photo', () => {
  const { wardrobe, wishlist } = createWishlistScenario();

  const saved = wishlist.addItem(greenJacketProduct, greenJacketProduct.suggestedImageRef);
  const reread = wishlist.getItem(saved.id);

  assert.deepEqual(reread, {
    id: saved.id,
    productUrl: greenJacketProduct.productUrl,
    name: greenJacketProduct.name,
    imageRef: 'webshop-photo:green-jacket-front',
  });
  assert.equal(wardrobe.getGarments().length, 0);
});

test('confirms a wishlist purchase as one wardrobe garment with its chosen photo', () => {
  const { wardrobe, wishlist } = createWishlistScenario();
  const saved = wishlist.addItem(greenJacketProduct, 'local-photo:green-jacket.png');

  assert.deepEqual(wardrobe.getGarments(), []);

  const garment = wishlist.confirmPurchase(saved.id, wardrobe, { category: 'Jas' });
  assert.deepEqual(wardrobe.getGarments(), [garment]);
  assert.deepEqual(garment, {
    id: 'garment-1',
    name: 'Groene jas',
    category: 'Jas',
    imageRef: 'local-photo:green-jacket.png',
  });
  assert.deepEqual(wishlist.getItems(), []);
});

test('confirming the same wishlist purchase twice does not add a second garment', () => {
  const { wardrobe, wishlist } = createWishlistScenario();
  const saved = wishlist.addItem(greenJacketProduct, 'local-photo:green-jacket.png');

  const first = wishlist.confirmPurchase(saved.id, wardrobe, { category: 'Jas' });
  const second = wishlist.confirmPurchase(saved.id, wardrobe, { category: 'Jas' });

  assert.deepEqual(second, first);
  assert.equal(wardrobe.getGarments().length, 1);
});

test('keeps the wishlist item and wardrobe unchanged when category is missing', () => {
  const { wardrobe, wishlist } = createWishlistScenario();
  const saved = wishlist.addItem(greenJacketProduct, 'local-photo:green-jacket.png');

  assert.throws(
    () => wishlist.confirmPurchase(saved.id, wardrobe, {}),
    /Geef een categorie op/,
  );
  assert.deepEqual(wardrobe.getGarments(), []);
  assert.deepEqual(wishlist.getItems(), [saved]);
  assert.deepEqual(wishlist.getItem(saved.id), {
    id: saved.id,
    productUrl: greenJacketProduct.productUrl,
    name: greenJacketProduct.name,
    imageRef: 'local-photo:green-jacket.png',
  });
});

test('saves a wishlist item with my own photo instead of the webshop photo', () => {
  const { wishlist } = createWishlistScenario();
  const ownPhotoRef = 'uploaded-photo:wardrobe-green-jacket-1';

  const saved = wishlist.addItem(greenJacketProduct, ownPhotoRef);
  const reread = wishlist.getItem(saved.id);

  assert.equal(reread.productUrl, greenJacketProduct.productUrl);
  assert.equal(reread.imageRef, ownPhotoRef);
  assert.notEqual(reread.imageRef, greenJacketProduct.suggestedImageRef);
});

test('saves a wishlist item without a webshop photo when I provide my own photo', () => {
  const { wishlist } = createWishlistScenario();
  const productWithoutPhoto = { ...greenJacketProduct, suggestedImageRef: undefined };
  const ownPhotoRef = 'uploaded-photo:green-jacket-detail-1';

  const saved = wishlist.addItem(productWithoutPhoto, ownPhotoRef);

  assert.deepEqual(wishlist.getItem(saved.id), {
    id: saved.id,
    productUrl: productWithoutPhoto.productUrl,
    name: productWithoutPhoto.name,
    imageRef: ownPhotoRef,
  });
});
