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
 * Escrow is the platform's own rule (see the parent CLAUDE.md): money is held
 * until the item is delivered, so anything paid-or-shipped is still in escrow
 * and only delivered items are withdrawable. Both figures are real.
 */
export function summarisePayouts(rows: SaleRow[]) {
  let available = 0;
  let escrow = 0;

  for (const { item } of rows) {
    const payout = Number(item.sellerPayout ?? 0);
    if (item.status === "delivered") available += payout;
    else if (item.status === "paid" || item.status === "shipped") escrow += payout;
  }

  return { available, escrow };
}
