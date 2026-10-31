import { getApiErrorMessage } from "@/lib/api-error";
import {
  addFavorite,
  createProduct,
  CreateProductPayload,
  deleteProduct,
  type FavoriteResponse,
  getProductFacets,
  getProducts,
  getRelatedProducts,
  getMyProduct,
  getSingleProduct,
  getUserFavorites,
  getUserProducts,
  ProductFacetsQuery,
  ProductQuery,
  removeFavorite,
  updateProduct,
  type UpdateProductPayload,
} from "@/services/api/product";
// import { useUserStore } from "@/services/stores/user";
import type { Product, ProductListResponse, ProductWithImages } from "@/types/IProduct";
import {
  type InfiniteData,
  keepPreviousData,
  type QueryClient,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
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

export const useGetProductFacets = (params: ProductFacetsQuery) => {
  return useQuery({
    queryKey: ["products", "facets", params],
    queryFn: () => getProductFacets(params),
    // The old counts stay up while the next ones load, so the panel doesn't blink
    placeholderData: keepPreviousData,
  });
};

export const useGetSingleProduct = (id?: string, options?: { enabled?: boolean }) => {
  return useQuery({
    queryKey: ["product", id],
    enabled: options?.enabled ?? !!id,
    queryFn: () => getSingleProduct(id!),
  });
};

// The seller's own listing for the edit form (any status)
export const useGetMyProduct = (id?: string, options?: { enabled?: boolean }) => {
  return useQuery({
    queryKey: ["myProduct", id],
    enabled: options?.enabled ?? !!id,
    queryFn: () => getMyProduct(id!),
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
      data: UpdateProductPayload;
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
      queryClient.invalidateQueries({ queryKey: ["myProduct", id] });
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

/**
 * Writes the server's answer into every cached copy of the product instead of
 * refetching it. GET /products/:id counts a view, so refetching the product
 * page after each heart click inflated the listing's view count.
 */
function applyFavorite(
  queryClient: QueryClient,
  productId: string,
  { isFavorited, favoriteCount }: FavoriteResponse
) {
  const patch = <T extends Product>(product: T): T =>
    product.id === productId ? { ...product, isFavorited, favoriteCount } : product;
  const patchPage = (page: ProductListResponse): ProductListResponse => ({
    ...page,
    products: page.products.map(patch),
  });

  queryClient.setQueryData<ProductWithImages>(["product", productId], (old) =>
    old ? patch(old) : old
  );
  // ["products", params] holds one page; ["products", "infinite", params] holds
  // many. ["products", "facets", params] holds no products, only the prefix that
  // lets it refresh with the lists.
  queryClient.setQueriesData<ProductListResponse | InfiniteData<ProductListResponse>>(
    { queryKey: ["products"], predicate: ({ queryKey }) => queryKey[1] !== "facets" },
    (old) => {
      if (!old) return old;
      return "pages" in old ? { ...old, pages: old.pages.map(patchPage) } : patchPage(old);
    }
  );
  queryClient.setQueriesData<ProductWithImages[]>({ queryKey: ["relatedProducts"] }, (old) =>
    old?.map(patch)
  );
}

/**
 * Saves (`favorite: true`) or unsaves a product. Callers pass the state they
 * want, from the product's current `isFavorited`, rather than toggling.
 * `silent` skips the success toast for callers that say something themselves.
 */
export const useSetFavorite = ({ silent = false }: { silent?: boolean } = {}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId, favorite }: { productId: string; favorite: boolean }) =>
      favorite ? addFavorite(productId) : removeFavorite(productId),

    onSuccess: (result, { productId }) => {
      applyFavorite(queryClient, productId, result);
      // The wishlist can't be patched in place (a newly saved product isn't in
      // it yet), and the list endpoint counts no views, so refetch it
      queryClient.invalidateQueries({ queryKey: ["userFavorites"] });
      if (!silent) {
        toast.success(result.isFavorited ? "Saved to your wishlist" : "Removed from your wishlist");
      }
    },
    onError: (error) => {
      console.error("Error updating favorite:", error);
      toast.error(getApiErrorMessage(error, "Couldn't update your wishlist. Please try again."));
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
