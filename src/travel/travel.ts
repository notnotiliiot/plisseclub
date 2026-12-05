import type { SavedOutfit } from '../outfits/outfits.ts';
import { garmentsToPack } from './packing-list.ts';

type OutfitSource = {
  getOutfitById(id: string): SavedOutfit;
};

type LoosePackingItem = {
  description: string;
  quantity: number;
};

type PackingLine = {
  id: string;
  garmentId?: string;
  description?: string;
  quantity: number;
  checked: boolean;
};

type PackingList = {
  garmentIds: string[];
  looseItems: LoosePackingItem[];
  lines: PackingLine[];
  noLongerNeeded: PackingLine[];
};

type Trip = {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  dates: string[];
  outfitsByDate: Record<string, SavedOutfit[]>;
};

export function createTravelCollection(outfits: OutfitSource) {
  const trips = new Map<string, { id: string; name: string; startDate: string; endDate: string; plannedOutfitIds: Map<string, string[]>; loosePackingItems: LoosePackingItem[]; checkedPackingLineIds: Set<string>; removedGarmentIds: Set<string> }>();
  let nextId = 1;

  return {
    createTrip(name: string, startDate: string, endDate: string): Trip {
      const trip = { id: `trip-${nextId++}`, name, startDate, endDate, plannedOutfitIds: new Map<string, string[]>(), loosePackingItems: [], checkedPackingLineIds: new Set<string>(), removedGarmentIds: new Set<string>() };
      trips.set(trip.id, trip);
      return readTrip(trip);
    },
    planOutfit(tripId: string, date: string, outfitId: string): void {
      const trip = getStoredTrip(tripId);
      outfits.getOutfitById(outfitId);
      const planned = trip.plannedOutfitIds.get(date) ?? [];
      if (!planned.includes(outfitId)) {
        planned.push(outfitId);
      }
      trip.plannedOutfitIds.set(date, planned);
    },
    getTrip(tripId: string): Trip {
      return readTrip(getStoredTrip(tripId));
    },
    addPackingItem(tripId: string, description: string, quantity: number): void {
      const trip = getStoredTrip(tripId);
      trip.loosePackingItems.push({ description, quantity });
    },
    setPackingLineChecked(tripId: string, lineId: string, checked: boolean): void {
      const trip = getStoredTrip(tripId);
      if (checked) {
        trip.checkedPackingLineIds.add(lineId);
      } else {
        trip.checkedPackingLineIds.delete(lineId);
      }
    },
    confirmGarmentRemovedFromLuggage(tripId: string, garmentId: string): void {
      const trip = getStoredTrip(tripId);
      trip.checkedPackingLineIds.delete(`garment:${garmentId}`);
      trip.removedGarmentIds.add(garmentId);
    },
    getPackingList(tripId: string): PackingList {
      const trip = getStoredTrip(tripId);
      const travelOutfits = [...trip.plannedOutfitIds.values()]
        .flat()
        .map((outfitId) => outfits.getOutfitById(outfitId).garmentIds);
      const garmentIds = garmentsToPack(travelOutfits);
      const lines = [
        ...garmentIds.map((garmentId) => ({
          id: `garment:${garmentId}`,
          garmentId,
          quantity: 1,
          checked: trip.checkedPackingLineIds.has(`garment:${garmentId}`),
        })),
        ...trip.loosePackingItems.map((item, index) => ({
          id: `loose:${index}`,
          ...item,
          checked: trip.checkedPackingLineIds.has(`loose:${index}`),
        })),
      ];
      const noLongerNeeded = [...trip.checkedPackingLineIds]
        .filter((lineId) => lineId.startsWith('garment:'))
        .map((lineId) => lineId.slice('garment:'.length))
        .filter((garmentId) => !garmentIds.includes(garmentId) && !trip.removedGarmentIds.has(garmentId))
        .map((garmentId) => ({
          id: `garment:${garmentId}`,
          garmentId,
          quantity: 1,
          checked: true,
        }));
      return { garmentIds, looseItems: trip.loosePackingItems.map((item) => ({ ...item })), lines, noLongerNeeded };
    },
  };

  function getStoredTrip(tripId: string) {
    const trip = trips.get(tripId);
    if (!trip) {
      throw new Error(`Trip not found: ${tripId}`);
    }
    return trip;
  }

  function readTrip(trip: { id: string; name: string; startDate: string; endDate: string; plannedOutfitIds: Map<string, string[]> }): Trip {
    const dates = dateRange(trip.startDate, trip.endDate);
    const outfitsByDate = Object.fromEntries(dates.map((date) => [
      date,
      (trip.plannedOutfitIds.get(date) ?? []).map((outfitId) => outfits.getOutfitById(outfitId)),
    ]));
    return { id: trip.id, name: trip.name, startDate: trip.startDate, endDate: trip.endDate, dates, outfitsByDate };
  }
}

function dateRange(startDate: string, endDate: string): string[] {
  const dates: string[] = [];
  const current = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);
  while (current <= end) {
    dates.push(current.toISOString().slice(0, 10));
    current.setUTCDate(current.getUTCDate() + 1);
  }
  return dates;
}
