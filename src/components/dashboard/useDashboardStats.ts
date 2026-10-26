"use client";

import { flattenSaleRows, summarisePayouts } from "@/components/dashboard/sales-rows";
import type { DashboardSection } from "@/components/dashboard/sections";
import { formatPrice } from "@/lib/money";
import { RETURN_WINDOW_DAYS } from "@/lib/order-status";
import { ProductStatus, type ProductWithImages } from "@/types/IProduct";
import { useGetUserFavorites, useGetUserProducts } from "@/services/queries/productQueries";
import {
  useGetMySales,
  useGetMyStats,
  useGetPurchases,
} from "@/services/queries/usePurchasesQuery";
import { useUserStore } from "@/services/stores/user";
import React from "react";

export interface StatCard {
  label: string;
  value: string;
  /** Small mono figure beside the value; lime when it reads as a win. */
  delta?: string;
  deltaTone?: "positive" | "neutral";
  note?: string;
}

const money = (value: number) => formatPrice(Math.round(value));

/** The design's four chips; anything unmapped shows under All only. */
export function bucketOf(status: ProductStatus): "active" | "draft" | "sold" | "other" {
  if (status === ProductStatus.ACTIVE || status === ProductStatus.RESERVED) return "active";
  if (status === ProductStatus.HIDDEN) return "draft";
  if (status === ProductStatus.SOLD) return "sold";
  return "other";
}

export function countListingBuckets(products: ProductWithImages[] | undefined) {
  const counts = { all: products?.length ?? 0, active: 0, draft: 0, sold: 0 };
  for (const product of products ?? []) {
    const bucket = bucketOf(product.status);
    if (bucket !== "other") counts[bucket] += 1;
  }
  return counts;
}

/**
 * Feeds both the sidebar counts and the four stat cards. The four count
 * sources stay enabled on every dashboard route because the sidebar shows all
 * of them at once; the two heavier per-section queries are gated.
 */
export function useDashboardData(section: DashboardSection, isRoot: boolean) {
  const { user } = useUserStore();

  const products = useGetUserProducts();
  const favorites = useGetUserFavorites();
  const stats = useGetMyStats();

  // Only the sales section needs the full transaction list for payout maths.
  const sales = useGetMySales({ limit: 100 }, { enabled: section === "sales" && isRoot });
  const inTransit = useGetPurchases(
    { fulfillmentStatus: "in_transit", limit: 1 },
    { enabled: section === "purchases" && isRoot }
  );

  const listingCounts = React.useMemo(() => countListingBuckets(products.data), [products.data]);

  const saleRows = React.useMemo(
    () => flattenSaleRows(sales.data?.data, user?.id),
    [sales.data, user?.id]
  );

  const payouts = React.useMemo(() => summarisePayouts(saleRows), [saleRows]);

  const counts: Partial<Record<DashboardSection, number | undefined>> = {
    listings: products.data?.length,
    purchases: stats.data?.buyer.totalPurchases,
    sales: stats.data?.seller.totalSales,
    wishlist: favorites.data?.total,
  };

  const cards = React.useMemo<StatCard[]>(() => {
    switch (section) {
      case "listings": {
        const totalViews = (products.data ?? []).reduce((sum, p) => sum + (p.viewCount ?? 0), 0);
        const totalSaves = (products.data ?? []).reduce(
          (sum, p) => sum + (p.favoriteCount ?? 0),
          0
        );
        return [
          {
            label: "Active listings",
            value: String(listingCounts.active),
            note: `${listingCounts.draft} draft, ${listingCounts.sold} sold`,
          },
          {
            // Lifetime, not "this week" — `viewCount` is not time-bucketed.
            label: "Total views",
            value: totalViews.toLocaleString(),
            note: "All time, across your listings",
          },
          {
            label: "Saves",
            value: totalSaves.toLocaleString(),
            note: "All time, across your listings",
          },
          {
            label: "Sold",
            value: String(listingCounts.sold),
            note: `${listingCounts.all} listings in total`,
          },
        ];
      }

      case "purchases": {
        const buyer = stats.data?.buyer;
        return [
          {
            label: "Orders",
            value: String(buyer?.totalPurchases ?? 0),
            note: `${buyer?.pendingOrders ?? 0} awaiting payment`,
          },
          {
            label: "Total spent",
            value: money(buyer?.totalSpent ?? 0),
            note: `${buyer?.completedOrders ?? 0} completed`,
          },
          {
            label: "Completed",
            value: String(buyer?.completedOrders ?? 0),
            note: "Every item delivered",
          },
          {
            label: "In transit",
            value: String(inTransit.data?.total ?? 0),
            note: "Out for delivery now",
          },
        ];
      }

      case "sales": {
        const seller = stats.data?.seller;
        return [
          {
            label: "Sold all time",
            value: String(seller?.totalSales ?? 0),
            note: `${seller?.pendingOrders ?? 0} still open`,
          },
          {
            label: "Earned",
            value: money(seller?.totalRevenue ?? 0),
            note: `after ${money(seller?.totalCommission ?? 0)} commission`,
          },
          {
            label: "Pending payout",
            value: money(payouts.pending),
            note: `Released ${RETURN_WINDOW_DAYS} days after delivery`,
          },
          {
            label: "Delivered",
            value: String(seller?.completedOrders ?? 0),
            note: `${money(payouts.paidOut)} paid out (simulated)`,
          },
        ];
      }

      case "wishlist": {
        const saved = favorites.data?.products ?? [];
        const discounted = saved.filter(
          (p) => p.originalPrice != null && p.originalPrice > p.price
        );
        const gone = saved.filter((p) => p.status === ProductStatus.SOLD);
        const savings = discounted.reduce((sum, p) => sum + ((p.originalPrice ?? 0) - p.price), 0);
        return [
          {
            label: "Saved items",
            value: String(favorites.data?.total ?? saved.length),
            note: `${discounted.length} below original price`,
          },
          {
            label: "Discounted",
            value: String(discounted.length),
            delta: savings > 0 ? `−${money(savings)}` : undefined,
            deltaTone: "positive",
            note: "Against the seller's original price",
          },
          {
            label: "Sold already",
            value: String(gone.length),
            note: gone.length ? "No longer available" : "Nothing has sold out",
          },
          {
            label: "Available",
            value: String(
              saved.filter((p) => p.status === ProductStatus.ACTIVE && p.quantity > 0).length
            ),
            note: "Ready to buy now",
          },
        ];
      }

      case "settings":
      default:
        return [
          {
            label: "Listings live",
            value: String(listingCounts.active),
            note: `${listingCounts.all} total on your account`,
          },
          {
            label: "Items sold",
            value: String(stats.data?.seller.totalSales ?? 0),
            note: `${stats.data?.seller.completedOrders ?? 0} delivered`,
          },
          {
            label: "Orders placed",
            value: String(stats.data?.buyer.totalPurchases ?? 0),
            note: `${stats.data?.buyer.completedOrders ?? 0} completed`,
          },
          {
            label: "Saved items",
            value: String(favorites.data?.total ?? 0),
            note: "On your wishlist",
          },
        ];
    }
  }, [section, products.data, listingCounts, stats.data, inTransit.data, payouts, favorites.data]);

  return { cards, counts, listingCounts, saleRows, payouts, salesQuery: sales };
}
