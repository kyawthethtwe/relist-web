"use client";

import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/theme/StatusBadge";
import { fulfillmentStatusLabel } from "@/lib/order-status";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGetTransactionDetails } from "@/services/queries/usePurchasesQuery";
import { ArrowLeft, CreditCard, MapPin, Package, User } from "lucide-react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";

export default function AdminTransactionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const transactionId = params.id as string;

  const { data: transaction, isLoading, error } = useGetTransactionDetails(transactionId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-slate-600">Loading transaction details...</p>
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

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-200 bg-gradient-to-r from-amber-100/60 via-orange-50 to-teal-50 p-5 md:p-6">
        <div className="mb-3 flex items-center gap-2">
          <Button
            className="h-9 rounded-lg border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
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
          <h1 className="text-2xl font-black tracking-tight text-slate-900 md:text-3xl">
            Transaction #{transaction.id.slice(0, 10)}
          </h1>
          <div className="flex items-center gap-2">
            <StatusBadge status={transaction.paymentStatus} />
            <StatusBadge
              label={fulfillmentStatusLabel(transaction.fulfillmentStatus)}
              status={transaction.fulfillmentStatus}
            />
          </div>
        </div>
        <p className="mt-2 text-sm text-slate-600">
          Created {new Date(transaction.createdAt).toLocaleString()}
        </p>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.2fr_0.8fr]">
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
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 md:p-4"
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
                      <StatusBadge status={item.status} />
                    </div>
                    <div className="mt-2 flex flex-wrap gap-3 text-sm">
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

        <div className="space-y-5">
          <Card className="rounded-2xl border-slate-200">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <User className="h-4 w-4" />
                Buyer
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p className="font-semibold text-slate-900">{transaction.buyer.name}</p>
              <p className="text-slate-600">{transaction.buyer.email}</p>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-200">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <MapPin className="h-4 w-4" />
                Shipping details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {transaction.shippingInstructions ? (
                <>
                  <p className="font-semibold text-slate-900">
                    {transaction.shippingInstructions.recipientName}
                  </p>
                  <p className="text-slate-600">{transaction.shippingInstructions.phone}</p>
                  <p className="rounded-lg bg-slate-50 p-3 text-slate-600">
                    {transaction.shippingInstructions.address}
                  </p>
                </>
              ) : (
                <p className="text-slate-500">No shipping details provided.</p>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-200">
            <CardHeader className="pb-3">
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
        </div>
      </div>
    </div>
  );
}
