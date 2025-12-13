"use client"

import { Button } from '@/components/ui/button';
import { useConfirmPayment } from '@/services/queries/paymentQueries';
import { PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';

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
        redirect: 'if_required',
        confirmParams: {
          return_url: `${window.location.origin}/order-confirmation/${transactionId}`,
        },
      });

      if (stripeError) {
        const errorMessage = stripeError.message || 'Payment failed';
        setError(errorMessage);
        onError?.(errorMessage);
        return;
      }

      if (paymentIntent?.status === 'succeeded') {
        // Confirm payment with backend (webhook is primary, this is backup)
        try {
          await confirmPaymentMutation.mutateAsync({
            transactionId,
            paymentIntentId: paymentIntent.id,
          });
        } catch (backendError) {
          // Webhook will handle it, so we don't fail the UI
          console.warn('Backend confirmation failed, webhook will handle it:', backendError);
        }
        
        onSuccess();
      } else {
        setError('Payment was not successful. Please try again.');
        onError?.('Payment was not successful');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Payment failed';
      setError(errorMessage);
      onError?.(errorMessage);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-white p-6 rounded-lg border">
        <h3 className="text-lg font-semibold mb-4">Payment Details</h3>
        <PaymentElement />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      <Button 
        type="submit" 
        disabled={!stripe || processing}
        className="w-full h-12 text-base"
        size="lg"
      >
        {processing ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Processing Payment...
          </>
        ) : (
          'Pay Now'
        )}
      </Button>

      <p className="text-xs text-center text-muted-foreground">
        Your payment information is secure and encrypted. This transaction will appear on your statement.
      </p>
    </form>
  );
}
