import type { Garment } from '../wardrobe/wardrobe.ts';

type WardrobeSource = {
  getGarments(): readonly Garment[];
};

export function createFavoriteRack(wardrobe: WardrobeSource) {
  const garmentIds: string[] = [];

  return {
    addGarment(garmentId: string): void {
      getWardrobeGarment(garmentId);
      if (!garmentIds.includes(garmentId)) {
        garmentIds.push(garmentId);
      }
    },
    removeGarment(garmentId: string): void {
      const index = garmentIds.indexOf(garmentId);
      if (index >= 0) {
        garmentIds.splice(index, 1);
      }
    },
    getGarments(): Garment[] {
      return garmentIds.map((garmentId) => ({ ...getWardrobeGarment(garmentId) }));
    },
  };

  function getWardrobeGarment(garmentId: string): Garment {
    const garment = wardrobe.getGarments().find((candidate) => candidate.id === garmentId);
    if (!garment) {
      throw new Error(`Garment not found: ${garmentId}`);
    }
    return garment;
  }
}
