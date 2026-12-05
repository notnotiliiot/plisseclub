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
    moveGarment(garmentId: string, position: number): void {
      getWardrobeGarment(garmentId);
      const currentIndex = garmentIds.indexOf(garmentId);
      if (currentIndex < 0) {
        throw new Error(`Garment is not on favorite rack: ${garmentId}`);
      }
      garmentIds.splice(currentIndex, 1);
      garmentIds.splice(position, 0, garmentId);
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
