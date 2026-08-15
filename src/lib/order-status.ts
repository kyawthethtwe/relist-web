import type {
  ItemStatus,
  Transaction,
  TransactionQueryParams,
} from "@/services/api/purchase";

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
      return { key: "unfulfilled", label: "Awaiting shipment" };
    case "in_transit": {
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

export function fulfillmentStatusLabel(status: Transaction["fulfillmentStatus"]): string {
  switch (status) {
    case "unfulfilled":
      return "Awaiting shipment";
    case "in_transit":
      return "In transit";
    case "delivered":
      return "Delivered";
    case "cancelled":
      return "Cancelled";
  }
}

// Item badges speak to their audience: a paid item is work for the seller
// ("To ship") but just progress for the buyer ("Preparing")
export function itemStatusLabel(status: ItemStatus, audience: "buyer" | "seller"): string {
  if (status === "paid") return audience === "seller" ? "To ship" : "Preparing";
  if (status === "shipped") return "In transit";
  return status;
}

// Options for order-list filter dropdowns, and their API query params
export const ORDER_FILTER_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "all", label: "All Status" },
  { value: "pending", label: "Pending payment" },
  { value: "awaiting_shipment", label: "Awaiting shipment" },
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
    case "awaiting_shipment":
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
