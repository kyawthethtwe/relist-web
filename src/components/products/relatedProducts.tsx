"use client";

import { useGetRelatedProducts, useGetSingleProduct } from "@/services/queries/productQueries";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import ProductCard from "./product-card";

const toSlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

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
      <section className="pt-[76px]">
        <p className="text-sm text-ink-muted">Loading related listings…</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="pt-[76px]">
        <p className="text-sm text-destructive">
          Could not load related listings: {(error as Error).message}
        </p>
      </section>
    );
  }

  if (!relatedProducts?.length) return null;

  const category = product?.category;
  const categorySlug = category ? (category.slug ?? toSlug(category.name)) : undefined;

  return (
    <section className="pt-[76px]">
      <div className="flex flex-wrap items-end justify-between gap-6 pb-[26px]">
        <div className="flex flex-col gap-2.5">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink-faint">
            More like this
          </p>
          <h2 className="m-0 text-[30px] font-black leading-[0.98] tracking-[-0.04em] md:text-[38px]">
            {category?.name ? `Other ${category.name.toLowerCase()} listings` : "Other listings"}
          </h2>
        </div>
        <Link
          className="flex h-[42px] flex-none items-center gap-1.5 rounded-full border-[1.5px] border-ink px-5 text-[14.5px] font-bold transition-colors hover:bg-line-soft"
          href={categorySlug ? `/products?category=${categorySlug}` : "/products"}
        >
          See all
          <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2.4} />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-4 xl:gap-[18px]">
        {relatedProducts.map((related) => (
          <ProductCard key={related.id} product={related} variant="listing" />
        ))}
      </div>
    </section>
  );
};

export default RelatedProducts;
