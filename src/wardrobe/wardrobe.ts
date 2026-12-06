export type GarmentInput = {
  name: string;
  color?: string;
  category: string;
  imageRef?: string;
};

export type Garment = GarmentInput & {
  id: string;
};

export type WardrobeFilters = {
  category?: string;
  color?: string;
};

export type GarmentUpdate = {
  name?: string;
  color?: string;
};

export function createWardrobe() {
  const garments: Garment[] = [];
  let nextId = 1;

  return {
    addGarment(input: GarmentInput): Garment {
      const garment = { ...input, id: `garment-${nextId++}` };
      garments.push(garment);
      return garment;
    },
    updateGarment(id: string, changes: GarmentUpdate): Garment {
      const garment = garments.find((candidate) => candidate.id === id);
      if (!garment) throw new Error(`Garment not found: ${id}`);
      Object.assign(garment, changes);
      return { ...garment };
    },
    getGarments(filters: WardrobeFilters = {}): readonly Garment[] {
      return garments.filter((garment) => (
        (filters.category === undefined || garment.category === filters.category)
        && (filters.color === undefined || garment.color === filters.color)
      ));
    },
  };
}
