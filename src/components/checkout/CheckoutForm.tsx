"use client";

import { Button } from "@/components/ui/button";
import { useConfirmPayment } from "@/services/queries/paymentQueries";
import { PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { Loader2 } from "lucide-react";
import { useState } from "react";

interface CheckoutFormProps {
  transactionId: string;
  onSuccess: () => void;
  onError?: (error: string) => void;
}

export default function CheckoutForm({ transactionId, onSuccess, onError }: CheckoutFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  const confirmPaymentMutation = useConfirmPayment();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setProcessing(true);
    setError(null);

    try {
      // Confirm the payment with Stripe
      const { error: stripeError, paymentIntent } = await stripe.confirmPayment({
        elements,
        redirect: "if_required",
        confirmParams: {
          return_url: `${window.location.origin}/order-confirmation/${transactionId}`,
        },
      });

      if (stripeError) {
        const errorMessage = stripeError.message || "Payment failed";
        setError(errorMessage);
        onError?.(errorMessage);
        return;
      }

      if (paymentIntent?.status === "succeeded") {
        // Confirm payment with backend (webhook is primary, this is backup)
        try {
          await confirmPaymentMutation.mutateAsync({
            transactionId,
            paymentIntentId: paymentIntent.id,
          });
        } catch (backendError) {
          // Webhook will handle it, so we don't fail the UI
          console.warn("Backend confirmation failed, webhook will handle it:", backendError);
        }

        onSuccess();
      } else {
        setError("Payment was not successful. Please try again.");
        onError?.("Payment was not successful");
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Payment failed";
      setError(errorMessage);
      onError?.(errorMessage);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5 md:p-6">
        <h3 className="mb-4 text-lg font-bold text-slate-900">Payment details</h3>
        <PaymentElement />
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800">
          <p className="text-sm font-semibold">{error}</p>
        </div>
      )}

      <Button
        type="submit"
        disabled={!stripe || processing}
        className="h-11 w-full rounded-xl text-base"
        size="lg"
      >
        {processing ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Processing payment...
          </>
        ) : (
          "Pay now"
        )}
      </Button>

      <p className="text-center text-xs text-slate-500">
        Payment details are encrypted end-to-end. Charges may appear with your card provider after
        authorization.
      </p>
    </form>
  );
}
