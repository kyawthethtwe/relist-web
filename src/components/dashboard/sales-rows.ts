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
 * Relist arranges a seller's payout after the item is delivered; there is no
 * escrow and no self-serve withdrawal. So delivered items are payout due, and
 * processing-or-shipped ones are still awaiting delivery. Refunded items and
 * returns (requested or done) earn nothing, so they count in neither — the
 * same as the backend's seller stats. Both figures are real.
 */
export function summarisePayouts(rows: SaleRow[]) {
  let payoutDue = 0;
  let awaitingDelivery = 0;

  for (const { item } of rows) {
    if (item.refundedAt) continue;
    const payout = Number(item.sellerPayout ?? 0);
    if (item.status === "delivered") payoutDue += payout;
    else if (item.status === "processing" || item.status === "shipped") {
      awaitingDelivery += payout;
    }
  }

  return { payoutDue, awaitingDelivery };
}
