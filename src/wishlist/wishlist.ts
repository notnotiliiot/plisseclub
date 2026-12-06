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
  };
}
