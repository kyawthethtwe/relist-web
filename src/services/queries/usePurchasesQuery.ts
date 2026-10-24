import {
  getPurchases,
  getMySales,
  getMySalesItems,
  getMyStats,
  getAllTransactions,
  getTransactionDetails,
  cancelTransaction,
  cancelTransactionItem,
  refundTransaction,
  refundTransactionItem,
  requestItemReturn,
  runDelivery,
} from "../api/purchase";
import { getApiErrorMessage, getApiErrorStatus, isNoResponseError } from "@/lib/api-error";
import { DELIVERY_RUN_TIME } from "@/lib/order-status";
import { type QueryClient, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { TransactionQueryParams } from "../api/purchase";
import { toast } from "sonner";

export function useGetPurchases(params: TransactionQueryParams, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["purchases", params],
    enabled: options?.enabled ?? true,
    queryFn: () => getPurchases(params),
  });
}

export function useGetMySales(params?: TransactionQueryParams, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["mySales", params],
    enabled: options?.enabled ?? true,
    queryFn: () => getMySales(params),
  });
}

export function useGetMySalesItems(params?: TransactionQueryParams) {
  return useQuery({
    queryKey: ["mySalesItems", params],
    queryFn: () => getMySalesItems(params),
  });
}

export function useGetMyStats(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["myTransactionStats"],
    enabled: options?.enabled ?? true,
    queryFn: () => getMyStats(),
  });
}

export function useGetAllTransactions(params?: TransactionQueryParams) {
  return useQuery({
    queryKey: ["allTransactions", params],
    queryFn: () => getAllTransactions(params),
  });
}

export function useGetTransactionDetails(transactionId: string | null, enabled = true) {
  return useQuery({
    queryKey: ["transactionDetails", transactionId],
    queryFn: () => getTransactionDetails(transactionId!),
    enabled: !!transactionId && enabled,
  });
}

/**
 * Lists and stats that count orders (buyer, sellers, admin), and the listings
 * whose stock an order holds.
 */
function invalidateOrderLists(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: ["purchases"] });
  queryClient.invalidateQueries({ queryKey: ["myTransactionStats"] });
  queryClient.invalidateQueries({ queryKey: ["mySales"] });
  queryClient.invalidateQueries({ queryKey: ["mySalesItems"] });
  queryClient.invalidateQueries({ queryKey: ["allTransactions"] });
  queryClient.invalidateQueries({ queryKey: ["products"] });
}

/**
 * A cancel, refund or return changes the order and its items, every list and
 * stat that counts it, and can put stock back on sale.
 */
function invalidateOrder(queryClient: QueryClient, transactionId: string) {
  queryClient.invalidateQueries({ queryKey: ["transactionDetails", transactionId] });
  queryClient.invalidateQueries({ queryKey: ["transaction", transactionId] });
  invalidateOrderLists(queryClient);
}

/**
 * The toast for a failed cancel or refund. With no response the server may
 * have refunded anyway, so say so instead of inviting a second attempt.
 */
function refundErrorMessage(error: unknown, fallback: string) {
  return isNoResponseError(error)
    ? "This is taking longer than expected. Check the order again in a minute before retrying."
    : getApiErrorMessage(error, fallback);
}

// Buyer: cancel the whole order. A pending order is released; a paid one with
// nothing dispatched yet is refunded in full.
export function useCancelTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ transactionId, reason }: { transactionId: string; reason?: string }) =>
      cancelTransaction(transactionId, reason),

    onSuccess: (transaction) => {
      toast.success(
        transaction?.paymentStatus === "refunded"
          ? "Order cancelled. Your refund is on its way."
          : "Order cancelled."
      );
    },

    onError: (error) => {
      console.error("Error cancelling transaction:", error);
      toast.error(refundErrorMessage(error, "Couldn't cancel the order. Please try again."));
    },

    // On failure too: a 400 usually means the order moved on (the delivery
    // run dispatched an item, it expired), and the page should show that
    onSettled: (_data, _error, { transactionId }) => invalidateOrder(queryClient, transactionId),
  });
}

// Buyer: cancel one item of a paid order before it's dispatched (partial refund)
export function useCancelTransactionItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId, reason }: { itemId: string; transactionId: string; reason?: string }) =>
      cancelTransactionItem(itemId, reason),

    onSuccess: () => {
      toast.success("Item cancelled. Your refund is on its way.");
    },

    onError: (error) => {
      console.error("Error cancelling transaction item:", error);
      toast.error(refundErrorMessage(error, "Couldn't cancel the item. Please try again."));
    },

    onSettled: (_data, _error, { transactionId }) => invalidateOrder(queryClient, transactionId),
  });
}

// Admin: refund whatever is left of a paid order
export function useRefundTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ transactionId, reason }: { transactionId: string; reason?: string }) =>
      refundTransaction(transactionId, reason),

    onSuccess: () => {
      toast.success("Order refunded.");
    },

    onError: (error) => {
      console.error("Error refunding transaction:", error);
      toast.error(refundErrorMessage(error, "Couldn't refund the order. Please try again."));
    },

    onSettled: (_data, _error, { transactionId }) => invalidateOrder(queryClient, transactionId),
  });
}

// Admin: refund one item, at any stage
export function useRefundTransactionItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId, reason }: { itemId: string; transactionId: string; reason?: string }) =>
      refundTransactionItem(itemId, reason),

    onSuccess: () => {
      toast.success("Item refunded.");
    },

    onError: (error) => {
      console.error("Error refunding transaction item:", error);
      toast.error(refundErrorMessage(error, "Couldn't refund the item. Please try again."));
    },

    onSettled: (_data, _error, { transactionId }) => invalidateOrder(queryClient, transactionId),
  });
}

// Buyer: ask to return a delivered item. The refund happens at the next
// delivery run, not now, so the toast says when.
export function useRequestItemReturn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId, reason }: { itemId: string; transactionId: string; reason: string }) =>
      requestItemReturn(itemId, reason),

    onSuccess: () => {
      toast.success(
        `Return requested. You'll be refunded at the next ${DELIVERY_RUN_TIME} delivery run.`
      );
    },

    onError: (error) => {
      console.error("Error requesting item return:", error);
      // The 400s say why (outside the window, already refunded, …)
      toast.error(getApiErrorMessage(error, "Couldn't request the return. Please try again."));
    },

    // On failure too: a 400 usually means the item moved on, e.g. the window
    // closed or it was refunded meanwhile
    onSettled: (_data, _error, { transactionId }) => invalidateOrder(queryClient, transactionId),
  });
}

// Admin: run the daily delivery job now (ships, delivers, completes returns)
export function useRunDelivery() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: runDelivery,

    onSuccess: ({ delivered, shipped, returned, paidOut, skipped }) => {
      toast.success("Delivery run complete", {
        description: `${shipped} shipped · ${delivered} delivered · ${returned} returned · ${paidOut} paid out · ${skipped} skipped`,
      });
    },

    onError: (error) => {
      console.error("Error running delivery:", error);
      // A run that timed out may still finish (it refunds returns through
      // Stripe), so don't invite a second run straight away
      toast.error(
        isNoResponseError(error)
          ? "The run is taking longer than expected. Refresh in a minute before running it again."
          : getApiErrorStatus(error) === 409
            ? "A delivery run is already in progress. Refresh in a minute to see its results."
            : getApiErrorMessage(error, "Couldn't run delivery. Please try again.")
      );
    },

    // Any order may have moved, so every order view is stale, not just one.
    // On failure too: a run that timed out may still have finished.
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["transactionDetails"] });
      queryClient.invalidateQueries({ queryKey: ["transaction"] });
      invalidateOrderLists(queryClient);
    },
  });
}
