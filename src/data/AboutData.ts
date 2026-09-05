/**
 * Copy for `/about`.
 *
 * Static by nature — this is a marketing page, not a data view. But note that
 * every FIGURE below is placeholder copy carried over from the design, not a
 * measurement: `revibe-core` has no analytics, no CO₂ model and no payout
 * ledger to source them from, and the team and timeline are invented. Replace
 * them with real numbers before this page is shown to the public.
 */

export interface AboutStat {
  value: string;
  /** Rendered smaller and tight against the value, e.g. the "kg" in "50k kg". */
  unit?: string;
  label: string;
}

/** TODO: PLACEHOLDER FIGURES — nothing in the backend produces these. */
export const ABOUT_STATS: AboutStat[] = [
  { value: "1.4M", label: "Items given a second life" },
  { value: "50k", unit: "kg", label: "CO₂ never emitted" },
  { value: "$8.1M", label: "Paid out to sellers" },
  { value: "45%", label: "Average buyer saving" },
];

/** TODO: PLACEHOLDER — no support analytics behind this claim. */
export const ABOUT_PULL_QUOTE = "96% of orders complete without either side contacting support.";

export interface AboutMilestone {
  year: string;
  title: string;
  detail: string;
  /** The current chapter gets the lime rule instead of the ink one. */
  current?: boolean;
}

/** TODO: PLACEHOLDER — invented company history. */
export const ABOUT_MILESTONES: AboutMilestone[] = [
  {
    year: "2022",
    title: "A local swap board",
    detail:
      "Started as one neighbourhood exchange for household essentials. 400 members, no payments, a lot of trust.",
  },
  {
    year: "2024",
    title: "Escrow and ID checks",
    detail:
      "Added protected payments and verified identities. Disputes fell by two thirds in a quarter.",
  },
  {
    year: "2025",
    title: "400 pickup points",
    detail: "Staffed handover locations, so nobody has to give out a home address to sell a chair.",
  },
  {
    year: "2026 · now",
    title: "Photo-to-listing",
    detail:
      "Point a camera at a thing and it's listed in ten seconds, priced against what it actually sold for.",
  },
];

export type AboutValueIcon = "escrow" | "condition" | "local";

export interface AboutValue {
  icon: AboutValueIcon;
  title: string;
  detail: string;
}

/**
 * These three describe behaviour the platform genuinely implements — escrow
 * until delivery, a seller-committed condition grade, and location on every
 * listing — so unlike the figures above they are not placeholders.
 */
export const ABOUT_VALUES: AboutValue[] = [
  {
    icon: "escrow",
    title: "The money waits",
    detail:
      "Payment sits in escrow until both people confirm the handover. Neither side has to go first on faith.",
  },
  {
    icon: "condition",
    title: "Flaws go in the listing",
    detail:
      "Sellers grade condition and name the scratches. Hidden damage is a refund, every time, no argument.",
  },
  {
    icon: "local",
    title: "Local before global",
    detail:
      "We rank things you can collect on foot above things that need a van. Shorter trips, cheaper for everyone.",
  },
];

export interface AboutTeamMember {
  name: string;
  role: string;
}

/** TODO: PLACEHOLDER PEOPLE — these are not real staff. Portraits are rendered
 *  as initials tiles rather than stock photos, so nobody's face stands in for
 *  someone who doesn't exist. */
export const ABOUT_TEAM: AboutTeamMember[] = [
  { name: "Mint Jaruwan", role: "Co-founder · product" },
  { name: "Taka Ishida", role: "Co-founder · engineering" },
  { name: "Dara Wongsa", role: "Trust & safety" },
  { name: "Priya Nandal", role: "Seller operations" },
];

/** Hero mosaic. Uses the marketplace photography already in `public/`. */
export const ABOUT_HERO_IMAGES = [
  { src: "/retro.jpg", alt: "A pre-loved item being handed over", tall: true },
  { src: "/bike.jpg", alt: "Second-hand goods ready to be listed" },
  { src: "/sample.jpg", alt: "An item packed and ready to ship" },
];
