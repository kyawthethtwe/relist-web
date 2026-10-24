"use client";

import DeliveryTimeline from "@/components/orders/DeliveryTimeline";
import ReasonConfirmDialog from "@/components/orders/ReasonConfirmDialog";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/theme/StatusBadge";
import { formatMoney } from "@/lib/money";
import {
  canRefundItem,
  fulfillmentStatusLabel,
  itemBadgeOf,
  itemRefundAmountOf,
  refundedAmountOf,
  remainingAmountOf,
} from "@/lib/order-status";
import type { TransactionItem } from "@/services/api/purchase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  useGetTransactionDetails,
  useRefundTransaction,
  useRefundTransactionItem,
} from "@/services/queries/usePurchasesQuery";
import { ArrowLeft, CreditCard, MapPin, Package, User } from "lucide-react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";

const formatDateTime = (iso: string) => new Date(iso).toLocaleString();

// What else a single-item refund does, by stage: before dispatch it cancels
// the item, and on a requested return it completes the return now instead of
// at the next delivery run. Both put the listing back on sale. A payout
// already released stays with the seller: it's simulated, so nothing is
// clawed back.
function refundItemEffect(item: TransactionItem): string {
  if (item.status === "processing") return "; the item is cancelled and goes back on sale";
  if (item.status === "return_requested") {
    return "; the return is completed now and the item goes back on sale";
  }
  if (item.paidOutAt) return "; the seller keeps the payout already released";
  return "";
}

export default function AdminTransactionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const transactionId = params.id as string;

  const { data: transaction, isLoading, error } = useGetTransactionDetails(transactionId);
  const refundOrder = useRefundTransaction();
  const refundItem = useRefundTransactionItem();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-lime-deep border-t-transparent" />
          <p className="text-sm text-ink-soft">Loading transaction details...</p>
        </div>
      </div>
    );
  }

  if (error || !transaction) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <h2 className="text-xl font-bold text-red-700">Failed to load transaction</h2>
        <Button className="mt-4 h-10 rounded-xl" onClick={() => router.back()}>
          Go back
        </Button>
      </div>
    );
  }

  const refunded = refundedAmountOf(transaction);
  const remaining = remainingAmountOf(transaction);

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-l-4 border-line border-l-lime bg-white p-5 md:p-6">
        <div className="mb-3 flex items-center gap-2">
          <Button
            className="h-9 rounded-lg border-line bg-white text-ink-soft hover:bg-accent"
            onClick={() => router.push("/admin/transactions")}
            size="sm"
            variant="outline"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to transactions
          </Button>
        </div>
        <p className="page-kicker mb-1">Transaction Detail</p>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-black tracking-tight text-ink md:text-3xl">
            Transaction #{transaction.id.slice(0, 10)}
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={transaction.paymentStatus} />
            <StatusBadge
              label={fulfillmentStatusLabel(transaction.fulfillmentStatus)}
              status={transaction.fulfillmentStatus}
            />
            {transaction.paymentStatus === "paid" && (
              <ReasonConfirmDialog
                cancelLabel="Don't refund"
                confirmLabel={`Refund ${formatMoney(remaining)}`}
                description={`Refunds the remaining ${formatMoney(remaining)} to the buyer's card and closes the order. Items that haven't been dispatched are cancelled and go back on sale. This can't be undone.`}
                onConfirm={(reason) => refundOrder.mutateAsync({ transactionId, reason })}
                pending={refundOrder.isPending}
                reasonPlaceholder="Shown on the order, e.g. item never arrived"
                title="Refund this order?"
                triggerLabel="Refund order"
              />
            )}
          </div>
        </div>
        <p className="mt-2 text-sm text-ink-soft">
          Created {formatDateTime(transaction.createdAt)}
        </p>
        {transaction.cancellationReason && (
          <p className="mt-1 text-sm text-ink-soft">
            Reason on file: {transaction.cancellationReason}
          </p>
        )}
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="rounded-2xl border-line">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Package className="h-5 w-5" />
              Items
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {transaction.items.map((item) => (
              <article
                className="rounded-xl border border-line bg-paper/60 p-3 md:p-4"
                key={item.id}
              >
                <div className="flex gap-3">
                  <Image
                    alt={item.product.title}
                    className="h-20 w-20 rounded-xl object-cover"
                    height={80}
                    src={item.product.images.find((img) => img.isMain)?.url || "/placeholder.jpg"}
                    width={80}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-semibold text-ink md:text-base">
                          {item.product.title}
                        </h4>
                        <p className="text-xs text-ink-soft md:text-sm">
                          Seller: {item.seller.name}
                        </p>
                      </div>
                      <StatusBadge label={itemBadgeOf(item).label} status={itemBadgeOf(item).key} />
                    </div>
                    <div className="mt-2 flex flex-wrap gap-3 text-sm">
                      <span className="rounded-md bg-white px-2 py-1 text-ink-soft">
                        Qty {item.quantity}
                      </span>
                      <span className="font-semibold text-ink">{formatMoney(item.unitPrice)}</span>
                      <span className="font-semibold text-ink">
                        {formatMoney(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Tracking number, any return reason and the seller's
                    simulated payout, for support questions */}
                <DeliveryTimeline
                  className="mt-3 rounded-lg border border-line bg-white px-3 py-3"
                  item={item}
                  paidAt={transaction.paidAt}
                  showPayout
                />

                {/* A completed return already says this on its timeline */}
                {item.refundedAt && item.status !== "returned" && (
                  <p className="m-0 mt-3 rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink-soft">
                    Refunded {formatMoney(itemRefundAmountOf(item))} ·{" "}
                    {formatDateTime(item.refundedAt)}
                  </p>
                )}

                {canRefundItem(transaction, item) && (
                  <div className="mt-3 flex justify-end">
                    <ReasonConfirmDialog
                      cancelLabel="Don't refund"
                      confirmLabel={`Refund ${formatMoney(itemRefundAmountOf(item))}`}
                      description={`Refunds ${formatMoney(itemRefundAmountOf(item))} for ${item.product.title} to the buyer's card${refundItemEffect(item)}. The rest of the order is unchanged. This can't be undone.`}
                      onConfirm={(reason) =>
                        refundItem.mutateAsync({ itemId: item.id, transactionId, reason })
                      }
                      pending={refundItem.isPending && refundItem.variables?.itemId === item.id}
                      reasonPlaceholder="Shown on the order, e.g. arrived damaged"
                      title="Refund this item?"
                      triggerLabel="Refund item"
                    />
                  </div>
                )}
              </article>
            ))}
            <div className="space-y-2 border-t border-line pt-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-ink-soft">Total amount</span>
                <span className="text-xl font-black text-ink">
                  {formatMoney(transaction.totalAmount)}
                </span>
              </div>
              {refunded > 0 && (
                <>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-ink-soft">Refunded</span>
                    <span className="font-semibold text-ink">−{formatMoney(refunded)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-ink-soft">Kept after refunds</span>
                    <span className="font-semibold text-ink">{formatMoney(remaining)}</span>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-5">
          <Card className="rounded-2xl border-line">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <User className="h-4 w-4" />
                Buyer
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p className="font-semibold text-ink">{transaction.buyer.name}</p>
              <p className="text-ink-soft">{transaction.buyer.email}</p>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-line">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <MapPin className="h-4 w-4" />
                Shipping details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {transaction.shippingInstructions ? (
                <>
                  <p className="font-semibold text-ink">
                    {transaction.shippingInstructions.recipientName}
                  </p>
                  <p className="text-ink-soft">{transaction.shippingInstructions.phone}</p>
                  <p className="rounded-lg bg-paper p-3 text-ink-soft">
                    {transaction.shippingInstructions.address}
                  </p>
                </>
              ) : (
                <p className="text-ink-soft">No shipping details provided.</p>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-line">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <CreditCard className="h-4 w-4" />
                Payment
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-soft">Method</span>
                <span className="font-medium text-ink">Stripe</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-soft">Status</span>
                <StatusBadge status={transaction.paymentStatus} />
              </div>
              {transaction.paidAt && (
                <div className="flex justify-between">
                  <span className="text-ink-soft">Paid</span>
                  <span className="font-medium text-ink">{formatDateTime(transaction.paidAt)}</span>
                </div>
              )}
              {refunded > 0 && (
                <div className="flex justify-between">
                  <span className="text-ink-soft">Refunded</span>
                  <span className="font-medium text-ink">{formatMoney(refunded)}</span>
                </div>
              )}
              {transaction.paymentIntentId && (
                <div className="rounded-lg bg-paper p-2">
                  <p className="text-xs text-ink-soft">Payment intent</p>
                  <p className="mt-1 break-all font-mono text-xs text-ink-soft">
                    {transaction.paymentIntentId}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
