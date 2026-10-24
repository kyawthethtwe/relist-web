import { itemStatusLabel, payoutStateOf, type PayoutState } from "@/lib/order-status";
import type { Transaction, TransactionItem } from "@/services/api/purchase";

/**
 * The design's Sales table is per-item ("Sold item / Payout / Status"), but
 * `/transaction/my-sales` returns whole transactions — and only the transaction
 * knows who the buyer is. So the rows are flattened here: one row per item the
 * signed-in user is the seller of, carrying its parent's buyer and id.
 */
export interface SaleRow {
  item: TransactionItem;
  transactionId: string;
  buyerName: string;
  createdAt: string;
}

export function flattenSaleRows(
  transactions: Transaction[] | undefined,
  sellerId: string | undefined
): SaleRow[] {
  if (!transactions || !sellerId) return [];

  return transactions.flatMap((transaction) =>
    transaction.items
      .filter((item) => item.seller?.id === sellerId)
      .map((item) => ({
        item,
        transactionId: transaction.id,
        buyerName: transaction.buyer?.name ?? "Buyer",
        createdAt: transaction.createdAt,
      }))
  );
}

/**
 * Payouts are simulated: the daily delivery run releases a delivered item's
 * payout once its 7-day return window has closed, and no money moves. So the
 * three figures are what has been paid out, what is delivered and waiting for
 * the window to close, and what is still processing or in transit. Returns
 * (requested or done), cancellations and refunded items earn nothing and count
 * in none of them, except that a payout already released stays paid out.
 */
export function summarisePayouts(rows: SaleRow[]) {
  const totals = { paidOut: 0, pending: 0, awaitingDelivery: 0 };

  for (const { item } of rows) {
    const payout = Number(item.sellerPayout ?? 0);
    switch (payoutStateOf(item)) {
      case "paid_out":
        totals.paidOut += payout;
        break;
      case "pending":
        totals.pending += payout;
        break;
      case "awaiting_delivery":
        totals.awaitingDelivery += payout;
        break;
    }
  }

  return totals;
}

/**
 * The seller's figures for one order. A line that still earns (paid out,
 * pending or awaiting delivery) contributes its price, fee and payout; one
 * that was reversed (refunded, returned, or being returned) shows as a
 * refund instead; unpaid and expired lines were never sales and count in
 * nothing. So subtotal − refunded − fee = net.
 */
export function summariseSale(items: TransactionItem[]) {
  const totals = { subtotal: 0, refunded: 0, fee: 0, net: 0 };

  for (const item of items) {
    const price = Number(item.totalPrice ?? 0);
    if (payoutStateOf(item) !== "none") {
      totals.subtotal += price;
      totals.fee += Number(item.commissionAmount ?? 0);
      totals.net += Number(item.sellerPayout ?? 0);
    } else if (
      item.refundedAt ||
      item.status === "returned" ||
      item.status === "return_requested"
    ) {
      totals.subtotal += price;
      totals.refunded += price;
    }
  }

  return totals;
}

const PAYOUT_STATE_LABELS: Record<PayoutState, string> = {
  paid_out: "Paid out",
  pending: "Pending",
  awaiting_delivery: "Awaiting delivery",
  none: "No payout",
};

// Quoted when it holds a separator or quote, and kept from being read as a
// formula: item titles are user-written, and spreadsheets run cells that
// start with = + - @
function csvCell(value: string | number): string {
  let text = String(value);
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

// YYYY-MM-DD in the viewer's own time zone: slicing the ISO string gave the
// UTC date, a day early for orders placed after midnight in Bangkok
export const localDate = (value: string | Date) => new Date(value).toLocaleDateString("en-CA");

/**
 * The seller's payout statement as CSV, one line per sold item, newest first.
 * Amounts are plain numbers in baht so spreadsheets can sum them; the BOM
 * makes Excel read Thai titles as UTF-8. Payouts are simulated, as on the page.
 */
export function payoutStatementCsv(rows: SaleRow[]): string {
  const header = [
    "Order date",
    "Order",
    "Item",
    "Quantity",
    "Sale price (THB)",
    "Commission (THB)",
    "Payout (THB)",
    "Item status",
    "Payout status",
    "Paid out on",
  ];
  const lines = [...rows]
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    .map(({ item, transactionId, createdAt }) => [
      localDate(createdAt),
      transactionId,
      item.product?.title ?? "Item",
      item.quantity,
      Number(item.totalPrice).toFixed(2),
      Number(item.commissionAmount).toFixed(2),
      Number(item.sellerPayout).toFixed(2),
      item.refundedAt && item.status !== "returned" ? "Refunded" : itemStatusLabel(item.status),
      PAYOUT_STATE_LABELS[payoutStateOf(item)],
      item.paidOutAt ? localDate(item.paidOutAt) : "",
    ]);

  return "\uFEFF" + [header, ...lines].map((line) => line.map(csvCell).join(",")).join("\r\n");
}
