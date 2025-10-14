import { create } from "zustand";
import { persist } from "zustand/middleware";

interface WishlistItem {
  id: string;
  title: string;
  price: number;
  image: string;
}
interface WishlistStore {
  wishlist: WishlistItem[];
  addWishlist: (item: WishlistItem) => void;
  removeWishlist: (id: string) => void;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set) => ({
      wishlist: [],
      // add item to wishlist
      addWishlist: (item) =>
        set((state) => {
          const normalizedId = String(item.id);
          const wishlist = state.wishlist.map((i) => ({ ...i, id: String(i.id) }));
          const existingItem = wishlist.find((i) => i.id === normalizedId);
          if (existingItem) {
            return state; // if the item already exists, return the current state
          }
          return { wishlist: [...wishlist, { ...item, id: normalizedId }] }; // if it doesn't, add it to the wishlist
        }),
      // remove item from wishlist
      removeWishlist: (id) =>
        set((state) => ({
          wishlist: state.wishlist
            .map((item) => ({ ...item, id: String(item.id) }))
            .filter((item) => item.id !== String(id)),
        })),
      // clear the wishlist
      clearWishlist: () => set({ wishlist: [] }),
    }),
    {
      name: "wishlist-storage",
    }
  )
);
