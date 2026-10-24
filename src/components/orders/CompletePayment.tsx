"use client";

import CheckoutForm from "@/components/checkout/CheckoutForm";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatMoney } from "@/lib/money";
import { stripePromise } from "@/lib/stripe";
import type { Transaction } from "@/services/api/purchase";
import { useCreatePaymentIntent } from "@/services/queries/paymentQueries";
import { useCartStore } from "@/services/stores/cart";
import { Elements } from "@stripe/react-stripe-js";
import { AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

const PAY_FORM = "purchase-payment";

/**
 * "Complete payment" for an order left pending — the buyer closed checkout,
 * or a redirect payment failed. The payment-intent endpoint hands back the
 * order's still-usable intent rather than a new one, and refuses an order past
 * its expiresAt, so this is safe to open more than once. Payment then runs
 * through the same CheckoutForm and confirmation flow as checkout.
 */
export default function CompletePayment({ transaction }: { transaction: Transaction }) {
  const router = useRouter();
  const clearPurchased = useCartStore((state) => state.clearPurchased);
  const createIntent = useCreatePaymentIntent();
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);

  const start = async () => {
    setError(null);
    try {
      const { clientSecret: secret } = await createIntent.mutateAsync({
        transactionId: transaction.id,
      });
      if (!secret) throw new Error("Payment could not be started");
      setClientSecret(secret);
    } catch (err) {
      setError(getApiErrorMessage(err, "Payment couldn't be started. Please try again."));
    }
  };

  const handleAccepted = () => {
    // Whatever of this order is still in the cart has now been bought
    clearPurchased(transaction.items.map((item) => item.productId));
    router.push(`/order-confirmation/${transaction.id}`);
  };

  if (!clientSecret) {
    return (
      <div className="flex flex-col gap-2">
        <Button
          className="self-start"
          disabled={createIntent.isPending}
          onClick={() => void start()}
          size="sm"
          type="button"
        >
          {createIntent.isPending ? "Opening payment…" : "Complete payment"}
        </Button>
        {error && (
          <p className="m-0 flex items-start gap-1.5 text-[13px] font-semibold text-danger">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 flex-none" strokeWidth={2.2} />
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 rounded-[14px] border border-line bg-white p-4 md:p-5">
      <Elements options={{ clientSecret }} stripe={stripePromise}>
        {/* Renders no button of its own; the Pay button below reaches it
            through form=. Keep both outside any other <form>. */}
        <CheckoutForm
          formId={PAY_FORM}
          onPendingChange={setPaying}
          onSuccess={handleAccepted}
          transactionId={transaction.id}
        />
      </Elements>
      <div className="flex flex-wrap items-center gap-2">
        <Button disabled={paying} form={PAY_FORM} type="submit">
          {paying ? "Working…" : `Pay ${formatMoney(transaction.totalAmount)}`}
        </Button>
        <Button
          disabled={paying}
          onClick={() => setClientSecret(null)}
          type="button"
          variant="ghost"
        >
          Not now
        </Button>
      </div>
    </div>
  );
}
