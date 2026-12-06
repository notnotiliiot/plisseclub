import type { WishlistProduct, WishlistItem } from './wishlist.ts';
import type { ImageProcessor } from './image-processor.ts';

type SelectedPhoto = {
  fileName: string;
  bytes: Uint8Array;
};

export type WishlistPhotoPreview = {
  productUrl: string;
  imageRef: string;
  bytes: Uint8Array;
  originalBytes?: Uint8Array;
  processedBytes?: Uint8Array;
};

export function createWishlistPhotoSelection(processor?: ImageProcessor) {
  let preview: WishlistPhotoPreview | undefined;
  const imageBytes = new Map<string, Uint8Array>();
  const imageNameCounts = new Map<string, number>();

  return {
    async choose(productUrl: string, photo: SelectedPhoto): Promise<WishlistPhotoPreview> {
      const count = (imageNameCounts.get(photo.fileName) ?? 0) + 1;
      imageNameCounts.set(photo.fileName, count);
      const imageRef = count === 1
        ? `local-photo:${photo.fileName}`
        : `local-photo:${photo.fileName}#${count}`;
      const originalBytes = new Uint8Array(photo.bytes);
      const basePreview: WishlistPhotoPreview = {
        productUrl,
        imageRef,
        bytes: new Uint8Array(originalBytes),
      };
      if (processor) basePreview.originalBytes = originalBytes;
      preview = basePreview;
      let processedBytes: Uint8Array | undefined;
      if (processor) {
        processedBytes = await processor.removeBackground(originalBytes);
      }
      if (processedBytes) preview.processedBytes = new Uint8Array(processedBytes);
      imageBytes.set(imageRef, new Uint8Array(preview.bytes));
      return clonePreview(preview);
    },
    getPreview(): WishlistPhotoPreview | undefined {
      return preview ? clonePreview(preview) : undefined;
    },
    readImage(imageRef: string): Uint8Array {
      const bytes = imageBytes.get(imageRef);
      if (!bytes) {
        throw new Error(`Afbeelding niet gevonden: ${imageRef}`);
      }
      return new Uint8Array(bytes);
    },
    chooseImage(image: 'original' | 'processed'): void {
      if (!preview) throw new Error('Kies eerst een foto.');
      if (image === 'processed' && !preview.processedBytes) throw new Error('Er is geen verwerkte afbeelding beschikbaar.');
      const bytes = image === 'processed' ? preview.processedBytes! : preview.originalBytes!;
      preview.imageRef = `${preview.imageRef}:${image}`;
      preview.bytes = new Uint8Array(bytes);
      imageBytes.set(preview.imageRef, new Uint8Array(bytes));
    },
    confirm(wishlist: ReturnType<typeof import('./wishlist.ts').createWishlist>, product: WishlistProduct): WishlistItem {
      if (!preview) {
        throw new Error('Kies eerst een foto voordat je het wishlistitem bewaart.');
      }
      if (preview.productUrl !== product.productUrl) {
        throw new Error('De gekozen foto hoort bij een andere productlink.');
      }
      const saved = wishlist.addItem(product, preview.imageRef);
      preview = undefined;
      return saved;
    },
    cancel(): void {
      preview = undefined;
    },
  };

  function clonePreview(value: WishlistPhotoPreview): WishlistPhotoPreview {
    const copy = { ...value, bytes: new Uint8Array(value.bytes) } as WishlistPhotoPreview;
    if (value.originalBytes) copy.originalBytes = new Uint8Array(value.originalBytes);
    if (value.processedBytes) copy.processedBytes = new Uint8Array(value.processedBytes);
    return copy;
  }
}
