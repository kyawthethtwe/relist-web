import {
  getPurchases,
  getMySales,
  getMySalesItems,
  getMyStats,
  getAllTransactions,
  getTransactionDetails,
  updateTransactionDetails,
  updateTransactionItem,
  cancelTransaction,
} from "../api/purchase";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { TransactionQueryParams, UpdateItemStatus } from "../api/purchase";
import { toast } from "sonner";

export function useGetPurchases(params: TransactionQueryParams) {
  return useQuery({
    queryKey: ["purchases", params],
    queryFn: () => getPurchases(params),
  });
}

export function useGetMySales(params?: TransactionQueryParams) {
  return useQuery({
    queryKey: ["mySales", params],
    queryFn: () => getMySales(params),
  });
}

export function useGetMySalesItems(params?: TransactionQueryParams) {
  return useQuery({
    queryKey: ["mySalesItems", params],
    queryFn: () => getMySalesItems(params),
  });
}

export function useGetMyStats() {
  return useQuery({
    queryKey: ["myTransactionStats"],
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

export function useUpdateTransactionDetails(transactionId: string) {
  return useMutation({
    mutationFn: () => updateTransactionDetails(transactionId, {}),

    onSuccess: () => {
      toast.success("Transaction updated successfully!");
    },
    onError: (error) => {
      console.error("Error updating transaction:", error);
      toast.error("Failed to update transaction. Please try again.");
    },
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
