import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createProductPageReader } from '../src/wishlist/product-page.ts';
import { createWishlist } from '../src/wishlist/wishlist.ts';

const productUrl = 'https://shop.example/green-jacket';

function fakeClient(responses) {
  const calls = [];
  return {
    calls,
    async get(url, options) {
      calls.push({ url, options });
      const response = responses[url];
      if (response instanceof Error) throw response;
      return response;
    },
  };
}

const htmlWithProductMetadata = `<!doctype html><meta property="og:title" content="Groene jas"><meta property="og:image" content="/images/green-jacket.jpg">`;

test('reads a product name and relative webshop photo as a proposal without saving it', async () => {
  const client = fakeClient({ [productUrl]: { status: 200, headers: { 'content-type': 'text/html' }, body: htmlWithProductMetadata } });
  const reader = createProductPageReader(client);
  const wishlist = createWishlist();

  const proposal = await reader.read(productUrl);

  assert.deepEqual(proposal, {
    productUrl,
    name: 'Groene jas',
    suggestedImageRef: 'https://shop.example/images/green-jacket.jpg',
  });
  assert.equal(wishlist.getItems().length, 0);

  const saved = wishlist.addItem(proposal, proposal.suggestedImageRef);
  assert.equal(wishlist.getItem(saved.id).productUrl, productUrl);
});

test('keeps the original link and allows the existing wishlist action when no usable photo exists', async () => {
  const client = fakeClient({ [productUrl]: { status: 200, headers: { 'content-type': 'text/html' }, body: '<meta property="og:title" content="Groene jas">' } });
  const reader = createProductPageReader(client);
  const proposal = await reader.read(productUrl);
  const saved = createWishlist().addItem(proposal, 'uploaded-photo:green-jacket-1');

  assert.deepEqual(proposal, { productUrl, name: 'Groene jas' });
  assert.equal(saved.productUrl, productUrl);
  assert.equal(saved.imageRef, 'uploaded-photo:green-jacket-1');
});

test('returns an understandable failure without saving when the shop does not respond', async () => {
  const client = fakeClient({ [productUrl]: new Error('request timed out') });
  const reader = createProductPageReader(client);
  const wishlist = createWishlist();

  await assert.rejects(reader.read(productUrl), /Productpagina kon niet worden opgehaald/);
  assert.equal(wishlist.getItems().length, 0);
  assert.equal(productUrl, productUrl);
});

test('follows only public http redirects and rejects private redirect targets', async () => {
  const client = fakeClient({
    [productUrl]: { status: 302, headers: { location: 'http://127.0.0.1/private' }, body: '' },
  });
  const reader = createProductPageReader(client);

  await assert.rejects(reader.read(productUrl), /publieke HTTP\(S\)-bestemming/);
  assert.equal(client.calls.length, 1);
});
