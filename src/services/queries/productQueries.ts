import { getProducts, getRelatedProducts, getSingleProduct } from "@/services/api/product";
import { useQuery } from "@tanstack/react-query";

export const useGetProducts = () => {
  return useQuery({
    queryKey: ["products"],
    queryFn: getProducts,
  })
};

export const useSingleProduct = (id: string) => {
  return useQuery({
    queryKey: ["product", id],
    enabled: Boolean(id),
    queryFn: () => getSingleProduct(id),
  })
}

export const useGetRelaledProducts = () => {
  return useQuery({
    queryKey: ["relatedProducts"],
    queryFn: () => getRelatedProducts(),
  })
}