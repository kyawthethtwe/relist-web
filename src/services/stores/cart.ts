import { create } from "zustand";
import { persist } from "zustand/middleware";

interface CartItem {
  id: string;
  title: string;
  price: number;
  image: string;
  quantity: number;
}

interface CartStore {
  items: CartItem[];
  instantBuyItem: CartItem | null;
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  getTotal: () => number;
  setInstantBuyItem: (item: CartItem | null) => void;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      instantBuyItem: null,
      // add item to cart
      addItem: (item) =>
        set((state) => {
          const normalizedId = String(item.id);
          const items = state.items.map((i) => ({ ...i, id: String(i.id) }));
          const existingItem = items.find((i) => i.id === normalizedId); // Check if item already exists
          if (existingItem) {
            // If item exists, add the new quantity to existing quantity
            // Use item.quantity if provided, otherwise default to 1
            const quantityToAdd = item.quantity || 1;
            return {
              items: items.map((i) =>
                i.id === normalizedId
                  ? { ...i, quantity: i.quantity + quantityToAdd }
                  : i
              ),
            };
          }
          // If item doesn't exist, add it with the provided quantity or default to 1
          return {
            items: [...items, { ...item, id: normalizedId, quantity: item.quantity || 1 }],
          };
        }),
      // remove item from cart
      removeItem: (id) =>
        set((state) => ({
          items: state.items
            .map((item) => ({ ...item, id: String(item.id) }))
            .filter((item) => item.id !== String(id)),
        })),
      // update quantity of item in cart
      updateQuantity: (id, quantity) =>
        set((state) => ({
          items: state.items
            .map((item) => ({ ...item, id: String(item.id) }))
            .map((item) =>
              item.id === String(id) ? { ...item, quantity } : item
            ), // find the item and update the quantity
        })),
      // clear the cart
      clearCart: () => set({ items: [] }),
      // get the total price of all items in the cart
      getTotal: () => {
        const items = get().items;
        return items.reduce(
          (total, item) => total + item.price * item.quantity,
          0
        );
      },
      setInstantBuyItem: (item) => set({ instantBuyItem: item }),
    }),
    {
      name: "cart-storage", // name of the storage
    }
  )
);
