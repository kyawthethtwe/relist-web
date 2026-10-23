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
  updateProduct,
} from "@/services/api/product";
// import { useUserStore } from "@/services/stores/user";
// import type { ProductListResponse, ProductWithImages } from "@/types/IProduct";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const useGetProducts = (params: ProductQuery = {}) => {
  // const { user } = useUserStore();
  // const userId = user?.id;

  return useQuery({
    queryKey: ["products", params],
    queryFn: () => getProducts(params),
  });
};

// The listings page appends pages rather than replacing them ("Load more"),
// so it needs the infinite variant of the same endpoint.
export const useGetProductsInfinite = (params: ProductQuery = {}) => {
  return useInfiniteQuery({
    queryKey: ["products", "infinite", params],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => getProducts({ ...params, page: pageParam as number }),
    getNextPageParam: (lastPage) =>
      lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
  });
};

export const useGetSingleProduct = (id?: string, options?: { enabled?: boolean }) => {
  return useQuery({
    queryKey: ["product", id],
    enabled: options?.enabled ?? !!id,
    queryFn: () => getSingleProduct(id!),
  });
};

export const useGetRelatedProducts = (categoryId?: string, excludeProductId?: string) => {
  return useQuery({
    queryKey: ["relatedProducts", categoryId, excludeProductId],
    enabled: !!categoryId && !!excludeProductId,
    queryFn: () => getRelatedProducts(categoryId!, excludeProductId!),
  });
};

export const useCreateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ data, imageFiles }: { data: CreateProductPayload; imageFiles: File[] }) =>
      createProduct(data, imageFiles),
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
      removeImageIds,
    }: {
      id: string;
      data: Partial<CreateProductPayload>;
      imageFiles: File[];
      removeImageIds?: string[];
    }) => updateProduct(id, data, imageFiles, removeImageIds),
    onSuccess: (_product, { id }) => {
      toast.success("Product updated successfully!");
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["userProducts"] });
      // The edit form and product page read this; without it they keep
      // showing photos that were just removed
      queryClient.invalidateQueries({ queryKey: ["product", id] });
    },
    onError: (error) => {
      console.error("Error updating product:", error);
      toast.error("Failed to update product. Please try again.");
    },
  });
};

export const useGetUserProducts = (options?: { enabled?: boolean }) => {
  return useQuery({
    queryKey: ["userProducts"],
    enabled: options?.enabled ?? true,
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

    onSuccess: () => {
      toast.success("Favorite status updated!");
    },
    onError: (error) => {
      console.error("Error toggling favorite:", error);
      toast.error("Failed to update favorite status. Please try again.");
    },
    onSettled: (data, error, productId) => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["userFavorites"] });
      queryClient.invalidateQueries({ queryKey: ["product", productId] });
    },
  });
};

export const useGetUserFavorites = (params?: ProductQuery, options?: { enabled?: boolean }) => {
  return useQuery({
    queryKey: ["userFavorites", params],
    enabled: options?.enabled ?? true,
    queryFn: () => getUserFavorites(params),
  });
};
