import {
  createProduct,
  CreateProductPayload,
  deleteProduct,
  getProducts,
  getRelatedProducts,
  getSingleProduct,
  getUserFavorites,
  getUserProducts,
  ProductQuery,
  toggleFavorite,
  updateProduct
} from "@/services/api/product";
import { useUserStore } from "@/services/stores/user";
import type { ProductListResponse, ProductWithImages } from "@/types/IProduct";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const useGetProducts = (params: ProductQuery = {}) => {
  const { user } = useUserStore();
  const userId = user?.id;

  
  return useQuery({
    queryKey: ["products", params, userId],
    queryFn: () => getProducts({ ...params, userId }),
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

export const useToggleFavorite = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (productId: string) => toggleFavorite(productId),
    // Optimistic update
    onMutate: async (productId: string) => {
      // Cancel outgoing queries to prevent overwriting optimistic updates
      await queryClient.cancelQueries({ queryKey: ["products"] });
      await queryClient.cancelQueries({ queryKey: ["userFavorites"] });

      // Snapshot previous values
      const previousProducts = queryClient.getQueryData(["products"]);
      const previousFavorites = queryClient.getQueryData(["userFavorites"]);

      // Optimistically update products list
      queryClient.setQueriesData(
        { queryKey: ["products"] },
        (old: ProductListResponse | undefined) => {
          if (!old?.products) return old;
          return {
            ...old,
            products: old.products.map((p: ProductWithImages) =>
              p.id === productId ? { ...p, isFavorited: !p.isFavorited } : p
            ),
          };
        }
      );

      // Optimistically update favorites list
      queryClient.setQueryData(["userFavorites"], (old: ProductListResponse | undefined) => {
        if (!old?.products) return old;
        const isFavorited = old.products.some((p: ProductWithImages) => p.id === productId);
        
        if (isFavorited) {
          // Remove from favorites
          return {
            ...old,
            products: old.products.filter((p: ProductWithImages) => p.id !== productId),
          };
        } else {
          // This shouldn't happen in favorites list, but just in case
          return old;
        }
      });

      // Return context with snapshot values for rollback
      return { previousProducts, previousFavorites };
    },
    onError: (error, productId, context) => {
      // Rollback on error
      if (context?.previousProducts) {
        queryClient.setQueryData(["products"], context.previousProducts);
      }
      if (context?.previousFavorites) {
        queryClient.setQueryData(["userFavorites"], context.previousFavorites);
      }
      console.error("Error toggling favorite:", error);
      toast.error("Failed to update favorite status. Please try again.");
    },
    onSettled: (_, __, productId) => {
      // Refetch to ensure data consistency
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["userProducts"] });
      queryClient.invalidateQueries({ queryKey: ["product", productId] });
      queryClient.invalidateQueries({ queryKey: ["userFavorites"] });
    },
  });
};

export const useGetUserFavorites = (params?: ProductQuery) => {
  return useQuery({
    queryKey: ["userFavorites", params],
    queryFn: () => getUserFavorites(params),
  });
};
