import type { SavedOutfit } from '../outfits/outfits.ts';

type OutfitSource = {
  getOutfitById(id: string): SavedOutfit;
};

export function createCalendar(outfits: OutfitSource) {
  const plannedOutfitIds = new Map<string, string[]>();

  return {
    planOutfit(date: string, outfitId: string): void {
      outfits.getOutfitById(outfitId);
      const planned = plannedOutfitIds.get(date) ?? [];
      planned.push(outfitId);
      plannedOutfitIds.set(date, planned);
    },
    getOutfitsForDate(date: string): SavedOutfit[] {
      return (plannedOutfitIds.get(date) ?? []).map((outfitId) => outfits.getOutfitById(outfitId));
    },
  };
}
