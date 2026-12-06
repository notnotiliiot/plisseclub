import type { Garment } from '../wardrobe/wardrobe.ts';
import type { SavedOutfit } from './outfits.ts';

type FittingRoomSlot = 'Top' | 'Onderstuk' | 'Shoes';
type WardrobeSource = { getGarments(): readonly Garment[] };
type OutfitCollection = { saveOutfit(name: string, garmentIds: readonly string[]): SavedOutfit };

export function createFittingRoom(wardrobe: WardrobeSource, outfits: OutfitCollection) {
  const selected = new Map<FittingRoomSlot, string>();

  return {
    choose(slot: FittingRoomSlot, garmentId: string): void {
      const garment = wardrobe.getGarments().find((candidate) => candidate.id === garmentId);
      if (!garment) throw new Error(`Garment not found: ${garmentId}`);
      if (garment.category !== slot) {
        throw new Error(`Garment ${garmentId} does not belong to slot ${slot}`);
      }
      selected.set(slot, garmentId);
    },
    getCurrentGarmentIds(): string[] {
      return [selected.get('Top'), selected.get('Onderstuk'), selected.get('Shoes')].filter(
        (id): id is string => id !== undefined,
      );
    },
    save(name: string): SavedOutfit {
      const garmentIds = this.getCurrentGarmentIds();
      if (garmentIds.length !== 3) throw new Error('Kies een top, onderstuk en schoenen voordat je bewaart.');
      return outfits.saveOutfit(name, garmentIds);
    },
  };
}
