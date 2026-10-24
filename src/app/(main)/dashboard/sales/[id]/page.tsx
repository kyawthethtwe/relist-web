"use client";

import DeliveryTimeline from "@/components/orders/DeliveryTimeline";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/theme/StatusBadge";
import { formatMoney } from "@/lib/money";
import {
  DELIVERY_RUN_TIME,
  DELIVERY_RUN_ZONE,
  itemBadgeOf,
  itemRefundAmountOf,
  payoutStateOf,
} from "@/lib/order-status";
import { summariseSale } from "@/components/dashboard/sales-rows";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { TransactionItem } from "@/services/api/purchase";
import { useGetTransactionDetails } from "@/services/queries/usePurchasesQuery";
import { useUserStore } from "@/services/stores/user";
import { ArrowLeft, DollarSign, MapPin, Package, Truck } from "lucide-react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";

const dispatchAt = `${DELIVERY_RUN_TIME} (${DELIVERY_RUN_ZONE})`;

/**
 * Delivery is simulated and run by Relist, so the seller has nothing to do at
 * any stage: one line on where the item stands. Null where the timeline,
 * which ends on the payout, says it all (shipped, delivered).
 */
function sellerNoteOf(item: TransactionItem): string | null {
  const refund = formatMoney(itemRefundAmountOf(item));
  switch (item.status) {
    case "pending":
      return "Waiting for the buyer to pay.";
    case "processing":
      return `Nothing to ship yourself: Relist dispatches it at the next ${dispatchAt} run.`;
    case "return_requested":
      return `The buyer is returning this item. At the next ${DELIVERY_RUN_TIME} run they're refunded ${refund} and your listing goes back on sale, so there's no payout.`;
    case "returned":
      return "Returned: the buyer was refunded and your listing is back on sale. No payout.";
    case "cancelled":
      return item.refundedAt
        ? `Cancelled before dispatch: the buyer was refunded ${refund} and your listing is back on sale. No payout.`
        : "Cancelled before payment.";
    case "expired":
      return "The buyer didn't pay in time, so the order expired.";
    default:
      // An admin refund leaves a shipped or delivered item's status as it
      // was. A payout already released stands: it's simulated, so there is
      // nothing to claw back.
      if (!item.refundedAt) return null;
      return item.paidOutAt
        ? `Relist refunded the buyer ${refund} for this item after your payout.`
        : `Relist refunded the buyer ${refund} for this item, so there's no payout.`;
  }
}

export default function SaleDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useUserStore();

  const { data: transaction, isLoading, error } = useGetTransactionDetails(params.id as string);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-lime-deep border-t-transparent" />
          <p className="text-sm text-ink-soft">Loading sale details...</p>
        </div>
      </div>
    );
  }

  if (error || !transaction) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <h2 className="text-xl font-bold text-red-700">Failed to load sale details</h2>
        <Button className="mt-4 h-10 rounded-xl" onClick={() => router.back()}>
          Go back
        </Button>
      </div>
    );
  }

  const myItems = transaction.items.filter((item) => item.seller.id === user?.id);
  const totals = summariseSale(myItems);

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
        <p className="page-kicker mb-1">Sale Detail</p>
        <h1 className="text-2xl font-black tracking-tight text-ink md:text-3xl">
          Order #{transaction.id.slice(0, 10)}
        </h1>
        <p className="mt-2 text-sm text-ink-soft">
          Relist handles delivery for this order (it&apos;s simulated on this demo site), so
          there&apos;s nothing to ship. Each item&apos;s progress is shown below.
        </p>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-5">
          <h3 className="flex items-center gap-2 text-lg font-bold text-ink">
            <Package className="h-5 w-5" />
            Your sold items
          </h3>

          {myItems.map((item) => {
            const badge = itemBadgeOf(item);
            const note = sellerNoteOf(item);
            // Returned, refunded and cancelled lines earn nothing
            const earns = payoutStateOf(item) !== "none";
            return (
              <Card className="rounded-2xl border-line" key={item.id}>
                <CardContent className="space-y-4 p-5">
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
                        <h4 className="text-sm font-semibold text-ink md:text-base">
                          {item.product.title}
                        </h4>
                        <div className="text-right">
                          <p className="text-xs text-ink-soft">
                            {earns ? "Net payout" : "No payout"}
                          </p>
                          <p
                            className={cn(
                              "text-lg font-black",
                              earns ? "text-emerald-700" : "text-ink-faint line-through"
                            )}
                          >
                            {formatMoney(item.sellerPayout)}
                          </p>
                        </div>
                      </div>
                      <p className="mt-1 text-xs text-ink-soft md:text-sm">
                        {formatMoney(item.unitPrice)} x {item.quantity} unit(s)
                      </p>
                      <div className="mt-2">
                        <StatusBadge label={badge.label} status={badge.key} />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 rounded-xl border border-line bg-paper p-4">
                    <h5 className="flex items-center gap-2 text-sm font-semibold text-ink">
                      <Truck className="h-4 w-4" />
                      Relist Delivery
                    </h5>
                    <DeliveryTimeline item={item} paidAt={transaction.paidAt} showPayout />
                    {note && <p className="m-0 text-xs leading-[1.45] text-ink-soft">{note}</p>}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="space-y-5">
          <Card className="rounded-2xl border-line">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <MapPin className="h-4 w-4" />
                Delivering to
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <p className="font-semibold text-ink">
                  {transaction.shippingInstructions?.recipientName}
                </p>
                <p className="text-ink-soft">{transaction.shippingInstructions?.phone}</p>
              </div>
              <p className="rounded-lg bg-paper p-3 text-ink-soft">
                {transaction.shippingInstructions?.address || "No address available"}
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-line">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <DollarSign className="h-4 w-4" />
                Financial summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-soft">Sale subtotal</span>
                <span className="font-medium text-ink">{formatMoney(totals.subtotal)}</span>
              </div>
              {totals.refunded > 0 && (
                <div className="flex justify-between">
                  <span className="text-ink-soft">Refunded / returned</span>
                  <span className="font-medium text-rose-600">−{formatMoney(totals.refunded)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-ink-soft">Platform fee</span>
                <span className="font-medium text-rose-600">−{formatMoney(totals.fee)}</span>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-base">
                <span className="font-semibold text-ink-soft">Net earning</span>
                <span className="font-black text-emerald-700">{formatMoney(totals.net)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
