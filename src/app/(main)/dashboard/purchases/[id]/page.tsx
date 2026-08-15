"use client";

import { Button } from "@/components/ui/button";
import StatusBadge, { OrderStatusBadge } from "@/components/theme/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { itemStatusLabel } from "@/lib/order-status";
import type { Transaction } from "@/services/api/purchase";
import { useGetTransactionDetails } from "@/services/queries/usePurchasesQuery";
import { ArrowLeft, Box, CreditCard, MapPin, Package, Truck, TruckIcon } from "lucide-react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";

interface TimelineEvent {
  label: string;
  date?: string;
}

// Chronology of the order from the data we actually store: creation time,
// payment state, and the per-item shipping/delivery timestamps
function buildOrderTimeline(transaction: Transaction): TimelineEvent[] {
  const events: TimelineEvent[] = [{ label: "Order placed", date: transaction.createdAt }];

  if (transaction.paymentStatus === "cancelled") {
    events.push({ label: "Order cancelled" });
  } else if (transaction.paymentStatus === "expired") {
    events.push({ label: "Order expired" });
  } else if (transaction.paymentStatus !== "pending") {
    events.push({ label: "Payment confirmed" });
  }

  const singleItem = transaction.items.length === 1;
  transaction.items.forEach((item) => {
    const name = singleItem ? "Item" : item.product.title;
    if (item.shippedAt) events.push({ label: `${name} shipped`, date: item.shippedAt });
    if (item.deliveredAt) events.push({ label: `${name} delivered`, date: item.deliveredAt });
  });

  if (transaction.paymentStatus === "refunded") {
    events.push({ label: "Payment refunded" });
  }

  return events;
}

export default function TransactionDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const transactionId = params.id as string;

  const { data: transaction, isLoading, error } = useGetTransactionDetails(transactionId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-slate-600">Loading purchase item details...</p>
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

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-200 bg-gradient-to-r from-amber-100/60 via-orange-50 to-teal-50 p-5 md:p-6">
        <div className="mb-3 flex items-center gap-2">
          <Button
            className="h-9 rounded-lg border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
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
            <h1 className="text-2xl font-black tracking-tight text-slate-900 md:text-3xl">
              Order #{transaction.id.slice(0, 10)}
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Placed {new Date(transaction.createdAt).toLocaleString()}
            </p>
          </div>
          <OrderStatusBadge transaction={transaction} />
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-5">
          <Card className="rounded-2xl border-slate-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Package className="h-5 w-5" />
                Items
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {transaction.items.map((item) => (
                <article
                  className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3 md:p-4"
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
                          <h4 className="text-sm font-semibold text-slate-900 md:text-base">
                            {item.product.title}
                          </h4>
                          <p className="text-xs text-slate-500 md:text-sm">
                            Seller: {item.seller.name}
                          </p>
                        </div>
                        <StatusBadge
                          label={itemStatusLabel(item.status, "buyer")}
                          status={item.status}
                        />
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                        <span className="rounded-md bg-white px-2 py-1 text-slate-600">
                          Qty {item.quantity}
                        </span>
                        <span className="font-semibold text-slate-900">
                          ${item.unitPrice.toFixed(2)}
                        </span>
                        <span className="font-semibold text-slate-900">
                          ${(item.unitPrice * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {(item.status === "shipped" || item.status === "delivered") &&
                    item.trackingNumber && (
                      <div className="rounded-lg border border-sky-200 bg-sky-50 p-3 text-sm">
                        <div className="flex items-center gap-2 text-sky-700">
                          <TruckIcon className="h-4 w-4" />
                          <span className="font-semibold">Tracking: {item.trackingNumber}</span>
                        </div>
                        {item.shippingMethod && (
                          <p className="mt-1 text-xs text-slate-600">
                            Carrier: {item.shippingMethod}
                          </p>
                        )}
                      </div>
                    )}
                </article>
              ))}

              <div className="flex items-center justify-between border-t border-slate-200 pt-4">
                <span className="text-sm font-semibold text-slate-600">Total amount</span>
                <span className="text-xl font-black text-slate-900">
                  ${transaction.totalAmount.toFixed(2)}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Truck className="h-5 w-5" />
                Order status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {buildOrderTimeline(transaction).map((event) => (
                <div className="flex gap-3" key={event.label}>
                  <div className="mt-1 h-3 w-3 shrink-0 rounded-full bg-primary" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{event.label}</p>
                    {event.date && (
                      <p className="text-sm text-slate-600">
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
          <Card className="rounded-2xl border-slate-200">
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
                    <p className="font-semibold text-slate-900">
                      {transaction.shippingInstructions.recipientName}
                    </p>
                    <p className="text-slate-600">{transaction.shippingInstructions.phone}</p>
                  </div>
                  <p className="text-slate-600">{transaction.shippingInstructions.address}</p>
                  {transaction.shippingInstructions.notes && (
                    <p className="rounded-lg bg-slate-50 p-2 text-slate-500">
                      {transaction.shippingInstructions.notes}
                    </p>
                  )}
                </>
              ) : (
                <p className="text-slate-500">No shipping details available.</p>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CreditCard className="h-4 w-4" />
                Payment
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Method</span>
                <span className="font-medium text-slate-900">Stripe</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Status</span>
                <StatusBadge status={transaction.paymentStatus} />
              </div>
              {transaction.paymentIntentId && (
                <div className="rounded-lg bg-slate-50 p-2">
                  <p className="text-xs text-slate-500">Payment intent</p>
                  <p className="mt-1 break-all font-mono text-xs text-slate-700">
                    {transaction.paymentIntentId}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Box className="h-4 w-4" />
                Buyer
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p className="font-semibold text-slate-900">{transaction.buyer.name}</p>
              <p className="text-slate-600">{transaction.buyer.email}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
