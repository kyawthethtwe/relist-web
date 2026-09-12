import { formatPrice } from "@/lib/money";
import { ProductCondition, type ProductWithImages } from "@/types/IProduct";

/**
 * TODO: MOCK DATA — none of this comes from `revibe-core`.
 *
 * `Relist Listing.dc.html` specifies a richer listing page than the API can
 * currently fill: condition notes, delivery options, a Q&A thread, seller
 * performance stats and a price benchmark. Rather than ship the design with
 * holes in it, every one of those is stubbed here, in one file, so the swap to
 * real data is a single deletion per field. Each entry names the backend work
 * it stands in for.
 *
 * Values are derived from the product id — never `Math.random()` or
 * `Date.now()` — so the server and the client render the same string and
 * hydration stays clean.
 */

/** FNV-1a. Stable across renders and processes, which `Math.random` is not. */
const hashOf = (seed: string) => {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
};

const pickFrom = <T>(seed: string, options: readonly T[]) => options[hashOf(seed) % options.length];

/** Two different entries from the same list, chosen deterministically. */
const pickTwo = <T>(seed: string, options: readonly T[]): [T, T] => {
  const first = hashOf(seed) % options.length;
  const second = (first + 1 + (hashOf(`${seed}:b`) % (options.length - 1))) % options.length;
  return [options[first], options[second]];
};

const between = (seed: string, min: number, max: number) => min + (hashOf(seed) % (max - min + 1));

export type ConditionNoteTone = "good" | "caution";

export interface ConditionNote {
  text: string;
  tone: ConditionNoteTone;
}

export interface ListingQuestion {
  id: string;
  author: string;
  askedAt: string;
  body: string;
  answer?: { author: string; body: string };
}

export interface ListingMock {
  /** TODO: needs a free-text `conditionNote` on the Product entity. */
  conditionNote: string;
  /** TODO: needs a `conditionNotes` relation (text + good/caution flag). */
  conditionNotes: ConditionNote[];
  /** TODO: belongs in `Product.attributes`; used only when the key is absent. */
  specs: { size: string; colourway: string; styleCode: string; box: string };
  /** TODO: no shipping/delivery model exists on the backend at all. */
  shipping: { price: number; blurb: string };
  /** TODO: needs lat/lng distance from the viewer — no user location is stored. */
  pickup: { distance: string; blurb: string };
  /** TODO: needs price history per category to compute a rolling average. */
  priceInsight: string;
  /** TODO: `SellerSummary` carries `rating` only — the rest is invented. */
  seller: { verifiedCopy: string; reviewCount: number; replyTime: string; onTimeRate: number };
  /** TODO: no questions/messages API. The thread and the composer are both inert. */
  questions: ListingQuestion[];
  /** TODO: `viewCount`/`favoriteCount` are real; the time window is not. */
  watchWindow: string;
}

/**
 * The chip beside the grade reads "Like new · worn twice" in the design, so
 * the note has to agree with the grade or the card contradicts itself.
 */
const CONDITION_NOTES: Record<ProductCondition, readonly string[]> = {
  [ProductCondition.NEW]: ["never used", "still sealed", "unopened"],
  [ProductCondition.LIKE_NEW]: ["used a handful of times", "barely handled", "kept boxed"],
  [ProductCondition.GOOD]: ["gently used, stored indoors", "light everyday use"],
  [ProductCondition.FAIR]: ["well used, fully working", "cosmetic wear only"],
  [ProductCondition.POOR]: ["sold as-is", "for parts or repair"],
};

// Packaging is claimed by the Box spec row instead, so the two never disagree.
const GOOD_NOTES: readonly string[] = [
  "No scratches, scuffs or discolouration",
  "Cleaned and tested before listing",
  "Smoke-free, pet-free home",
  "Everything pictured is included",
];

const CAUTION_NOTES: readonly string[] = [
  "Light surface marks on the underside — see the last photo",
  "Minor wear on one corner, purely cosmetic",
  "Small blemish visible under direct light",
];

const REPLY_TIMES: readonly string[] = ["~1 hr", "~2 hrs", "~4 hrs", "~1 day"];

const QUESTION_BODIES: readonly string[] = [
  "Is this still available for a same-day pickup?",
  "Any chance you could send a photo of the underside?",
  "Would you consider a slightly lower offer for a quick sale?",
];

export function buildListingMock(product: ProductWithImages): ListingMock {
  const id = product.id;
  const sellerName = product.seller?.name ?? "the seller";
  const askingPrice = Number(product.price ?? 0);
  const askers = pickTwo(`${id}:askers`, ["Kris P.", "Dara W.", "Noor A.", "Sam T."]);

  return {
    conditionNote: pickFrom(
      `${id}:note`,
      CONDITION_NOTES[product.condition] ?? CONDITION_NOTES[ProductCondition.GOOD]
    ),

    conditionNotes: [
      ...pickTwo(`${id}:good`, GOOD_NOTES).map((text): ConditionNote => ({ text, tone: "good" })),
      { text: pickFrom(`${id}:caution`, CAUTION_NOTES), tone: "caution" },
    ],

    specs: {
      size: pickFrom(`${id}:size`, ["One size", "Medium", "Large", "Standard"]),
      colourway: pickFrom(`${id}:colour`, ["Black", "Natural", "Off-white", "Slate"]),
      styleCode: `RL-${hashOf(`${id}:style`).toString(36).slice(0, 6).toUpperCase()}`,
      box: pickFrom(`${id}:box`, ["Included", "Not included"]),
    },

    shipping: {
      price: between(`${id}:ship`, 40, 120),
      blurb: "Tracked courier, 2–3 business days. Seller covers the return if it comes back.",
    },

    pickup: {
      distance: `${(between(`${id}:dist`, 3, 48) / 10).toFixed(1)} mi away`,
      blurb: "Staffed pickup point, open until 9pm.",
    },

    priceInsight: `${formatPrice(between(`${id}:avg`, 120, 600))} under the 30-day average for this category`,

    seller: {
      verifiedCopy: `ID verified · joined ${2021 + (hashOf(`${id}:joined`) % 5)}`,
      reviewCount: between(`${id}:reviews`, 12, 240),
      replyTime: pickFrom(`${id}:reply`, REPLY_TIMES),
      onTimeRate: between(`${id}:ontime`, 88, 99),
    },

    questions: [
      {
        id: `${id}-q1`,
        author: askers[0],
        askedAt: "3 hours ago",
        body: pickFrom(`${id}:q1`, QUESTION_BODIES),
        answer: {
          author: sellerName,
          body: "Yes — happy to sort that out. Message me and we can arrange a time.",
        },
      },
      {
        id: `${id}-q2`,
        author: askers[1],
        askedAt: "4 hours ago",
        body: `Would you take ${formatPrice(Math.max(Math.round(askingPrice * 0.85), 1))} for it?`,
      },
    ],

    watchWindow: "in the last 24 hours",
  };
}
