import type { CartItem } from "@/services/stores/cart";

export interface SellerGroup {
  key: string;
  sellerName: string;
  items: CartItem[];
}

/**
 * The design lays the basket out one card per seller — which the cart can do
 * for real now that `CartItem` carries `sellerId`/`sellerName`. Items added
 * before that field existed (already sitting in `cart-storage`) fall into a
 * single unnamed group rather than disappearing.
 */
export function groupBySeller(items: CartItem[]): SellerGroup[] {
  const groups = new Map<string, SellerGroup>();

  for (const item of items) {
    const key = item.sellerId ?? "unknown";
    const existing = groups.get(key);
    if (existing) {
      existing.items.push(item);
    } else {
      groups.set(key, {
        key,
        sellerName: item.sellerName?.trim() || "Relist seller",
        items: [item],
      });
    }
  }

  return [...groups.values()];
}

export interface OrderTotals {
  itemCount: number;
  sellerCount: number;
  subtotal: number;
  /** Sum of (originalPrice − price) across lines that have an original price. */
  saved: number;
}

export function summarise(items: CartItem[]): OrderTotals {
  let itemCount = 0;
  let subtotal = 0;
  let saved = 0;
  const sellers = new Set<string>();

  for (const item of items) {
    itemCount += item.quantity;
    subtotal += item.price * item.quantity;
    sellers.add(item.sellerId ?? "unknown");
    if (item.originalPrice && item.originalPrice > item.price) {
      saved += (item.originalPrice - item.price) * item.quantity;
    }
  }

  return { itemCount, sellerCount: sellers.size, subtotal, saved };
}

export const money = (value: number) =>
  `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
