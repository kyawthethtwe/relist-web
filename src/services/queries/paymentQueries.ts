import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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

// Checkout's "Edit details": the order already holds the items, so it has to
// go before the buyer can place a new one. It is re-read first because DELETE
// also refunds a *paid* order, and a payment that settled since the page last
// looked must never be undone by editing an address. Resolves with the order
// as it now stands: cancelled, or paid if the payment beat the edit.
export function useDiscardPendingOrder() {
  return useMutation({
    mutationFn: async (transactionId: string) => {
      const current = await getTransaction(transactionId);
      if (current.paymentStatus !== "pending") return current;
      return cancelTransaction(transactionId, "Buyer changed checkout details");
    },
  });
}

// Confirm payment mutation
export function useConfirmPayment() {
  const queryClient = useQueryClient();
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
    onSettled: (_data, _error, { transactionId }) => {
      // Paid now, or about to be by the webhook: either way any cached copy
      // of this order (purchase detail, confirmation page) is out of date
      queryClient.invalidateQueries({ queryKey: ["transaction", transactionId] });
      queryClient.invalidateQueries({ queryKey: ["transactionDetails", transactionId] });
      queryClient.invalidateQueries({ queryKey: ["purchases"] });
      queryClient.invalidateQueries({ queryKey: ["myTransactionStats"] });
    },
  });
}

const PENDING_POLL_INTERVAL_MS = 5000;
// Two minutes of polling. A card payment settles in seconds; anything slower
// (a bank method still processing, a delayed webhook) is better checked from
// Purchases than by a tab that polls forever.
const MAX_PENDING_POLLS = 24;

// Get transaction query. `pollWhilePending` re-fetches every 5 s while the
// order is unpaid, stopping once it leaves pending or after MAX_PENDING_POLLS.
export function useGetTransaction(
  transactionId: string | null,
  options: { enabled?: boolean; pollWhilePending?: boolean } = {}
) {
  const { enabled = true, pollWhilePending = false } = options;
  return useQuery({
    queryKey: ["transaction", transactionId],
    queryFn: () => getTransaction(transactionId!),
    enabled: !!transactionId && enabled,
    // A settled order rarely changes; a pending one is about to
    staleTime: (query) => (query.state.data?.paymentStatus === "pending" ? 0 : 5 * 60 * 1000),
    refetchInterval: (query) =>
      pollWhilePending &&
      query.state.data?.paymentStatus === "pending" &&
      query.state.dataUpdateCount <= MAX_PENDING_POLLS
        ? PENDING_POLL_INTERVAL_MS
        : false,
    retry: 3,
  });
}
