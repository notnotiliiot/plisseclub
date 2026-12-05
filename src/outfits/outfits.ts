export type SavedOutfit = {
  id: string;
  name: string;
  garmentIds: readonly string[];
};

export function createOutfitCollection() {
  const outfits = new Map<string, SavedOutfit>();
  let nextId = 1;

  return {
    saveOutfit(name: string, garmentIds: readonly string[]): SavedOutfit {
      const outfit = {
        id: `outfit-${nextId++}`,
        name,
        garmentIds: [...garmentIds],
      };
      outfits.set(name, outfit);
      return outfit;
    },
    getOutfit(name: string): SavedOutfit {
      const outfit = outfits.get(name);
      if (!outfit) {
        throw new Error(`Outfit not found: ${name}`);
      }
      return {
        ...outfit,
        garmentIds: [...outfit.garmentIds],
      };
    },
  };
}
