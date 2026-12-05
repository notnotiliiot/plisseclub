import type { SavedOutfit } from '../outfits/outfits.ts';
import { garmentsToPack } from './packing-list.ts';

type OutfitSource = {
  getOutfitById(id: string): SavedOutfit;
};

type LoosePackingItem = {
  description: string;
  quantity: number;
};

type PackingList = {
  garmentIds: string[];
  looseItems: LoosePackingItem[];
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
  const trips = new Map<string, { id: string; name: string; startDate: string; endDate: string; plannedOutfitIds: Map<string, string[]>; loosePackingItems: LoosePackingItem[] }>();
  let nextId = 1;

  return {
    createTrip(name: string, startDate: string, endDate: string): Trip {
      const trip = { id: `trip-${nextId++}`, name, startDate, endDate, plannedOutfitIds: new Map<string, string[]>(), loosePackingItems: [] };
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
    getPackingList(tripId: string): PackingList {
      const trip = getStoredTrip(tripId);
      const travelOutfits = [...trip.plannedOutfitIds.values()]
        .flat()
        .map((outfitId) => outfits.getOutfitById(outfitId).garmentIds);
      return {
        garmentIds: garmentsToPack(travelOutfits),
        looseItems: trip.loosePackingItems.map((item) => ({ ...item })),
      };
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
