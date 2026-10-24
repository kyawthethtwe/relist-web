import type {
  ItemStatus,
  Transaction,
  TransactionItem,
  TransactionQueryParams,
} from "@/services/api/purchase";

/**
 * Delivery is simulated: once a day at this time revibe-core ships every paid
 * item still processing, delivers what shipped the run before, completes
 * requested returns and records seller payouts. Copy only — the backend owns
 * the schedule.
 */
export const DELIVERY_RUN_TIME = "11:00";
export const DELIVERY_RUN_ZONE = "Bangkok time";

/**
 * Days after delivery a buyer can ask to return an item. revibe-core enforces
 * the same window and refuses a late request with a 400; this copy only
 * decides whether the button is offered and which date the page shows.
 */
export const RETURN_WINDOW_DAYS = 7;

const DAY_MS = 24 * 60 * 60 * 1000;

export interface OrderStatusPresentation {
  // Key into StatusBadge's color map
  key: string;
  label: string;
}

// One user-facing "order status" derived from the two dimensions: money
// states win while the order is unpaid (or exited via cancel/expiry/refund);
// shipping progress takes over once paid.
export function getOrderStatus(
  transaction: Pick<Transaction, "paymentStatus" | "fulfillmentStatus" | "fulfillment">
): OrderStatusPresentation {
  const { paymentStatus, fulfillmentStatus, fulfillment } = transaction;

  if (paymentStatus === "pending") return { key: "pending", label: "Pending payment" };
  if (paymentStatus === "cancelled") return { key: "cancelled", label: "Cancelled" };
  if (paymentStatus === "expired") return { key: "expired", label: "Expired" };
  if (paymentStatus === "refunded") return { key: "refunded", label: "Refunded" };

  switch (fulfillmentStatus) {
    case "unfulfilled":
      // Paid, waiting for the next delivery run to dispatch it
      return { key: "unfulfilled", label: "Processing" };
    case "in_transit": {
      // The backend counts returned items with the cancelled ones
      const activeItems = fulfillment ? fulfillment.totalItems - fulfillment.cancelled : 0;
      const moving = fulfillment ? fulfillment.shipped + fulfillment.delivered : 0;
      const progress = activeItems > 1 ? ` · ${moving}/${activeItems} shipped` : "";
      return { key: "in_transit", label: `In transit${progress}` };
    }
    case "delivered":
      return { key: "delivered", label: "Delivered" };
    case "cancelled":
      return { key: "cancelled", label: "Cancelled" };
    default:
      return { key: "paid", label: "Paid" };
  }
}

// Admin column: unlike getOrderStatus this also labels unpaid orders, so
// "unfulfilled" can't claim the order is being processed
export function fulfillmentStatusLabel(status: Transaction["fulfillmentStatus"]): string {
  switch (status) {
    case "unfulfilled":
      return "Not dispatched";
    case "in_transit":
      return "In transit";
    case "delivered":
      return "Delivered";
    case "cancelled":
      return "Cancelled";
  }
}

const ITEM_STATUS_LABELS: Record<ItemStatus, string> = {
  pending: "Awaiting payment",
  processing: "Processing",
  shipped: "In transit",
  delivered: "Delivered",
  cancelled: "Cancelled",
  expired: "Expired",
  return_requested: "Return requested",
  returned: "Returned",
};

/** Item badge text. The seller has nothing to do at any stage, so buyer and seller read the same. */
export function itemStatusLabel(status: ItemStatus): string {
  return ITEM_STATUS_LABELS[status] ?? status;
}

/**
 * The badge for one item. A refund wins over the stage it happened at (an
 * admin refund leaves a delivered item "delivered"), except for a return,
 * whose own status already says the money went back.
 */
export function itemBadgeOf(
  item: Pick<TransactionItem, "status" | "refundedAt">
): OrderStatusPresentation {
  if (item.refundedAt && item.status !== "returned") return { key: "refunded", label: "Refunded" };
  return { key: item.status, label: itemStatusLabel(item.status) };
}

// Options for order-list filter dropdowns, and their API query params
export const ORDER_FILTER_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "all", label: "All Status" },
  { value: "pending", label: "Pending payment" },
  { value: "processing", label: "Processing" },
  { value: "in_transit", label: "In transit" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
  { value: "expired", label: "Expired" },
];

export function orderFilterToParams(value: string): TransactionQueryParams {
  switch (value) {
    case "pending":
      return { paymentStatus: "pending" };
    case "processing":
      return { paymentStatus: "paid", fulfillmentStatus: "unfulfilled" };
    case "in_transit":
      return { fulfillmentStatus: "in_transit" };
    case "delivered":
      return { fulfillmentStatus: "delivered" };
    case "cancelled":
      return { fulfillmentStatus: "cancelled" };
    case "refunded":
      return { paymentStatus: "refunded" };
    case "expired":
      return { paymentStatus: "expired" };
    default:
      return {};
  }
}

// What a buyer or admin may still do with an order. Mirrors revibe-core's own
// checks so the UI offers only actions the API will accept; the API stays the
// authority.

/**
 * A pending order can still be paid until `expiresAt`. The expiry sweep runs
 * every few minutes, so an order can read "pending" for a while after that.
 */
export function isPaymentWindowOpen(transaction: Pick<Transaction, "paymentStatus" | "expiresAt">) {
  if (transaction.paymentStatus !== "pending") return false;
  return !transaction.expiresAt || new Date(transaction.expiresAt).getTime() > Date.now();
}

// Statuses an item only reaches after the delivery run has dispatched it
const DISPATCHED_STATUSES: ItemStatus[] = ["shipped", "delivered", "return_requested", "returned"];

const hasDispatched = (item: TransactionItem) => DISPATCHED_STATUSES.includes(item.status);

/** Buyer cancel of the whole order: unpaid, or paid with nothing dispatched yet (full refund). */
export function canCancelOrder(transaction: Transaction): boolean {
  if (transaction.paymentStatus === "pending") return isPaymentWindowOpen(transaction);
  return transaction.paymentStatus === "paid" && !transaction.items.some(hasDispatched);
}

/** Buyer cancel of one item: paid for and still processing, on a paid order (partial refund). */
export function canCancelItem(transaction: Transaction, item: TransactionItem): boolean {
  return transaction.paymentStatus === "paid" && item.status === "processing" && !item.refundedAt;
}

// Stages an admin can refund one item from. A requested return is included:
// refunding it completes the return straight away instead of at the next run.
const REFUNDABLE_STATUSES: ItemStatus[] = [
  "processing",
  "shipped",
  "delivered",
  "return_requested",
];

/** Admin refund of one item, at any stage after payment. */
export function canRefundItem(transaction: Transaction, item: TransactionItem): boolean {
  return (
    transaction.paymentStatus === "paid" &&
    !item.refundedAt &&
    REFUNDABLE_STATUSES.includes(item.status)
  );
}

/** The last moment a delivered item can be returned, or null if it hasn't been delivered. */
export function returnDeadlineOf(item: Pick<TransactionItem, "deliveredAt">): Date | null {
  if (!item.deliveredAt) return null;
  const delivered = new Date(item.deliveredAt).getTime();
  return Number.isFinite(delivered) ? new Date(delivered + RETURN_WINDOW_DAYS * DAY_MS) : null;
}

/**
 * Buyer return request: delivered, not refunded or paid out, on a paid order,
 * inside the return window.
 */
export function canRequestReturn(
  transaction: Transaction,
  item: TransactionItem,
  now: number = Date.now()
): boolean {
  if (
    transaction.paymentStatus !== "paid" ||
    item.status !== "delivered" ||
    item.refundedAt ||
    item.paidOutAt
  ) {
    return false;
  }
  const deadline = returnDeadlineOf(item);
  return deadline !== null && now < deadline.getTime();
}

/**
 * Where an item's seller payout stands. Payouts are simulated: the delivery run
 * sets `paidOutAt` on a delivered, unrefunded item once its return window has
 * closed, and no money moves. An admin refund after that doesn't claw it back,
 * so a paid-out item stays paid out.
 */
export type PayoutState = "paid_out" | "pending" | "awaiting_delivery" | "none";

export function payoutStateOf(
  item: Pick<TransactionItem, "status" | "refundedAt" | "paidOutAt">
): PayoutState {
  if (item.paidOutAt) return "paid_out";
  if (item.refundedAt) return "none";
  if (item.status === "delivered") return "pending";
  if (item.status === "processing" || item.status === "shipped") return "awaiting_delivery";
  return "none";
}

/**
 * When a delivered item's payout is due: the first delivery run after this
 * moment, which is when its return window closes. Null if not delivered yet.
 */
export function payoutReleaseOf(item: Pick<TransactionItem, "deliveredAt">): Date | null {
  return returnDeadlineOf(item);
}

/** Money refunded so far on the order. Number(): tolerant of a backend that predates the field. */
export const refundedAmountOf = (transaction: Pick<Transaction, "refundedAmount">) =>
  Number(transaction.refundedAmount ?? 0);

/** What the buyer has paid and not had back — what a whole-order cancel or refund returns. */
export const remainingAmountOf = (
  transaction: Pick<Transaction, "totalAmount" | "refundedAmount">
) => Number(transaction.totalAmount) - refundedAmountOf(transaction);

/** An item's refund: what the backend recorded, else the line total it would refund. */
export const itemRefundAmountOf = (item: TransactionItem) =>
  Number(item.refundAmount ?? item.totalPrice ?? item.unitPrice * item.quantity);
