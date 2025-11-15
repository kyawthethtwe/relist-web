import { getPurchases } from "../api/purchase";
import { useQuery } from "@tanstack/react-query";
import { TransactionQueryParams } from "../api/purchase";

export function useGetPurchases(params: TransactionQueryParams) {
    return useQuery({
        queryKey: ['purchases', params],
        queryFn: () => getPurchases(params)
    })
}

