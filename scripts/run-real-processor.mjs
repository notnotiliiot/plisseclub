import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { createWishlist } from '../src/wishlist/wishlist.ts';
import { createWishlistPhotoSelection } from '../src/wishlist/photo-selection.ts';
import { createPillowImageProcessor } from './pillow-image-processor.mjs';

const inputPath = process.argv[2];
const processedOutputPath = process.argv[3];
const scriptPath = process.argv[4];
if (!inputPath || !processedOutputPath || !scriptPath) {
  throw new Error('usage: node scripts/run-real-processor.mjs INPUT PROCESSED_OUTPUT PYTHON_SCRIPT');
}

const originalBytes = new Uint8Array(await readFile(inputPath));
const photo = { fileName: inputPath.split(/[\\/]/).pop(), bytes: originalBytes };
const product = { productUrl: 'https://shop.example/product/real-photo-demo', name: 'Lokale fotodemonstratie' };
const processor = createPillowImageProcessor(scriptPath);

const processedWishlist = createWishlist();
const processedSelection = createWishlistPhotoSelection(processor);
const processedPreview = await processedSelection.choose(product.productUrl, photo);
assert.ok(processedPreview.processedBytes?.length > 0);
assert.deepEqual(processedWishlist.getItems(), []);
processedSelection.chooseImage('processed');
const processedSaved = processedSelection.confirm(processedWishlist, product);
const processedItem = processedWishlist.getItem(processedSaved.id);
const processedBytes = processedSelection.readImage(processedItem.imageRef);
assert.equal(processedItem.productUrl, product.productUrl);
assert.deepEqual(processedBytes, processedPreview.processedBytes);
assert.deepEqual(processedBytes.subarray(0, 8), new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]));
await writeFile(processedOutputPath, processedBytes);

const originalWishlist = createWishlist();
const originalSelection = createWishlistPhotoSelection(processor);
const originalPreview = await originalSelection.choose(product.productUrl, photo);
assert.ok(originalPreview.processedBytes?.length > 0);
assert.deepEqual(originalWishlist.getItems(), []);
originalSelection.chooseImage('original');
const originalSaved = originalSelection.confirm(originalWishlist, product);
const originalItem = originalWishlist.getItem(originalSaved.id);
assert.equal(originalItem.productUrl, product.productUrl);
assert.deepEqual(originalSelection.readImage(originalItem.imageRef), originalBytes);

console.log(JSON.stringify({
  inputPath,
  processedOutputPath,
  processedImageRef: processedItem.imageRef,
  processedBytes: processedBytes.byteLength,
  originalImageRef: originalItem.imageRef,
  originalBytes: originalBytes.byteLength,
  productUrlPreserved: processedItem.productUrl === product.productUrl && originalItem.productUrl === product.productUrl,
  wishlistEmptyDuringPreviews: true,
}));
