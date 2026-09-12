"use client";

import {
  LISTING_STATS,
  PROFILE_STATS,
  PURCHASE_STATS,
  SALES_STATS,
  WISHLIST_STATS,
} from "@/components/dashboard/dashboard-mock";
import { flattenSaleRows, summarisePayouts } from "@/components/dashboard/sales-rows";
import type { DashboardSection } from "@/components/dashboard/sections";
import { formatPrice } from "@/lib/money";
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

/** The design's four chips; `expired` and anything unmapped shows under All only. */
export function bucketOf(status: ProductStatus): "active" | "draft" | "sold" | "other" {
  if (status === ProductStatus.ACTIVE || status === ProductStatus.RESERVED) return "active";
  if (status === ProductStatus.HIDDEN || status === ProductStatus.PENDING_REVIEW) return "draft";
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
            // TODO: STATIC delta — needs time-bucketed view counts.
            delta: LISTING_STATS.viewsDelta,
            deltaTone: "positive",
            note: LISTING_STATS.viewsNote,
          },
          {
            label: "Saves",
            value: totalSaves.toLocaleString(),
            // TODO: STATIC delta — favourites carry no timestamp.
            delta: LISTING_STATS.savesDelta,
            deltaTone: "positive",
            note: LISTING_STATS.savesNote,
          },
          {
            // TODO: STATIC — there is no offers/negotiation API.
            label: "Open offers",
            value: LISTING_STATS.openOffers,
            note: LISTING_STATS.openOffersNote,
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
            // TODO: STATIC — needs a retail-price baseline to compare against.
            label: "Saved vs. retail",
            value: PURCHASE_STATS.savedVsRetail,
            delta: PURCHASE_STATS.savedVsRetailDelta,
            deltaTone: "positive",
            note: PURCHASE_STATS.savedVsRetailNote,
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
            label: "Awaiting payout",
            value: money(payouts.escrow),
            note: "Released on delivery",
          },
          {
            // TODO: STATIC — derivable once shippedAt is compared to the paid date.
            label: "Ships on time",
            value: SALES_STATS.shipsOnTime,
            note: SALES_STATS.shipsOnTimeNote,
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
            // TODO: STATIC — no buyer location is stored, so distance is unknowable.
            label: "Nearby",
            value: WISHLIST_STATS.nearby,
            note: WISHLIST_STATS.nearbyNote,
          },
        ];
      }

      case "settings":
      default:
        return [
          {
            // TODO: STATIC — `UserProfileResponse` has no join date.
            label: "Member since",
            value: PROFILE_STATS.memberSince,
            note: PROFILE_STATS.memberSinceNote,
          },
          {
            // TODO: STATIC — no reviews/ratings table.
            label: "Seller rating",
            value: PROFILE_STATS.rating,
            delta: PROFILE_STATS.reviews,
            note: PROFILE_STATS.ratingNote,
          },
          {
            // TODO: STATIC — no messaging service to measure against.
            label: "Reply time",
            value: PROFILE_STATS.replyTime,
            note: PROFILE_STATS.replyTimeNote,
          },
          {
            label: "Listings live",
            value: String(listingCounts.active),
            note: `${listingCounts.all} total on your account`,
          },
        ];
    }
  }, [section, products.data, listingCounts, stats.data, inTransit.data, payouts, favorites.data]);

  return { cards, counts, listingCounts, saleRows, payouts, salesQuery: sales };
}
