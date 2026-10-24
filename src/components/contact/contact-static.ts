/**
 * Copy for the contact page.
 *
 * The only real endpoint behind this page is `POST /contact`
 * (`{ name, email, subject, message, captchaToken }`). The design also asked
 * for order tracking, returns, seller messaging, disputes, live chat and
 * support reply-time figures; none of those has a backend, so they are not
 * shown. Bring them back when the features exist.
 *
 * The topic list does real work: the chosen topic becomes the `subject` of
 * the submitted message. Notes say what to include, never how fast we reply.
 */

export interface ContactTopic {
  key: string;
  label: string;
  /** Shows the order-number field and prefixes the subject with it. */
  needsOrder: boolean;
  /** The line under the chips: what helps us with this kind of request. */
  note: string;
  /** Placeholder for the message box. */
  hint: string;
}

export const CONTACT_TOPICS: ContactTopic[] = [
  {
    key: "order",
    label: "Order problem",
    needsOrder: true,
    note: "Include your order number so we can find it.",
    hint: "What did you order, and what went wrong? Dates and courier updates help.",
  },
  {
    key: "payment",
    label: "Payment or refund",
    needsOrder: true,
    note: "Include your order number and the amount involved.",
    hint: "Which payment, and what amount are you expecting back?",
  },
  {
    key: "item",
    label: "Item not as described",
    needsOrder: true,
    note: "We review each case and decide whether a refund is due.",
    hint: "How does the item differ from the listing? We may ask you for photos by email.",
  },
  {
    key: "account",
    label: "Account or login",
    needsOrder: false,
    note: "Use the email address your account is registered with.",
    hint: "What are you seeing when you try to sign in?",
  },
  {
    key: "report",
    label: "Report a user or listing",
    needsOrder: false,
    note: "Reports are reviewed confidentially.",
    hint: "Who are you reporting, and what happened? Include the listing or order if there is one.",
  },
  {
    key: "other",
    label: "Something else",
    needsOrder: false,
    note: "We'll reply by email.",
    hint: "Tell us as much as you can — the more detail, the fewer round trips.",
  },
];

export const MESSAGE_MAX = 1200;

/** Site copy rather than a stub, but the address is a placeholder. */
export const CONTACT_CHANNELS = {
  email: "help@relist.com",
  emailNote: "Best for anything with a paper trail",
  place: "Sathorn, Bangkok",
  placeNote: "Post only — no walk-in visits",
};
