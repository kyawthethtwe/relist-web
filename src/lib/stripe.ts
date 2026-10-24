import { loadStripe } from "@stripe/stripe-js";

// One Stripe.js instance for every page that renders a PaymentElement
// (checkout, and "Complete payment" on a purchase). Created at module scope,
// as Stripe recommends, so re-renders don't reload the script.
export const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);
