"use client";

import { useConfirmPayment } from "@/services/queries/paymentQueries";
import { PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { AlertCircle, CreditCard } from "lucide-react";
import { useState } from "react";

// Only a test key can take Stripe's test cards; a live key would decline them
const STRIPE_TEST_MODE =
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.startsWith("pk_test_") ?? false;

interface CheckoutFormProps {
  transactionId: string;
  /**
   * The submit button lives in the sticky summary rail, outside this subtree,
   * and reaches this form through the HTML `form=` attribute — so this
   * component renders the fields only, never its own button. Never render it
   * inside another <form>: browsers stop a nested form's submit event at the
   * outer form, so `handleSubmit` would never run.
   */
  formId: string;
  /**
   * Stripe accepted the payment. "processing" means it is accepted but not
   * settled yet (some bank methods); the order stays pending until the webhook
   * marks it paid, which the confirmation page waits for.
   */
  onSuccess: (status: "succeeded" | "processing") => void;
  onError?: (error: string) => void;
  onPendingChange?: (pending: boolean) => void;
}

export default function CheckoutForm({
  transactionId,
  formId,
  onSuccess,
  onError,
  onPendingChange,
}: CheckoutFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState<string | null>(null);

  const confirmPaymentMutation = useConfirmPayment();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) return;

    onPendingChange?.(true);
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

      // Only a method that needs no redirect resolves here; the rest return
      // through return_url, where the confirmation page reads redirect_status.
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

        onSuccess("succeeded");
      } else if (paymentIntent?.status === "processing") {
        // Not a failure: the money is on its way. The backend would reject a
        // confirm for an unsettled intent, so leave the order to the webhook.
        onSuccess("processing");
      } else {
        setError("Payment was not completed. Please try again.");
        onError?.("Payment was not completed. Please try again.");
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Payment failed";
      setError(errorMessage);
      onError?.(errorMessage);
    } finally {
      onPendingChange?.(false);
    }
  };

  return (
    <form className="flex flex-col gap-4" id={formId} onSubmit={handleSubmit}>
      {/* Stripe renders the real method tabs (card, wallets, local methods) —
          the design's hand-drawn Card / PromptPay / Apple Pay row would be a
          lie, and hand-built card inputs would take this app out of PCI scope. */}
      <PaymentElement options={{ layout: "tabs" }} />

      {STRIPE_TEST_MODE && (
        <div className="flex items-center gap-2.5 rounded-[10px] bg-paper px-3.5 py-[11px]">
          <CreditCard className="h-[15px] w-[15px] flex-none text-lime-dark" strokeWidth={2.1} />
          <span className="text-[13px] text-ink-soft">
            Test mode: use card 4242 4242 4242 4242, any future expiry date and any CVC.
          </span>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-[11px] border border-danger-line bg-white px-4 py-3">
          <AlertCircle className="mt-0.5 h-4 w-4 flex-none text-danger" strokeWidth={2.1} />
          <p className="m-0 text-[13.5px] font-semibold text-danger">{error}</p>
        </div>
      )}

      <p className="m-0 text-[12.5px] leading-[1.45] text-ink-meta">
        Card details go straight to Stripe — they never touch Relist&rsquo;s servers.
      </p>
    </form>
  );
}
