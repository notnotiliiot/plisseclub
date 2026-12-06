import type { WishlistProduct, WishlistItem } from './wishlist.ts';

type SelectedPhoto = {
  fileName: string;
  bytes: Uint8Array;
};

export type WishlistPhotoPreview = {
  productUrl: string;
  imageRef: string;
  bytes: Uint8Array;
};

export function createWishlistPhotoSelection() {
  let preview: WishlistPhotoPreview | undefined;
  const imageBytes = new Map<string, Uint8Array>();
  const imageNameCounts = new Map<string, number>();

  return {
    choose(productUrl: string, photo: SelectedPhoto): WishlistPhotoPreview {
      const count = (imageNameCounts.get(photo.fileName) ?? 0) + 1;
      imageNameCounts.set(photo.fileName, count);
      const imageRef = count === 1
        ? `local-photo:${photo.fileName}`
        : `local-photo:${photo.fileName}#${count}`;
      preview = {
        productUrl,
        imageRef,
        bytes: new Uint8Array(photo.bytes),
      };
      imageBytes.set(imageRef, new Uint8Array(preview.bytes));
      return { ...preview, bytes: new Uint8Array(preview.bytes) };
    },
    getPreview(): WishlistPhotoPreview | undefined {
      return preview ? { ...preview, bytes: new Uint8Array(preview.bytes) } : undefined;
    },
    readImage(imageRef: string): Uint8Array {
      const bytes = imageBytes.get(imageRef);
      if (!bytes) {
        throw new Error(`Afbeelding niet gevonden: ${imageRef}`);
      }
      return new Uint8Array(bytes);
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
}
