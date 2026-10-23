/**
 * Copy for `/about`.
 *
 * Static by nature — this is a marketing page, not a data view. The design
 * also had headline figures, a pull-quote statistic, a company timeline and
 * a team grid; all of it was invented, so it was removed. Add real figures
 * and people back only when they exist.
 */

export type AboutValueIcon = "payments" | "condition" | "refund";

export interface AboutValue {
  icon: AboutValueIcon;
  title: string;
  detail: string;
}

/** Each of these describes what the platform actually does today. */
export const ABOUT_VALUES: AboutValue[] = [
  {
    icon: "payments",
    title: "Card details stay with Stripe",
    detail: "Payments run through Stripe. Relist never sees or stores your card number.",
  },
  {
    icon: "condition",
    title: "Condition is part of the listing",
    detail:
      "Every seller picks a condition grade — new, like new, good, fair or poor — and describes the item in their own words.",
  },
  {
    icon: "refund",
    title: "Cancel before it ships",
    detail: "Until the seller ships, a buyer can cancel the order and get a full refund.",
  },
];

/** Hero mosaic. Uses the marketplace photography already in `public/`. */
export const ABOUT_HERO_IMAGES = [
  { src: "/retro.jpg", alt: "A pre-loved item being handed over", tall: true },
  { src: "/bike.jpg", alt: "Second-hand goods ready to be listed" },
  { src: "/sample.jpg", alt: "An item packed and ready to ship" },
];
