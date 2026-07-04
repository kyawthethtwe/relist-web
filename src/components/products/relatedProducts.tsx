"use client";

import { useGetRelatedProducts, useGetSingleProduct } from "@/services/queries/productQueries";
import ProductCard from "./product-card";

const RelatedProducts = ({ productId }: { productId: string }) => {
  // Shares the cache entry with ProductDetail, so this doesn't refetch
  const { data: product } = useGetSingleProduct(productId);
  const {
    data: relatedProducts,
    isLoading,
    error,
  } = useGetRelatedProducts(product?.categoryId, productId);

  if (isLoading) {
    return (
      <section className="page-card mt-10 p-6">
        <p className="text-sm text-slate-600">Loading related products...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="page-card mt-10 p-6">
        <p className="text-sm text-red-700">
          Error loading related products: {(error as Error).message}
        </p>
      </section>
    );
  }

  if (!relatedProducts?.length) return null;

  return (
    <section className="mt-10">
      <div className="mb-5 flex items-end justify-between">
        <div>
          <p className="page-kicker mb-1">Recommendations</p>
          <h2 className="text-2xl font-black tracking-tight text-slate-900 md:text-3xl">
            Related products
          </h2>
        </div>
      </div>
      <div className="grid w-full grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-4">
        {relatedProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
};

export default RelatedProducts;
