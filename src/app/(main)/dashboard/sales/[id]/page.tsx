"use client";

import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/theme/StatusBadge";
import { itemStatusLabel } from "@/lib/order-status";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  useGetTransactionDetails,
  useUpdateTransactionItem,
} from "@/services/queries/usePurchasesQuery";
import { useUserStore } from "@/services/stores/user";
import { ArrowLeft, DollarSign, MapPin, Package, Truck } from "lucide-react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

export default function SaleDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useUserStore();
  const updateItemMutation = useUpdateTransactionItem();

  const [trackingInputs, setTrackingInputs] = useState<Record<string, string>>({});
  const [carrierInputs, setCarrierInputs] = useState<Record<string, string>>({});

  const { data: transaction, isLoading, error } = useGetTransactionDetails(params.id as string);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-slate-600">Loading sale details...</p>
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
  const myTotalRevenue = myItems.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
  const myTotalCommission = myItems.reduce((acc, item) => acc + (item.commissionAmount || 0), 0);
  const myTotalEarnings = myItems.reduce((acc, item) => acc + (item.sellerPayout || 0), 0);

  const handleUpdate = async (itemId: string) => {
    if (!trackingInputs[itemId]) return;

    await updateItemMutation.mutateAsync({
      itemId,
      data: {
        status: "shipped",
        trackingNumber: trackingInputs[itemId],
        shippingMethod: carrierInputs[itemId],
      },
    });
  };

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
        <p className="page-kicker mb-1">Sale Detail</p>
        <h1 className="text-2xl font-black tracking-tight text-slate-900 md:text-3xl">
          Order #{transaction.id.slice(0, 10)}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Manage shipping updates for sold items in this order.
        </p>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-5">
          <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <Package className="h-5 w-5" />
            Your sold items
          </h3>

          {myItems.map((item) => (
            <Card className="rounded-2xl border-slate-200" key={item.id}>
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
                      <h4 className="text-sm font-semibold text-slate-900 md:text-base">
                        {item.product.title}
                      </h4>
                      <div className="text-right">
                        <p className="text-xs text-slate-500">Net payout</p>
                        <p className="text-lg font-black text-emerald-700">
                          ${item.sellerPayout.toFixed(2)}
                        </p>
                      </div>
                    </div>
                    <p className="mt-1 text-xs text-slate-500 md:text-sm">
                      ${item.unitPrice.toFixed(2)} x {item.quantity} unit(s)
                    </p>
                    <div className="mt-2">
                      <StatusBadge
                        label={itemStatusLabel(item.status, "seller")}
                        status={item.status}
                      />
                    </div>
                  </div>
                </div>

                {item.status === "paid" && (
                  <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <h5 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                      <Truck className="h-4 w-4" />
                      Shipping update
                    </h5>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor={`carrier-${item.id}`}>Carrier</Label>
                        <Input
                          className="h-10 rounded-xl border-slate-300"
                          id={`carrier-${item.id}`}
                          onChange={(e) =>
                            setCarrierInputs({ ...carrierInputs, [item.id]: e.target.value })
                          }
                          value={carrierInputs[item.id] || ""}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`tracking-${item.id}`}>Tracking number</Label>
                        <Input
                          className="h-10 rounded-xl border-slate-300"
                          id={`tracking-${item.id}`}
                          onChange={(e) =>
                            setTrackingInputs({ ...trackingInputs, [item.id]: e.target.value })
                          }
                          value={trackingInputs[item.id] || ""}
                        />
                      </div>
                    </div>
                    <Button
                      className="h-10 w-full rounded-xl"
                      disabled={!trackingInputs[item.id] || updateItemMutation.isPending}
                      onClick={() => handleUpdate(item.id)}
                    >
                      {updateItemMutation.isPending ? "Updating..." : "Confirm shipment"}
                    </Button>
                  </div>
                )}

                {(item.status === "shipped" || item.status === "delivered") && (
                  <div className="rounded-xl border border-sky-200 bg-sky-50 p-3 text-sm">
                    <p className="text-slate-700">
                      <span className="font-semibold">Carrier:</span> {item.shippingMethod || "N/A"}
                    </p>
                    <p className="mt-1 text-slate-700">
                      <span className="font-semibold">Tracking:</span>{" "}
                      {item.trackingNumber || "N/A"}
                    </p>
                    {item.status === "shipped" && (
                      <p className="mt-2 text-xs text-slate-500">
                        Delivery is confirmed automatically once the carrier completes the
                        shipment.
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="space-y-5">
          <Card className="rounded-2xl border-slate-200">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <MapPin className="h-4 w-4" />
                Ship to
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <p className="font-semibold text-slate-900">
                  {transaction.shippingInstructions?.recipientName}
                </p>
                <p className="text-slate-600">{transaction.shippingInstructions?.phone}</p>
              </div>
              <p className="rounded-lg bg-slate-50 p-3 text-slate-600">
                {transaction.shippingInstructions?.address || "No address available"}
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-200">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <DollarSign className="h-4 w-4" />
                Financial summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Sale subtotal</span>
                <span className="font-medium text-slate-900">${myTotalRevenue.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Platform fee</span>
                <span className="font-medium text-rose-600">-${myTotalCommission.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-3 text-base">
                <span className="font-semibold text-slate-700">Net earning</span>
                <span className="font-black text-emerald-700">${myTotalEarnings.toFixed(2)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
