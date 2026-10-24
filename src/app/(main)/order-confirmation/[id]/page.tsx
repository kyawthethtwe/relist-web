"use client";

import MainPadding from "@/components/theme/MainPadding";
import PageIntro from "@/components/theme/PageIntro";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/money";
import { getOrderStatus, isPaymentWindowOpen } from "@/lib/order-status";
import { useConfirmPayment, useGetTransaction } from "@/services/queries/paymentQueries";
import { useCartStore } from "@/services/stores/cart";
import { AlertCircle, CheckCircle2, Clock3, Loader2, Package } from "lucide-react";
import Image from "next/image";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

const LoadingState = () => (
  <MainPadding className="pb-16">
    <div className="flex items-center justify-center py-20">
      <div className="text-center">
        <Loader2 className="mx-auto mb-4 h-10 w-10 animate-spin text-lime-deep" />
        <p className="text-sm text-ink-soft">Loading order details...</p>
      </div>
    </div>
  </MainPadding>
);

// useSearchParams needs a Suspense boundary above it
export default function OrderConfirmationPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <OrderConfirmation />
    </Suspense>
  );
}

function OrderConfirmation() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const clearPurchased = useCartStore((state) => state.clearPurchased);
  const { mutate: confirmPayment } = useConfirmPayment();
  const confirmedIntent = useRef<string | null>(null);
  const [checking, setChecking] = useState(false);

  // Stripe appends redirect_status (and payment_intent) when a payment method
  // sent the buyer away — 3-D Secure, a bank page — and back to return_url.
  // The in-page flow arrives without them.
  const redirectStatus = searchParams.get("redirect_status");
  const redirectIntentId = searchParams.get("payment_intent");
  const redirectFailed = redirectStatus === "failed";
  const redirectAccepted = redirectStatus === "succeeded" || redirectStatus === "processing";

  // Polls while pending (capped in the hook), except after a failed redirect:
  // nothing is on its way, so there is nothing to wait for.
  const {
    data: transaction,
    isLoading,
    error,
    refetch,
  } = useGetTransaction(params.id as string, { pollWhilePending: !redirectFailed });

  // The in-page flow clears the cart before navigating here; a redirect lands
  // here straight from the bank, so this page has to. Only this order's
  // products go, so a reload of the return URL can't empty a basket the buyer
  // has filled since.
  const purchasedIds = transaction?.items.map((item) => item.productId).join(",");
  useEffect(() => {
    if (redirectAccepted && purchasedIds) clearPurchased(purchasedIds.split(","));
  }, [redirectAccepted, purchasedIds, clearPurchased]);

  // The same backup the in-page flow runs after a succeeded payment: if the
  // webhook is slow or misconfigured, this still moves the order to paid. The
  // backend checks the intent with Stripe, so a stale or edited URL can't
  // mark anything paid. Once per intent, however often the effect re-runs.
  const awaitingPayment = transaction?.paymentStatus === "pending";
  const transactionId = transaction?.id;
  useEffect(() => {
    if (redirectStatus !== "succeeded" || !redirectIntentId || !transactionId) return;
    if (!awaitingPayment || confirmedIntent.current === redirectIntentId) return;
    confirmedIntent.current = redirectIntentId;
    confirmPayment({ transactionId, paymentIntentId: redirectIntentId });
  }, [redirectStatus, redirectIntentId, transactionId, awaitingPayment, confirmPayment]);

  // A manual check, separate from isFetching so the button doesn't flicker
  // with every background poll
  const checkAgain = async () => {
    setChecking(true);
    await refetch();
    setChecking(false);
  };

  if (isLoading) {
    return <LoadingState />;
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
          <p className="text-sm text-ink-soft">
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
  // A failed redirect only matters while the order is still unpaid; a later
  // retry from Purchases may have paid it since.
  const status =
    transaction.paymentStatus === "pending" && redirectFailed
      ? "payment_failed"
      : transaction.paymentStatus;
  const canRetry = status === "payment_failed" && isPaymentWindowOpen(transaction);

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
      kicker: "Payment processing",
      description:
        "Your payment is being confirmed. Card payments take a few seconds; some bank methods take longer. This page keeps checking for a couple of minutes.",
      bannerLabel: "Payment processing",
      bannerClass: "text-amber-700",
      iconBgClass: "bg-ink",
      iconType: "pending",
    },
    payment_failed: {
      kicker: "Payment failed",
      description: canRetry
        ? "Your payment didn't go through and you haven't been charged. The items are still reserved for you — try again from Purchases."
        : "Your payment didn't go through and you haven't been charged. The reservation has run out, so the items are going back on sale.",
      bannerLabel: "Payment didn't go through",
      bannerClass: "text-rose-700",
      iconBgClass: "bg-rose-600",
      iconType: "alert",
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
    refunded: {
      kicker: "Order Refunded",
      description: "This payment was refunded. Check your payment method for the refund timeline.",
      bannerLabel: "Payment refunded",
      bannerClass: "text-ink-soft",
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
      iconBgClass: "bg-ink",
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
        <div className="border-l-4 border-l-lime bg-white px-5 py-6 md:px-8 md:py-8">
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
              <p className="text-sm text-ink-soft">Ordered on {orderedDate}</p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 p-5 md:grid-cols-4 md:p-8">
          <article className="rounded-xl border border-line bg-white p-4">
            <p className="text-xs uppercase tracking-wide text-ink-soft">Order number</p>
            <p className="mt-1 text-sm font-semibold text-ink">#{orderCode}</p>
          </article>
          <article className="rounded-xl border border-line bg-white p-4">
            <p className="text-xs uppercase tracking-wide text-ink-soft">Status</p>
            <p className="mt-1 text-sm font-semibold text-ink">
              {getOrderStatus(transaction).label}
            </p>
          </article>
          <article className="rounded-xl border border-line bg-white p-4">
            <p className="text-xs uppercase tracking-wide text-ink-soft">Items</p>
            <p className="mt-1 text-sm font-semibold text-ink">{transaction.items.length}</p>
          </article>
          <article className="rounded-xl border border-line bg-white p-4">
            <p className="text-xs uppercase tracking-wide text-ink-soft">
              {transaction.paymentStatus === "pending" ? "Total" : "Total paid"}
            </p>
            <p className="mt-1 text-sm font-semibold text-ink">
              {formatMoney(transaction.totalAmount)}
            </p>
          </article>
        </div>
      </section>

      <section className="page-card mb-6 p-5 md:p-8">
        <h2 className="text-xl font-black tracking-tight text-ink md:text-2xl">Order items</h2>
        <div className="mt-5 space-y-4">
          {transaction.items.map((item) => (
            <article
              className="flex gap-4 rounded-xl border border-line bg-white p-3 md:p-4"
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
                <p className="line-clamp-2 text-sm font-semibold text-ink md:text-base">
                  {item.product.title}
                </p>
                <p className="mt-1 text-xs text-ink-soft md:text-sm">Sold by {item.seller.name}</p>
                <p className="mt-1 text-xs text-ink-soft md:text-sm">
                  Qty {item.quantity} x {formatMoney(item.unitPrice)}
                </p>
              </div>
              <p className="text-sm font-semibold text-ink md:text-base">
                {formatMoney(item.unitPrice * item.quantity)}
              </p>
            </article>
          ))}
        </div>
      </section>

      {transaction.shippingInstructions && (
        <section className="page-card mb-6 p-5 md:p-8">
          <div className="mb-4 flex items-center gap-2">
            <Package className="h-5 w-5 text-ink-soft" />
            <h2 className="text-xl font-black tracking-tight text-ink md:text-2xl">
              Shipping details
            </h2>
          </div>
          <div className="rounded-xl border border-line bg-paper/70 p-4">
            <p className="text-sm font-semibold text-ink">
              {transaction.shippingInstructions.recipientName}
            </p>
            <p className="mt-1 text-sm text-ink-soft">{transaction.shippingInstructions.phone}</p>
            <p className="mt-1 text-sm text-ink-soft">{transaction.shippingInstructions.address}</p>
            {transaction.shippingInstructions.notes && (
              <p className="mt-2 text-sm italic text-ink-soft">
                {transaction.shippingInstructions.notes}
              </p>
            )}
          </div>
        </section>
      )}

      {status === "pending" && (
        <div className="page-card mb-6 flex flex-wrap items-center justify-between gap-3 p-5 md:px-8">
          <p className="m-0 max-w-xl text-sm text-ink-soft">
            Still processing after a few minutes? It can take longer for some banks. Purchases
            always shows the latest status.
          </p>
          <Button
            className="h-10 rounded-xl"
            disabled={checking}
            onClick={() => void checkAgain()}
            variant="outline"
          >
            {checking ? "Checking…" : "Check again"}
          </Button>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        {canRetry && (
          <Button
            className="h-11 rounded-xl"
            onClick={() => router.push(`/dashboard/purchases/${transaction.id}`)}
          >
            Try payment again
          </Button>
        )}
        <Button
          className="h-11 rounded-xl border-line bg-white text-ink-soft hover:bg-accent"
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
