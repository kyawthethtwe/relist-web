import { useMutation, useQuery } from "@tanstack/react-query";
import {
  createTransaction,
  createPaymentIntent,
  confirmPayment,
  getTransaction,
  CreateTransactionDto,
  CreatePaymentIntentDto,
} from "../api/payment";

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
