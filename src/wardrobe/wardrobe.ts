export type GarmentInput = {
  name: string;
  color?: string;
  category: string;
  imageRef?: string;
};

export type Garment = GarmentInput & {
  id: string;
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
    getGarments(): readonly Garment[] {
      return [...garments];
    },
  };
}
