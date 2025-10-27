import {
  createProduct,
  CreateProductPayload,
  deleteProduct,
  getProducts,
  getRelatedProducts,
  getSingleProduct,
  getUserProducts,
  updateProduct,
} from "@/services/api/product";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const useGetProducts = () => {
  return useQuery({
    queryKey: ["products"],
    queryFn: getProducts,
  });
};

export const useGetSingleProduct = (id?: string, options?: { enabled?: boolean }) => {
  return useQuery({
    queryKey: ["product", id],
    enabled: options?.enabled ?? !!id,
    queryFn: () => getSingleProduct(id!),
  });
};

export const useGetRelatedProducts = () => {
  return useQuery({
    queryKey: ["relatedProducts"],
    queryFn: () => getRelatedProducts(),
  });
};

export const useCreateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      data,
      imageFiles,
    }: {
      data: CreateProductPayload;
      imageFiles: File[];
    }) => createProduct(data, imageFiles),
    onSuccess: () => {
      toast.success("Product created successfully!");
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
    onError: (error) => {
      console.error("Error creating product:", error);
      toast.error("Failed to create product. Please try again.");
    },
  });
};

export const useUpdateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
      imageFiles,
    }: {
      id: string;
      data: Partial<CreateProductPayload>;
      imageFiles: File[];
    }) => updateProduct(id, data, imageFiles),
    onSuccess: () => {
      toast.success("Product updated successfully!");
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["userProducts"] });
    },
    onError: (error) => {
      console.error("Error updating product:", error);
      toast.error("Failed to update product. Please try again.");
    },
  });
};

export const useGetUserProducts = () => {
  return useQuery({
    queryKey: ["userProducts"],
    queryFn: getUserProducts,
  });
};

export const useDeleteProduct = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => deleteProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["userProducts"] });
      toast.success("Product deleted successfully!");
    },
    onError: (error) => {
      console.error("Error deleting product:", error);
      toast.error("Failed to delete product. Please try again.");
    },
  });
};
