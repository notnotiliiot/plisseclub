export type SavedOutfit = {
  id: string;
  name: string;
  garmentIds: readonly string[];
};

export type PreparedOutfitChange = {
  originalId: string;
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
    prepareChange(outfitId: string, garmentIds: readonly string[]): PreparedOutfitChange {
      if (![...outfits.values()].some((outfit) => outfit.id === outfitId)) {
        throw new Error(`Outfit not found: ${outfitId}`);
      }
      return { originalId: outfitId, garmentIds: [...garmentIds] };
    },
    updateOutfit(change: PreparedOutfitChange): SavedOutfit {
      const entry = [...outfits.entries()].find(([, outfit]) => outfit.id === change.originalId);
      if (!entry) {
        throw new Error(`Outfit not found: ${change.originalId}`);
      }
      const [name, outfit] = entry;
      const updated = { ...outfit, garmentIds: [...change.garmentIds] };
      outfits.set(name, updated);
      return updated;
    },
    saveAsNew(change: PreparedOutfitChange, name: string): SavedOutfit {
      const original = [...outfits.values()].find((outfit) => outfit.id === change.originalId);
      if (!original) {
        throw new Error(`Outfit not found: ${change.originalId}`);
      }
      const copy = { id: `outfit-${nextId++}`, name, garmentIds: [...change.garmentIds] };
      outfits.set(name, copy);
      return copy;
    },
    getOutfitCount(): number {
      return outfits.size;
    },
    getOutfitById(id: string): SavedOutfit {
      const outfit = [...outfits.values()].find((candidate) => candidate.id === id);
      if (!outfit) {
        throw new Error(`Outfit not found: ${id}`);
      }
      return {
        ...outfit,
        garmentIds: [...outfit.garmentIds],
      };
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
