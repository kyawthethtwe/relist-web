import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  id: string;
  title: string;
  price: number;
  image: string;
  quantity: number;
  stock?: number;
  /**
   * Added for the cart design, which groups the basket by seller and shows a
   * condition grade and struck original price per line. All optional so carts
   * already persisted in `cart-storage` keep working — the cart falls back to a
   * single unnamed group when they are missing.
   */
  sellerId?: string;
  sellerName?: string;
  condition?: string;
  originalPrice?: number;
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
  /**
   * Drops the given products from the cart, and the Buy-now item if it is one
   * of them, once they have been paid for. Narrower than clearCart on purpose:
   * the confirmation page runs this on every load of a Stripe return URL, and
   * a reload must not wipe things the buyer has added since.
   */
  clearPurchased: (productIds: string[]) => void;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      instantBuyItem: null,
      // add item to cart
      addItem: (item) =>
        set((state) => {
          const normalizeStock = (value?: number) => {
            if (value === undefined || value === null || !Number.isFinite(value)) return undefined;
            const parsed = Math.floor(value);
            return parsed > 0 ? parsed : undefined;
          };

          const normalizedId = String(item.id);
          const items = state.items.map((i) => ({ ...i, id: String(i.id) }));
          const incomingStock = normalizeStock(item.stock);
          const existingItem = items.find((i) => i.id === normalizedId); // Check if item already exists
          if (existingItem) {
            // If item exists, add the new quantity to existing quantity
            // Use item.quantity if provided, otherwise default to 1
            const quantityToAdd = item.quantity || 1;
            const stock = normalizeStock(existingItem.stock) ?? incomingStock;
            const nextQuantity = existingItem.quantity + quantityToAdd;
            return {
              items: items.map((i) =>
                i.id === normalizedId
                  ? {
                      ...i,
                      stock,
                      quantity: stock ? Math.min(nextQuantity, stock) : nextQuantity,
                    }
                  : i
              ),
            };
          }
          // If item doesn't exist, add it with the provided quantity or default to 1
          const safeQuantity = Math.max(Math.floor(item.quantity || 1), 1);
          return {
            items: [
              ...items,
              {
                ...item,
                id: normalizedId,
                stock: incomingStock,
                quantity: incomingStock ? Math.min(safeQuantity, incomingStock) : safeQuantity,
              },
            ],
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
            .map((item) => {
              if (item.id !== String(id)) return item;

              const normalizedQuantity = Number.isFinite(quantity)
                ? Math.floor(quantity)
                : item.quantity;
              const safeQuantity = Math.max(normalizedQuantity, 1);
              const stock =
                typeof item.stock === "number" && item.stock > 0
                  ? Math.floor(item.stock)
                  : undefined;

              return {
                ...item,
                quantity: stock ? Math.min(safeQuantity, stock) : safeQuantity,
              };
            }), // find the item and update the quantity
        })),
      // clear the cart
      clearCart: () => set({ items: [] }),
      // get the total price of all items in the cart
      getTotal: () => {
        const items = get().items;
        return items.reduce((total, item) => total + item.price * item.quantity, 0);
      },
      setInstantBuyItem: (item) => set({ instantBuyItem: item }),
      clearPurchased: (productIds) =>
        set((state) => {
          const purchased = new Set(productIds.map(String));
          return {
            items: state.items.filter((item) => !purchased.has(String(item.id))),
            instantBuyItem:
              state.instantBuyItem && purchased.has(String(state.instantBuyItem.id))
                ? null
                : state.instantBuyItem,
          };
        }),
    }),
    {
      name: "cart-storage", // name of the storage
    }
  )
);
