import type { ImageProcessor } from '../wishlist/image-processor.ts';
import type { Garment, GarmentInput } from './wardrobe.ts';

type SelectedPhoto = {
  fileName: string;
  bytes: Uint8Array;
};

export type WardrobePhotoPreview = {
  imageRef: string;
  bytes: Uint8Array;
  originalBytes?: Uint8Array;
  processedBytes?: Uint8Array;
};

export function createWardrobePhotoSelection(processor?: ImageProcessor) {
  let preview: WardrobePhotoPreview | undefined;
  const imageBytes = new Map<string, Uint8Array>();
  const imageNameCounts = new Map<string, number>();

  return {
    async choose(photo: SelectedPhoto): Promise<WardrobePhotoPreview> {
      const count = (imageNameCounts.get(photo.fileName) ?? 0) + 1;
      imageNameCounts.set(photo.fileName, count);
      const baseRef = count === 1
        ? `local-photo:${photo.fileName}`
        : `local-photo:${photo.fileName}#${count}`;
      const originalBytes = new Uint8Array(photo.bytes);
      preview = {
        imageRef: baseRef,
        bytes: new Uint8Array(originalBytes),
        ...(processor ? { originalBytes } : {}),
      };
      if (processor) {
        const processedBytes = await processor.removeBackground(originalBytes);
        preview.processedBytes = new Uint8Array(processedBytes);
      }
      imageBytes.set(baseRef, new Uint8Array(preview.bytes));
      return clonePreview(preview);
    },
    getPreview(): WardrobePhotoPreview | undefined {
      return preview ? clonePreview(preview) : undefined;
    },
    readImage(imageRef: string): Uint8Array {
      const bytes = imageBytes.get(imageRef);
      if (!bytes) throw new Error(`Afbeelding niet gevonden: ${imageRef}`);
      return new Uint8Array(bytes);
    },
    chooseImage(image: 'original' | 'processed'): void {
      if (!preview) throw new Error('Kies eerst een foto.');
      if (image === 'processed' && !preview.processedBytes) {
        throw new Error('Er is geen verwerkte afbeelding beschikbaar.');
      }
      const bytes = image === 'processed' ? preview.processedBytes! : preview.originalBytes!;
      preview.imageRef = `${preview.imageRef}:${image}`;
      preview.bytes = new Uint8Array(bytes);
      imageBytes.set(preview.imageRef, new Uint8Array(bytes));
    },
    confirm(wardrobe: { addGarment(input: GarmentInput): Garment }, details: { name?: string; category: string }): Garment {
      if (!preview) throw new Error('Kies eerst een foto voordat je het kledingstuk bewaart.');
      const garment = wardrobe.addGarment({
        ...details,
        name: details.name?.trim() || details.category,
        imageRef: preview.imageRef,
      });
      preview = undefined;
      return garment;
    },
    cancel(): void {
      preview = undefined;
    },
  };

  function clonePreview(value: WardrobePhotoPreview): WardrobePhotoPreview {
    const copy = { ...value, bytes: new Uint8Array(value.bytes) } as WardrobePhotoPreview;
    if (value.originalBytes) copy.originalBytes = new Uint8Array(value.originalBytes);
    if (value.processedBytes) copy.processedBytes = new Uint8Array(value.processedBytes);
    return copy;
  }
}
