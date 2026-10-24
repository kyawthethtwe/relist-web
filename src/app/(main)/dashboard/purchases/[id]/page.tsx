"use client";

import CompletePayment from "@/components/orders/CompletePayment";
import DeliveryTimeline from "@/components/orders/DeliveryTimeline";
import ReasonConfirmDialog from "@/components/orders/ReasonConfirmDialog";
import { Button } from "@/components/ui/button";
import StatusBadge, { OrderStatusBadge } from "@/components/theme/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatMoney } from "@/lib/money";
import {
  canCancelItem,
  canCancelOrder,
  canRequestReturn,
  DELIVERY_RUN_TIME,
  DELIVERY_RUN_ZONE,
  isPaymentWindowOpen,
  itemBadgeOf,
  itemRefundAmountOf,
  refundedAmountOf,
  remainingAmountOf,
  RETURN_WINDOW_DAYS,
  returnDeadlineOf,
} from "@/lib/order-status";
import type { Transaction, TransactionItem } from "@/services/api/purchase";
import {
  useCancelTransaction,
  useCancelTransactionItem,
  useGetTransactionDetails,
  useRequestItemReturn,
} from "@/services/queries/usePurchasesQuery";
import {
  ArrowLeft,
  Box,
  Clock,
  CreditCard,
  History,
  MapPin,
  Package,
  RotateCcw,
} from "lucide-react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";

interface TimelineEvent {
  label: string;
  date?: string | null;
}

const formatDay = (date: Date | string) =>
  new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

// Order-level chronology: creation and the payment's fate. Each item's
// delivery stages are on its own timeline in the Items card.
function buildOrderTimeline(transaction: Transaction): TimelineEvent[] {
  const events: TimelineEvent[] = [{ label: "Order placed", date: transaction.createdAt }];

  if (transaction.paymentStatus === "cancelled") {
    events.push({ label: "Order cancelled" });
  } else if (transaction.paymentStatus === "expired") {
    events.push({ label: "Order expired" });
  } else if (transaction.paymentStatus !== "pending") {
    events.push({ label: "Payment confirmed", date: transaction.paidAt });
  }

  if (transaction.paymentStatus === "refunded") {
    // The last line's refund is what closed the order
    const lastRefund = transaction.items
      .map((item) => item.refundedAt)
      .filter(Boolean)
      .sort()
      .at(-1);
    events.push({
      label: `Order refunded · ${formatMoney(refundedAmountOf(transaction))}`,
      date: lastRefund,
    });
  }

  return events;
}

/**
 * A delivered item the buyer kept past the return window: the date it closed,
 * so the page can say why there is no return button. Null otherwise.
 */
function closedReturnWindowOf(transaction: Transaction, item: TransactionItem): Date | null {
  if (transaction.paymentStatus !== "paid" || item.status !== "delivered" || item.refundedAt) {
    return null;
  }
  const deadline = returnDeadlineOf(item);
  return deadline && !canRequestReturn(transaction, item) ? deadline : null;
}

export default function TransactionDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const transactionId = params.id as string;

  const { data: transaction, isLoading, error } = useGetTransactionDetails(transactionId);
  const cancelOrder = useCancelTransaction();
  const cancelItem = useCancelTransactionItem();
  const requestReturn = useRequestItemReturn();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-lime-deep border-t-transparent" />
          <p className="text-sm text-ink-soft">Loading purchase item details...</p>
        </div>
      </div>
    );
  }

  if (error || !transaction) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <h2 className="text-xl font-bold text-red-700">Failed to load details</h2>
        <p className="mt-2 text-sm text-red-600">Please try again.</p>
        <Button className="mt-4 h-10 rounded-xl" onClick={() => router.back()}>
          Go back
        </Button>
      </div>
    );
  }

  const isPending = transaction.paymentStatus === "pending";
  const paymentOpen = isPaymentWindowOpen(transaction);
  const orderCancellable = canCancelOrder(transaction);
  const cancellableItems = transaction.items.filter((item) => canCancelItem(transaction, item));
  // With one item left to cancel, "Cancel item" would do exactly what
  // "Cancel order" does; offer only the order-level button then
  const showItemCancel = !(orderCancellable && cancellableItems.length <= 1);
  const refunded = refundedAmountOf(transaction);
  const remaining = remainingAmountOf(transaction);
  const dispatchAt = `${DELIVERY_RUN_TIME} (${DELIVERY_RUN_ZONE})`;
  const reservedUntil = transaction.expiresAt
    ? new Date(transaction.expiresAt).toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      })
    : null;

  const cancelOrderDialog = (
    <ReasonConfirmDialog
      cancelLabel="Keep order"
      confirmLabel="Cancel order"
      description={
        isPending
          ? "The items go back on sale. You haven't been charged, so there is nothing to refund."
          : `Nothing has been dispatched yet, so the whole order is cancelled and ${formatMoney(remaining)} is refunded to your card. Refunds usually take 5–10 business days to appear.`
      }
      onConfirm={(reason) => cancelOrder.mutateAsync({ transactionId, reason })}
      pending={cancelOrder.isPending}
      reasonPlaceholder="Changed my mind, ordered by mistake…"
      title="Cancel this order?"
      triggerLabel="Cancel order"
    />
  );

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-l-4 border-line border-l-lime bg-white p-5 md:p-6">
        <div className="mb-3 flex items-center gap-2">
          <Button
            className="h-9 rounded-lg border-line bg-white text-ink-soft hover:bg-accent"
            onClick={() => router.back()}
            size="sm"
            variant="outline"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="page-kicker mb-1">Purchase Detail</p>
            <h1 className="text-2xl font-black tracking-tight text-ink md:text-3xl">
              Order #{transaction.id.slice(0, 10)}
            </h1>
            <p className="mt-2 text-sm text-ink-soft">
              Placed {new Date(transaction.createdAt).toLocaleString()}
            </p>
          </div>
          <OrderStatusBadge transaction={transaction} />
        </div>
      </section>

      {isPending && paymentOpen && (
        <section className="flex flex-col gap-4 rounded-xl border border-line bg-white p-5 md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 gap-3">
              <Clock className="mt-0.5 h-5 w-5 flex-none text-amber-700" />
              <div>
                <h2 className="text-lg font-bold text-ink">Waiting for your payment</h2>
                <p className="mt-1 text-sm text-ink-soft">
                  {reservedUntil
                    ? `The items are reserved for you until ${reservedUntil}. `
                    : "The items are reserved for you for now. "}
                  Pay to complete the order, or cancel it to put them back on sale.
                </p>
              </div>
            </div>
            {cancelOrderDialog}
          </div>
          <CompletePayment transaction={transaction} />
        </section>
      )}

      {isPending && !paymentOpen && (
        <section className="flex gap-3 rounded-xl border border-line bg-white p-5 md:p-6">
          <Clock className="mt-0.5 h-5 w-5 flex-none text-ink-soft" />
          <div>
            <h2 className="text-lg font-bold text-ink">Payment window closed</h2>
            <p className="mt-1 text-sm text-ink-soft">
              This order wasn&apos;t paid in time, so it will be cancelled automatically and the
              items released. You haven&apos;t been charged.
            </p>
          </div>
        </section>
      )}

      {!isPending && orderCancellable && (
        <section className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-line bg-white p-5 md:p-6">
          <div className="flex min-w-0 gap-3">
            <RotateCcw className="mt-0.5 h-5 w-5 flex-none text-ink-soft" />
            <div>
              <h2 className="text-lg font-bold text-ink">Changed your mind?</h2>
              <p className="mt-1 text-sm text-ink-soft">
                {`Nothing has been dispatched yet. You can cancel until it's dispatched at ${dispatchAt} and get ${formatMoney(remaining)} back on your card.`}
              </p>
            </div>
          </div>
          {cancelOrderDialog}
        </section>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-5">
          <Card className="rounded-2xl border-line">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Package className="h-5 w-5" />
                Items
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {transaction.items.map((item) => {
                const badge = itemBadgeOf(item);
                const returnDeadline = returnDeadlineOf(item);
                const returnable = canRequestReturn(transaction, item);
                const returnClosedOn = closedReturnWindowOf(transaction, item);

                return (
                  <article
                    className="space-y-3 rounded-xl border border-line bg-paper/60 p-3 md:p-4"
                    key={item.id}
                  >
                    <div className="flex gap-3">
                      <Image
                        alt={item.product.title}
                        className="h-20 w-20 rounded-xl object-cover"
                        height={80}
                        src={
                          item.product.images.find((img) => img.isMain)?.url || "/placeholder.jpg"
                        }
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
                          <StatusBadge label={badge.label} status={badge.key} />
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                          <span className="rounded-md bg-white px-2 py-1 text-ink-soft">
                            Qty {item.quantity}
                          </span>
                          <span className="font-semibold text-ink">
                            {formatMoney(item.unitPrice)}
                          </span>
                          <span className="font-semibold text-ink">
                            {formatMoney(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <DeliveryTimeline
                      className="rounded-lg border border-line bg-white px-3 py-3"
                      item={item}
                      paidAt={transaction.paidAt}
                    />

                    {/* A completed return already says this on its timeline */}
                    {item.refundedAt && item.status !== "returned" && (
                      <p className="m-0 rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink-soft">
                        Refunded {formatMoney(itemRefundAmountOf(item))} on{" "}
                        {formatDay(item.refundedAt)}
                      </p>
                    )}

                    {showItemCancel && canCancelItem(transaction, item) && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-white px-3 py-2">
                        <p className="m-0 text-sm text-ink-soft">
                          You can cancel until it&apos;s dispatched at {DELIVERY_RUN_TIME}.
                        </p>
                        <ReasonConfirmDialog
                          cancelLabel="Keep item"
                          confirmLabel="Cancel item"
                          description={`${item.product.title} is cancelled and ${formatMoney(itemRefundAmountOf(item))} is refunded to your card. The rest of the order carries on as normal.`}
                          onConfirm={(reason) =>
                            cancelItem.mutateAsync({ itemId: item.id, transactionId, reason })
                          }
                          pending={cancelItem.isPending && cancelItem.variables?.itemId === item.id}
                          reasonPlaceholder="Changed my mind, found it elsewhere…"
                          title="Cancel this item?"
                          triggerLabel="Cancel item"
                        />
                      </div>
                    )}

                    {returnable && returnDeadline && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-white px-3 py-2">
                        <p className="m-0 text-sm text-ink-soft">
                          {`Not what you expected? You can return it until ${formatDay(returnDeadline)}.`}
                        </p>
                        <ReasonConfirmDialog
                          cancelLabel="Keep item"
                          confirmLabel="Request return"
                          description={`Delivery is simulated, so there's nothing to send back. At the next ${DELIVERY_RUN_TIME} run (${DELIVERY_RUN_ZONE}) ${item.product.title} is marked returned, ${formatMoney(itemRefundAmountOf(item))} is refunded to your card and the listing goes back on sale. A return can't be withdrawn once requested.`}
                          onConfirm={(reason) =>
                            requestReturn.mutateAsync({ itemId: item.id, transactionId, reason })
                          }
                          pending={
                            requestReturn.isPending && requestReturn.variables?.itemId === item.id
                          }
                          reasonPlaceholder="Not as described, arrived damaged…"
                          reasonRequired
                          title="Return this item?"
                          triggerLabel="Request return"
                        />
                      </div>
                    )}

                    {returnClosedOn && (
                      <p className="m-0 rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink-soft">
                        The {RETURN_WINDOW_DAYS}-day return window closed on{" "}
                        {formatDay(returnClosedOn)}.
                      </p>
                    )}
                  </article>
                );
              })}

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
                      <span className="text-ink-soft">Paid after refunds</span>
                      <span className="font-semibold text-ink">{formatMoney(remaining)}</span>
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-line">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <History className="h-5 w-5" />
                Order history
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {buildOrderTimeline(transaction).map((event, index) => (
                <div className="flex gap-3" key={`${index}-${event.label}`}>
                  <div className="mt-1 h-3 w-3 shrink-0 rounded-full bg-primary" />
                  <div>
                    <p className="text-sm font-semibold text-ink">{event.label}</p>
                    {event.date && (
                      <p className="text-sm text-ink-soft">
                        {new Date(event.date).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="rounded-2xl border-line">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <MapPin className="h-4 w-4" />
                Shipping details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {transaction.shippingInstructions ? (
                <>
                  <div>
                    <p className="font-semibold text-ink">
                      {transaction.shippingInstructions.recipientName}
                    </p>
                    <p className="text-ink-soft">{transaction.shippingInstructions.phone}</p>
                  </div>
                  <p className="text-ink-soft">{transaction.shippingInstructions.address}</p>
                  {transaction.shippingInstructions.notes && (
                    <p className="rounded-lg bg-paper p-2 text-ink-soft">
                      {transaction.shippingInstructions.notes}
                    </p>
                  )}
                </>
              ) : (
                <p className="text-ink-soft">No shipping details available.</p>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-line">
            <CardHeader>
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
                  <span className="font-medium text-ink">{formatDay(transaction.paidAt)}</span>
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

          <Card className="rounded-2xl border-line">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Box className="h-4 w-4" />
                Buyer
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p className="font-semibold text-ink">{transaction.buyer.name}</p>
              <p className="text-ink-soft">{transaction.buyer.email}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
