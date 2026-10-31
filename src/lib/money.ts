/**
 * Prices are stored in, and charged by Stripe in, Thai baht — revibe-core's
 * STRIPE_CURRENCY is "thb" — so every amount in the app is shown in ฿.
 *
 * The locale is pinned rather than left to toLocaleString(): that follows the
 * viewer's browser, so the server and a Thai- or Burmese-locale client could
 * render the same price with different digits.
 */
export const CURRENCY_SYMBOL = "฿";

const priceFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const moneyFormat = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** A listing price — whole baht unless it has satang: ฿16,900. */
export const formatPrice = (value: number) => `${CURRENCY_SYMBOL}${priceFormat.format(value)}`;

/** A price for a field that shows its own ฿: 16,900. */
export const formatAmount = (value: number) => priceFormat.format(value);

/** An order, payout or payment amount, always to the satang: ฿16,900.00. */
export const formatMoney = (value: number) => `${CURRENCY_SYMBOL}${moneyFormat.format(value)}`;
