import { formatPrice } from "@/lib/money";

/**
 * TODO: STATIC DATA — none of this comes from `revibe-core`.
 *
 * `Relist Dashboard.dc.html` specifies a seller console richer than the API can
 * currently fill: a seller-level ladder, week-over-week deltas, payout
 * scheduling, notification preferences and a verification checklist. Rather
 * than ship the design with holes, each of those is stubbed here, in one file,
 * so the swap to real data is a single deletion per field.
 *
 * Unlike the listing page's mock, these are flat constants: the dashboard only
 * ever renders the signed-in user, so there is nothing to vary per record.
 */

/** TODO: needs a seller-tier model (thresholds, current standing) on the backend. */
export const SELLER_LEVEL = {
  name: "Trusted",
  rating: "4.7★",
  /** 0–100, drives the lime progress bar. */
  progress: 72,
  nextTier: "Top seller",
  remaining: "7 more on-time shipments",
};

/** TODO: needs time-bucketed view/save counts. `viewCount`/`favoriteCount` are lifetime totals. */
export const LISTING_STATS = {
  viewsDelta: "+18%",
  viewsNote: "vs. last week",
  savesDelta: "+6",
  savesNote: "since last week",
  /** TODO: no offers/negotiation API exists. */
  openOffers: "3",
  openOffersNote: "Oldest 2 days ago",
};

/** TODO: needs a retail-price baseline per product to compare against. */
export const PURCHASE_STATS = {
  savedVsRetail: formatPrice(2140),
  savedVsRetailDelta: "−54%",
  savedVsRetailNote: "On the same items new",
};

/** TODO: derivable for real once `TransactionItem.shippedAt` is compared to the paid date. */
export const SALES_STATS = {
  shipsOnTime: "96%",
  shipsOnTimeNote: "Keeps you Trusted",
};

/** TODO: needs buyer lat/lng — no user location is stored anywhere. */
export const WISHLIST_STATS = {
  nearby: "11",
  nearbyNote: "Within 5 mi",
};

/** TODO: `UserProfileResponse` carries no join date, rating or reply time. */
export const PROFILE_STATS = {
  memberSince: "2024",
  memberSinceNote: "2 years on Relist",
  rating: "4.7",
  reviews: "148 reviews",
  ratingNote: "Top 12% of sellers",
  replyTime: "~2h",
  replyTimeNote: "Buyers see this",
};

export interface NotificationToggle {
  id: string;
  label: string;
  note: string;
  defaultOn: boolean;
}

/** TODO: no notification-preferences endpoint. Toggling is local state only. */
export const NOTIFICATION_TOGGLES: NotificationToggle[] = [
  {
    id: "offers",
    label: "Offers on my listings",
    note: "Push and email, every time",
    defaultOn: true,
  },
  {
    id: "price-drops",
    label: "Price drops on saved items",
    note: "Daily digest at 9am",
    defaultOn: true,
  },
  { id: "messages", label: "Messages from buyers", note: "Push only", defaultOn: true },
  {
    id: "roundup",
    label: "Weekly marketplace roundup",
    note: "What sold near you",
    defaultOn: false,
  },
];

export interface VerificationStep {
  id: string;
  label: string;
  done: boolean;
  action?: string;
}

/** TODO: no KYC/verification model. Email "verified" in the design is invented too. */
export const VERIFICATION_STEPS: VerificationStep[] = [
  { id: "id", label: "Government ID", done: true },
  { id: "phone", label: "Phone number", done: true },
  { id: "payout", label: "Payout bank account", done: false, action: "Add" },
];
