"use client";

import MainPadding from "@/components/theme/MainPadding";
import PageIntro from "@/components/theme/PageIntro";
import { Button } from "@/components/ui/button";
import { useGetTransaction } from "@/services/queries/paymentQueries";
import { AlertCircle, CheckCircle2, Clock3, Loader2, Package } from "lucide-react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";

export default function OrderConfirmationPage() {
  const params = useParams();
  const router = useRouter();
  const { data: transaction, isLoading, error, refetch } = useGetTransaction(params.id as string);

  useEffect(() => {
    if (!transaction || transaction.status !== "pending") return;
    const timer = setInterval(() => {
      void refetch();
    }, 5000);

    return () => clearInterval(timer);
  }, [refetch, transaction]);

  if (isLoading) {
    return (
      <MainPadding className="pb-16">
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <Loader2 className="mx-auto mb-4 h-10 w-10 animate-spin text-primary" />
            <p className="text-sm text-slate-600">Loading order details...</p>
          </div>
        </div>
      </MainPadding>
    );
  }

  if (error || !transaction) {
    return (
      <MainPadding className="pb-16">
        <PageIntro
          description="We could not find this order confirmation."
          kicker="Order"
          title="Order unavailable"
        />
        <div className="page-card p-8 text-center">
          <p className="text-sm text-slate-600">
            {error instanceof Error ? error.message : "Order not found"}
          </p>
          <Button className="mt-5 h-10 rounded-xl" onClick={() => router.push("/")}>
            Return home
          </Button>
        </div>
      </MainPadding>
    );
  }

  const orderCode = transaction.id.slice(0, 8).toUpperCase();
  const orderedDate = new Date(transaction.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const status = transaction.status.toLowerCase();

  const statusUiMap: Record<
    string,
    {
      kicker: string;
      description: string;
      bannerLabel: string;
      bannerClass: string;
      iconBgClass: string;
      iconType: "success" | "pending" | "alert";
    }
  > = {
    pending: {
      kicker: "Order Received",
      description: "Your payment is being confirmed. This can take a moment while we verify it.",
      bannerLabel: "Payment pending confirmation",
      bannerClass: "text-amber-700",
      iconBgClass: "bg-amber-600",
      iconType: "pending",
    },
    paid: {
      kicker: "Order Confirmed",
      description:
        "Your payment has been received. We will keep you updated as sellers process shipment.",
      bannerLabel: "Payment successful",
      bannerClass: "text-emerald-700",
      iconBgClass: "bg-emerald-600",
      iconType: "success",
    },
    shipping: {
      kicker: "Order Confirmed",
      description: "Payment is confirmed and sellers are preparing shipment.",
      bannerLabel: "Payment successful",
      bannerClass: "text-emerald-700",
      iconBgClass: "bg-emerald-600",
      iconType: "success",
    },
    completed: {
      kicker: "Order Completed",
      description: "Payment is confirmed and this order has been completed.",
      bannerLabel: "Payment successful",
      bannerClass: "text-emerald-700",
      iconBgClass: "bg-emerald-600",
      iconType: "success",
    },
    refunded: {
      kicker: "Order Refunded",
      description: "This payment was refunded. Check your payment method for the refund timeline.",
      bannerLabel: "Payment refunded",
      bannerClass: "text-slate-700",
      iconBgClass: "bg-slate-600",
      iconType: "alert",
    },
    cancelled: {
      kicker: "Order Cancelled",
      description: "This order was cancelled and will not be fulfilled.",
      bannerLabel: "Order cancelled",
      bannerClass: "text-rose-700",
      iconBgClass: "bg-rose-600",
      iconType: "alert",
    },
    expired: {
      kicker: "Order Expired",
      description: "This order expired before payment confirmation.",
      bannerLabel: "Payment expired",
      bannerClass: "text-orange-700",
      iconBgClass: "bg-orange-600",
      iconType: "alert",
    },
  };

  const statusUi = statusUiMap[status] ?? statusUiMap.pending;

  return (
    <MainPadding className="pb-16">
      <PageIntro
        description={statusUi.description}
        kicker={statusUi.kicker}
        title={`Thanks for your order #${orderCode}`}
      />

      <section className="page-card mb-6 overflow-hidden">
        <div className="bg-gradient-to-r from-emerald-100/70 via-green-50 to-teal-50 px-5 py-6 md:px-8 md:py-8">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`inline-flex h-11 w-11 items-center justify-center rounded-full text-white ${statusUi.iconBgClass}`}
            >
              {statusUi.iconType === "success" && <CheckCircle2 className="h-6 w-6" />}
              {statusUi.iconType === "pending" && <Clock3 className="h-6 w-6" />}
              {statusUi.iconType === "alert" && <AlertCircle className="h-6 w-6" />}
            </span>
            <div>
              <p className={`text-sm font-semibold ${statusUi.bannerClass}`}>
                {statusUi.bannerLabel}
              </p>
              <p className="text-sm text-slate-600">Ordered on {orderedDate}</p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 p-5 md:grid-cols-4 md:p-8">
          <article className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">Order number</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">#{orderCode}</p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">Status</p>
            <p className="mt-1 text-sm font-semibold capitalize text-slate-900">
              {transaction.status}
            </p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">Items</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">{transaction.items.length}</p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">Total paid</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              ${transaction.totalAmount.toFixed(2)}
            </p>
          </article>
        </div>
      </section>

      <section className="page-card mb-6 p-5 md:p-8">
        <h2 className="text-xl font-black tracking-tight text-slate-900 md:text-2xl">
          Order items
        </h2>
        <div className="mt-5 space-y-4">
          {transaction.items.map((item) => (
            <article
              className="flex gap-4 rounded-xl border border-slate-200 bg-white p-3 md:p-4"
              key={item.id}
            >
              <Image
                alt={item.product.title}
                className="h-20 w-20 rounded-xl object-cover"
                height={80}
                src={item.product.images.find((img) => img.isMain)?.url || "/placeholder.jpg"}
                width={80}
              />
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-semibold text-slate-900 md:text-base">
                  {item.product.title}
                </p>
                <p className="mt-1 text-xs text-slate-500 md:text-sm">Sold by {item.seller.name}</p>
                <p className="mt-1 text-xs text-slate-500 md:text-sm">
                  Qty {item.quantity} x ${item.unitPrice.toFixed(2)}
                </p>
              </div>
              <p className="text-sm font-semibold text-slate-900 md:text-base">
                ${(item.unitPrice * item.quantity).toFixed(2)}
              </p>
            </article>
          ))}
        </div>
      </section>

      {transaction.shippingInstructions && (
        <section className="page-card mb-6 p-5 md:p-8">
          <div className="mb-4 flex items-center gap-2">
            <Package className="h-5 w-5 text-slate-700" />
            <h2 className="text-xl font-black tracking-tight text-slate-900 md:text-2xl">
              Shipping details
            </h2>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-sm font-semibold text-slate-900">
              {transaction.shippingInstructions.recipientName}
            </p>
            <p className="mt-1 text-sm text-slate-600">{transaction.shippingInstructions.phone}</p>
            <p className="mt-1 text-sm text-slate-600">
              {transaction.shippingInstructions.address}
            </p>
            {transaction.shippingInstructions.notes && (
              <p className="mt-2 text-sm italic text-slate-500">
                {transaction.shippingInstructions.notes}
              </p>
            )}
          </div>
        </section>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          className="h-11 rounded-xl border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
          onClick={() => router.push("/dashboard/purchases")}
          variant="outline"
        >
          View purchase history
        </Button>
        <Button className="h-11 rounded-xl" onClick={() => router.push("/products")}>
          Continue shopping
        </Button>
      </div>
    </MainPadding>
  );
}
