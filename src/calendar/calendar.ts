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
      if (!planned.includes(outfitId)) {
        planned.push(outfitId);
      }
      plannedOutfitIds.set(date, planned);
    },
    moveOutfit(fromDate: string, toDate: string, outfitId: string): void {
      const source = plannedOutfitIds.get(fromDate) ?? [];
      if (!source.includes(outfitId)) {
        throw new Error(`Planned outfit not found: ${fromDate}/${outfitId}`);
      }
      removePlannedOutfit(fromDate, outfitId);
      const planned = plannedOutfitIds.get(toDate) ?? [];
      if (!planned.includes(outfitId)) {
        planned.push(outfitId);
      }
      plannedOutfitIds.set(toDate, planned);
    },
    removeOutfit(date: string, outfitId: string): void {
      removePlannedOutfit(date, outfitId);
    },
    getOutfitsForDate(date: string): SavedOutfit[] {
      return (plannedOutfitIds.get(date) ?? []).map((outfitId) => outfits.getOutfitById(outfitId));
    },
  };

  function removePlannedOutfit(date: string, outfitId: string): void {
    const planned = plannedOutfitIds.get(date) ?? [];
    const index = planned.indexOf(outfitId);
    if (index < 0) {
      throw new Error(`Planned outfit not found: ${date}/${outfitId}`);
    }
    planned.splice(index, 1);
    plannedOutfitIds.set(date, planned);
  }
}
