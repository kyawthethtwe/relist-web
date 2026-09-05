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
  /** Design's outline button beside "Create listing". */
  secondaryAction: string;
}

export const SECTION_META: Record<DashboardSection, SectionMeta> = {
  listings: {
    label: "Listings",
    href: "/dashboard/listings",
    icon: Boxes,
    eyebrow: "Selling",
    title: "Your listings",
    secondaryAction: "Bulk edit",
  },
  purchases: {
    label: "Purchases",
    href: "/dashboard/purchases",
    icon: ShoppingCart,
    eyebrow: "Buying",
    title: "Your purchases",
    secondaryAction: "Get help",
  },
  sales: {
    label: "Sales",
    href: "/dashboard/sales",
    icon: Wallet,
    eyebrow: "Selling",
    title: "Sales & payouts",
    secondaryAction: "Tax summary",
  },
  wishlist: {
    label: "Wishlist",
    href: "/dashboard/wishlist",
    icon: Heart,
    eyebrow: "Saved",
    title: "Your wishlist",
    secondaryAction: "Price alerts",
  },
  settings: {
    label: "Profile",
    href: "/dashboard/settings",
    icon: UserRound,
    eyebrow: "Account",
    title: "Profile & settings",
    secondaryAction: "Security log",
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
