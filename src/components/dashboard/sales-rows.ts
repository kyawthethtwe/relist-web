import { payoutStateOf } from "@/lib/order-status";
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
