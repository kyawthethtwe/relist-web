import { createProduct, CreateProductPayload, deleteProduct, getProducts, getRelatedProducts, getSingleProduct, getUserProducts } from "@/services/api/product";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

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

export const useCreateProduct = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ data, imageFiles }: { data: CreateProductPayload; imageFiles: File[] }) => 
      createProduct(data, imageFiles),
    onSuccess: () => {
      toast.success("Product created successfully!")
      queryClient.invalidateQueries({ queryKey: ["products"] })
    },
    onError: (error) => {
      console.error("Error creating product:", error)
      toast.error("Failed to create product. Please try again.")
    },
  })
}

export const useGetUserProducts = () => {
  return useQuery({
    queryKey: ["userProducts"],
    queryFn: getUserProducts,
  })
}

export const useDeleteProduct = () => {
  return useMutation({
    mutationFn: (id: string) => deleteProduct(id),
    onSuccess: () => {
      toast.success("Product deleted successfully!")
    },
    onError: (error) => {
      console.error("Error deleting product:", error)
      toast.error("Failed to delete product. Please try again.")
    },
  })
}