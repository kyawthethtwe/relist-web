import {
  getPurchases,
  getMySales,
  getMySalesItems,
  getMyStats,
  getAllTransactions,
  getTransactionDetails,
  updateTransactionItem,
  cancelTransaction,
} from "../api/purchase";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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

export function useCancelTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ transactionId, reason }: { transactionId: string; reason: string }) =>
      cancelTransaction(transactionId, reason),

    onSuccess: () => {
      toast.success("Transaction cancelled successfully!");
      queryClient.invalidateQueries({ queryKey: ["purchases"] });
    },

    onError: (error) => {
      console.error("Error cancelling transaction:", error);
      toast.error("Failed to cancel transaction. Please try again.");
    },
  });
}
