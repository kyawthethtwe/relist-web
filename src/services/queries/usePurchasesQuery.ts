import {
  getPurchases,
  getMySales,
  getMySalesItems,
  getMyStats,
  getAllTransactions,
  getTransactionDetails,
  updateTransactionDetails,
  cancelTransaction
} from "../api/purchase";
import { useQuery } from "@tanstack/react-query";
import { TransactionQueryParams } from "../api/purchase";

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

export function useGetTransactionDetails(
  transactionId: string | null,
  enabled = true
) {
  return useQuery({
    queryKey: ["transactionDetails", transactionId],
    queryFn: () => getTransactionDetails(transactionId!),
    enabled: !!transactionId && enabled,
  });
}

export function useUpdateTransactionDetails(transactionId: string) {
  return useQuery({
    queryKey: ["updateTransaction", transactionId],
    queryFn: () => updateTransactionDetails(transactionId, {}),
    enabled: !!transactionId,
  });
}

export function useCancelTransaction(transactionId: string, reason: string) {
  return useQuery({
    queryKey: ["cancelTransaction", transactionId],
    queryFn: () => cancelTransaction(transactionId, reason),
    enabled: !!transactionId,
  });
}
