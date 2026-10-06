import { useMutation, useQuery } from "@tanstack/react-query";
import {
  createTransaction,
  createPaymentIntent,
  confirmPayment,
  getTransaction,
  CreateTransactionDto,
  CreatePaymentIntentDto,
} from "../api/payment";
import { cancelTransaction } from "../api/purchase";

// Create transaction mutation
export function useCreateTransaction() {
  return useMutation({
    mutationFn: (data: CreateTransactionDto) => createTransaction(data),
    onError: (error) => {
      console.error("Failed to create transaction:", error);
    },
  });
}

// Create payment intent mutation
export function useCreatePaymentIntent() {
  return useMutation({
    mutationFn: (data: CreatePaymentIntentDto) => createPaymentIntent(data),
    onError: (error) => {
      console.error("Failed to create payment intent:", error);
    },
  });
}

// Cancel an order whose payment could not be started, so the stock it reserved
// goes back on sale. Silent: the checkout page reports the payment error itself.
export function useReleaseTransaction() {
  return useMutation({
    mutationFn: (transactionId: string) =>
      cancelTransaction(transactionId, "Payment could not be started"),
  });
}

// Confirm payment mutation
export function useConfirmPayment() {
  return useMutation({
    mutationFn: ({
      transactionId,
      paymentIntentId,
    }: {
      transactionId: string;
      paymentIntentId: string;
    }) => confirmPayment(transactionId, paymentIntentId),
    onError: (error) => {
      console.error("Failed to confirm payment:", error);
    },
  });
}

// Get transaction query
export function useGetTransaction(transactionId: string | null, enabled = true) {
  return useQuery({
    queryKey: ["transaction", transactionId],
    queryFn: () => getTransaction(transactionId!),
    enabled: !!transactionId && enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 3,
  });
}
