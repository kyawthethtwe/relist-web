"use client";
import ProductCard from "@/components/products/product-card";
import { useGetProducts } from "@/services/queries/productQueries";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

const SkeletonCard = () => (
  <div className="flex h-full flex-col overflow-hidden rounded-[16px] border border-line bg-white">
    <div className="h-[226px] animate-pulse bg-mist" />
    <div className="flex flex-col gap-3 px-4 pb-3.5 pt-4">
      <div className="h-4 w-3/4 animate-pulse rounded bg-line" />
      <div className="h-6 w-1/3 animate-pulse rounded bg-line" />
      <div className="mt-2 h-8 animate-pulse rounded-full bg-line-soft" />
    </div>
  </div>
);

const FreshFinds = () => {
  const { data, isLoading, error } = useGetProducts();
  const recentProducts = data?.products?.slice(0, 4) ?? [];

  if (error || (!isLoading && recentProducts.length === 0)) return null;

  return (
    <section id="fresh-finds" className="shell pt-[76px]">
      <div className="flex flex-col gap-6 pb-[26px] sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <h2 className="text-4xl leading-[0.95] tracking-[-0.04em] lg:text-[44px]">
            Fresh finds near you
          </h2>
          <p className="text-base text-ink-muted">Just listed by sellers near you.</p>
        </div>
        <Link
          href="/products"
          className="flex h-[42px] flex-none items-center gap-[7px] self-start rounded-full border-[1.5px] border-ink px-5 text-[14.5px] font-bold text-ink transition-colors hover:bg-line-soft sm:self-auto"
        >
          View all
          <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2.4} />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {isLoading
          ? Array.from({ length: 4 }, (_, i) => <SkeletonCard key={i} />)
          : recentProducts.map((product) => <ProductCard key={product.id} product={product} />)}
      </div>
    </section>
  );
};

export default FreshFinds;
