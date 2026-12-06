import type { Garment } from '../wardrobe/wardrobe.ts';

export type WishlistProduct = {
  productUrl: string;
  name: string;
  suggestedImageRef?: string;
};

export type WishlistItem = {
  id: string;
  productUrl: string;
  name: string;
  imageRef: string;
};

export function createWishlist() {
  const items = new Map<string, WishlistItem>();
  const purchasedItems = new Map<string, Garment>();
  let nextId = 1;

  return {
    addItem(product: WishlistProduct, imageRef: string): WishlistItem {
      const item = {
        id: `wishlist-${nextId++}`,
        productUrl: product.productUrl,
        name: product.name,
        imageRef,
      };
      items.set(item.id, item);
      return { ...item };
    },
    getItem(id: string): WishlistItem {
      const item = items.get(id);
      if (!item) {
        throw new Error(`Wishlist item not found: ${id}`);
      }
      return { ...item };
    },
    getItems(): WishlistItem[] {
      return [...items.values()].map((item) => ({ ...item }));
    },
    confirmPurchase(
      wishlistItemId: string,
      wardrobe: { addGarment(input: { name: string; category: string; imageRef?: string }): Garment },
      details: { category?: string } = {},
    ): Garment {
      const purchased = purchasedItems.get(wishlistItemId);
      if (purchased) return { ...purchased };

      const item = items.get(wishlistItemId);
      if (!item) throw new Error(`Wishlist item not found: ${wishlistItemId}`);
      if (!details.category) throw new Error('Geef een categorie op voordat je de aankoop bevestigt.');

      const garment = wardrobe.addGarment({
        name: item.name,
        category: details.category,
        imageRef: item.imageRef,
      });
      purchasedItems.set(wishlistItemId, { ...garment });
      items.delete(wishlistItemId);
      return { ...garment };
    },
  };
}
