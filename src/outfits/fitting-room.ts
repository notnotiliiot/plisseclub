import type { Garment } from '../wardrobe/wardrobe.ts';
import type { SavedOutfit } from './outfits.ts';

type FittingRoomSlot = 'Top' | 'Onderstuk' | 'Shoes' | 'Jurk';
type WardrobeSource = { getGarments(): readonly Garment[] };
type OutfitCollection = { saveOutfit(name: string, garmentIds: readonly string[]): SavedOutfit };

export function createFittingRoom(wardrobe: WardrobeSource, outfits: OutfitCollection) {
  const selected = new Map<FittingRoomSlot, string>();
  const remembered = new Map<'Top' | 'Onderstuk', string>();

  return {
    choose(slot: FittingRoomSlot, garmentId: string): void {
      const garment = wardrobe.getGarments().find((candidate) => candidate.id === garmentId);
      if (!garment) throw new Error(`Garment not found: ${garmentId}`);
      if (garment.category !== slot) {
        throw new Error(`Garment ${garmentId} does not belong to slot ${slot}`);
      }
      if (slot === 'Jurk') {
        for (const layer of ['Top', 'Onderstuk'] as const) {
          const garmentId = selected.get(layer);
          if (garmentId) remembered.set(layer, garmentId);
        }
        selected.delete('Top');
        selected.delete('Onderstuk');
      } else if (slot === 'Top' || slot === 'Onderstuk') {
        selected.delete('Jurk');
        const otherLayer = slot === 'Top' ? 'Onderstuk' : 'Top';
        const rememberedId = remembered.get(otherLayer);
        if (!selected.has(otherLayer) && rememberedId) selected.set(otherLayer, rememberedId);
      }
      selected.set(slot, garmentId);
    },
    getCurrentGarmentIds(): string[] {
      return [selected.get('Top'), selected.get('Onderstuk'), selected.get('Jurk'), selected.get('Shoes')].filter(
        (id): id is string => id !== undefined,
      );
    },
    save(name: string): SavedOutfit {
      const garmentIds = this.getCurrentGarmentIds();
      const hasDress = selected.has('Jurk');
      const hasSeparates = selected.has('Top') && selected.has('Onderstuk');
      if (!selected.has('Shoes') || (!hasDress && !hasSeparates)) {
        throw new Error('Kies een jurk of een top, onderstuk en schoenen voordat je bewaart.');
      }
      return outfits.saveOutfit(name, garmentIds);
    },
  };
}
