/** BR-05: each physical garment is packed once across the selected travel outfits. */
export function garmentsToPack(
  travelOutfits: readonly (readonly string[])[],
): string[] {
  const garments = new Set<string>();
  for (const outfit of travelOutfits) {
    for (const garmentId of outfit) {
      garments.add(garmentId);
    }
  }
  return [...garments];
}
