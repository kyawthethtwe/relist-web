import type { LucideIcon } from "lucide-react";
import { Boxes, Heart, ShoppingCart, UserRound, Wallet } from "lucide-react";

/**
 * The design is one shell with five bodies behind an `sc-if`. Here each body is
 * its own route, so the shell reads the section off the pathname instead.
 * The design's "profile" is this app's `/dashboard/settings`.
 */
export const DASHBOARD_SECTIONS = [
  "listings",
  "purchases",
  "sales",
  "wishlist",
  "settings",
] as const;

export type DashboardSection = (typeof DASHBOARD_SECTIONS)[number];

interface SectionMeta {
  label: string;
  href: string;
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  /**
   * The design's outline button beside "Create listing". Only kept where it
   * leads somewhere real; the design's others (Bulk edit, Tax summary, Price
   * alerts, Security log) had nothing behind them and were dropped.
   */
  secondaryAction?: { label: string; href: string };
}

export const SECTION_META: Record<DashboardSection, SectionMeta> = {
  listings: {
    label: "Listings",
    href: "/dashboard/listings",
    icon: Boxes,
    eyebrow: "Selling",
    title: "Your listings",
  },
  purchases: {
    label: "Purchases",
    href: "/dashboard/purchases",
    icon: ShoppingCart,
    eyebrow: "Buying",
    title: "Your purchases",
    secondaryAction: { label: "Get help", href: "/contact" },
  },
  sales: {
    label: "Sales",
    href: "/dashboard/sales",
    icon: Wallet,
    eyebrow: "Selling",
    title: "Sales & payouts",
  },
  wishlist: {
    label: "Wishlist",
    href: "/dashboard/wishlist",
    icon: Heart,
    eyebrow: "Saved",
    title: "Your wishlist",
  },
  settings: {
    label: "Profile",
    href: "/dashboard/settings",
    icon: UserRound,
    eyebrow: "Account",
    title: "Profile & settings",
  },
};

/**
 * `/dashboard/listings` → "listings"; `/dashboard/listings/create` → "listings"
 * but flagged as a sub-route so the shell drops the stats row and lets the
 * child page own its header.
 */
export function resolveSection(pathname: string): {
  section: DashboardSection;
  isRoot: boolean;
} {
  const match =
    DASHBOARD_SECTIONS.find((section) => pathname.startsWith(SECTION_META[section].href)) ??
    "listings";

  return { section: match, isRoot: pathname === SECTION_META[match].href };
}
