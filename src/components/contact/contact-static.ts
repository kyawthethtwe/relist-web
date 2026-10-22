import { formatMoney } from "@/lib/money";

/**
 * Copy and sample data for the contact page.
 *
 * The only real endpoint behind this page is `POST /contact`
 * (`{ name, email, subject, message, captchaToken }`). Everything the design
 * asks for beyond that — order tracking, returns, seller messaging, disputes,
 * live chat, support SLAs — has no backend, so it is stubbed here in one file
 * and flagged `TODO:` at each use site.
 *
 * The topic list is NOT a stub: the chosen topic becomes the real `subject`
 * on the submitted message, so it does routing work today.
 */

export interface ContactTopic {
  key: string;
  label: string;
  /** Shows the order-number field and prefixes the subject with it. */
  needsOrder: boolean;
  /** The routing line under the chips. TODO: the SLA half is aspirational. */
  note: string;
  /** Placeholder for the message box. */
  hint: string;
}

export const CONTACT_TOPICS: ContactTopic[] = [
  {
    key: "order",
    label: "Order problem",
    needsOrder: true,
    note: "Goes to the orders team · usually answered in ~4 hours.",
    hint: "What did you order, and what went wrong? Dates and courier updates help.",
  },
  {
    key: "payment",
    label: "Payment or refund",
    needsOrder: true,
    note: "Priority queue · replies in under 2 hours during opening hours.",
    hint: "Which payment, and what amount are you expecting back?",
  },
  {
    key: "item",
    label: "Item not as described",
    needsOrder: true,
    note: "This opens a protected dispute — your payment stays in escrow.",
    hint: "How does the item differ from the listing? Attach photos below.",
  },
  {
    key: "account",
    label: "Account or login",
    needsOrder: false,
    note: "Goes to account security · 1 business day.",
    hint: "What are you seeing when you try to sign in?",
  },
  {
    key: "safety",
    label: "Report a user",
    needsOrder: false,
    note: "Reviewed by trust & safety, confidentially, within 24 hours.",
    hint: "Who are you reporting, and what happened? Include the listing or order if there is one.",
  },
  {
    key: "other",
    label: "Something else",
    needsOrder: false,
    note: "Goes to the general queue · 1 business day.",
    hint: "Tell us as much as you can — the more detail, the fewer round trips.",
  },
];

export const MESSAGE_MAX = 1200;

export type PanelKey = "track" | "return" | "message" | "dispute" | "chat";

export const PANEL_META: Record<PanelKey, { eyebrow: string; title: string }> = {
  track: { eyebrow: "Order status", title: "Track an order" },
  return: { eyebrow: "Returns", title: "Start a return" },
  message: { eyebrow: "Messages", title: "Message a seller" },
  dispute: { eyebrow: "Buyer protection", title: "Open a dispute" },
  chat: { eyebrow: "Live chat", title: "Chat with support" },
};

/** TODO: STATIC — no support-desk integration, so no real queue or SLA figures. */
export const SUPPORT_SLA = {
  online: true,
  medianReply: "~4 hours",
  medianNote: "Median first reply this week",
  rows: [
    { label: "Payment & refunds", value: "< 2 hrs", fast: true },
    { label: "Order problems", value: "~4 hrs", fast: true },
    { label: "Everything else", value: "1 business day", fast: false },
  ],
};

/** TODO: STATIC — sample order used by the Track panel; no lookup endpoint. */
export const SAMPLE_TRACKED_ORDER = {
  reference: "#RL-48210",
  title: "Canon AE-1 with 50mm lens",
  status: "In transit",
  steps: [
    { label: "Payment held in escrow", when: "19 Aug, 14:22", done: true },
    { label: "Packed and handed to courier", when: "20 Aug, 09:10 · Riverside depot", done: true },
    { label: "Out for delivery", when: "Today, 07:45 · Bangkok sorting centre", done: true },
    { label: "Delivered", when: "Expected 25 Aug", done: false },
  ],
};

/** TODO: STATIC — no returns model. */
export const SAMPLE_RETURN_ITEM = {
  title: "Kindle Paperwhite 11th gen",
  meta: `Delivered 6 Aug · ${formatMoney(65)}`,
};

export const RETURN_REASONS = [
  { key: "not-described", label: "Not as described" },
  { key: "damaged", label: "Arrived damaged" },
  { key: "wrong", label: "Wrong item" },
  { key: "missing", label: "Never arrived" },
  { key: "changed-mind", label: "Changed my mind" },
];

export const RETURN_STEPS = [
  "We email you a prepaid return label within an hour.",
  "Post it back within 5 days, tracking included.",
  "Refund lands 1–2 days after the seller receives it.",
];

/** TODO: STATIC — no buyer↔seller messaging exists in `revibe-core`. */
export const SAMPLE_THREAD = {
  seller: "Analog Room",
  initials: "AR",
  replyTime: "Usually replies in ~3 hours",
  reference: "#RL-48210",
  dayLabel: "Yesterday",
  messages: [
    {
      id: "m1",
      from: "seller" as const,
      body: "Hi! Just posted it this morning — tracking should update by tonight.",
      meta: "Analog Room · 09:14",
    },
    {
      id: "m2",
      from: "you" as const,
      body: "Perfect, thank you. Was the original strap included?",
      meta: "You · 09:31",
    },
  ],
  quickReplies: ["Is it still available?", "Can you send more photos?", "Would you take an offer?"],
};

/** TODO: STATIC — no dispute/claims model. */
export const SAMPLE_DISPUTE_ORDER = {
  title: "Air Jordan 4 Retro · UK 9",
  meta: `#RL-48210 · from Mint Jae · ${formatMoney(290)}`,
  escrowAmount: formatMoney(290),
};

export const DISPUTE_OUTCOMES = ["Full refund", "Partial refund", "Replacement"];

/** TODO: STATIC — no live-chat provider is wired up. */
export const SAMPLE_CHAT = {
  agent: "Relist Support",
  initials: "RS",
  presence: "Online · 2 min wait",
  greeting: "You're next in the queue. What can we help with today?",
  quickReplies: ["My order is late", "Refund hasn't arrived", "Can't sign in", "Something else"],
};

/** Site copy rather than a stub, but the address and hours are placeholders. */
export const CONTACT_CHANNELS = {
  email: "help@relist.com",
  emailNote: "Best for anything with a paper trail",
  chatHours: "Mon–Sat, 9am–9pm ICT",
  place: "Sathorn, Bangkok",
  placeNote: "Post only — no walk-in returns",
};
