import {
  getPurchases,
  getMySales,
  getMySalesItems,
  getMyStats,
  getAllTransactions,
  getTransactionDetails,
  updateTransactionItem,
  cancelTransaction,
  cancelTransactionItem,
  refundTransaction,
  refundTransactionItem,
} from "../api/purchase";
import { getApiErrorMessage, isNoResponseError } from "@/lib/api-error";
import { type QueryClient, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { TransactionQueryParams, UpdateItemStatus } from "../api/purchase";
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

export function useUpdateTransactionItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId, data }: { itemId: string; data: UpdateItemStatus }) =>
      updateTransactionItem(itemId, data),

    onSuccess: () => {
      toast.success("Transaction item updated successfully!");
      queryClient.invalidateQueries({ queryKey: ["mySales"] });
      queryClient.invalidateQueries({ queryKey: ["mySalesItems"] });
      queryClient.invalidateQueries({ queryKey: ["transactionDetails"] });
    },

    onError: (error) => {
      console.error("Error updating transaction item:", error);
      toast.error("Failed to update transaction item. Please try again.");
    },
  });
}

/**
 * A cancel or refund changes the order and its items, every list and stat
 * that counts it (buyer, sellers, admin), and puts stock back on sale.
 */
function invalidateOrder(queryClient: QueryClient, transactionId: string) {
  queryClient.invalidateQueries({ queryKey: ["transactionDetails", transactionId] });
  queryClient.invalidateQueries({ queryKey: ["transaction", transactionId] });
  queryClient.invalidateQueries({ queryKey: ["purchases"] });
  queryClient.invalidateQueries({ queryKey: ["myTransactionStats"] });
  queryClient.invalidateQueries({ queryKey: ["mySales"] });
  queryClient.invalidateQueries({ queryKey: ["mySalesItems"] });
  queryClient.invalidateQueries({ queryKey: ["allTransactions"] });
  queryClient.invalidateQueries({ queryKey: ["products"] });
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
// nothing shipped is refunded in full.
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

    // On failure too: a 400 usually means the order moved on (an item
    // shipped, it expired), and the page should show that
    onSettled: (_data, _error, { transactionId }) => invalidateOrder(queryClient, transactionId),
  });
}

// Buyer: cancel one paid, unshipped item of a paid order (partial refund)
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
