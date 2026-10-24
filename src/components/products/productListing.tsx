"use client";

import { formatPrice } from "@/lib/money";
import {
  ProductSearchState,
  conditionDotClass,
  conditionLabel,
  toProductsApiQuery,
} from "@/lib/product-search-state";
import { cn, initialsOf, timeAgo } from "@/lib/utils";
import { useGetProductsInfinite } from "@/services/queries/productQueries";
import type { ProductWithImages } from "@/types/IProduct";
import { useCartStore } from "@/services/stores/cart";
import { useSetFavorite } from "@/services/queries/productQueries";
import { toast } from "sonner";
import { Compass, Heart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import ProductCard from "./product-card";
import type { ListingView } from "./listingToolbar";

const PAGE_SIZE = 12;

interface ProductListingsProps {
  state: ProductSearchState;
  view: ListingView;
  onTotalChange?: (total: number) => void;
}

const SkeletonCard = () => (
  <div className="flex flex-col overflow-hidden rounded-[14px] border border-line bg-white">
    <div className="aspect-square animate-pulse bg-mist" />
    <div className="flex flex-col gap-2.5 p-3.5">
      <div className="h-3.5 w-4/5 animate-pulse rounded bg-line" />
      <div className="h-5 w-1/3 animate-pulse rounded bg-line" />
      <div className="h-7 animate-pulse rounded-full bg-line-soft" />
    </div>
  </div>
);

const ListRow = ({ product }: { product: ProductWithImages }) => {
  const addToCart = useCartStore((state) => state.addItem);
  const { mutate: setFavorite, isPending } = useSetFavorite();

  const imageUrl = product.images?.[0]?.url ?? "/retro.jpg";
  const originalPrice =
    product.originalPrice && product.originalPrice > product.price ? product.originalPrice : null;
  const discount = originalPrice
    ? Math.round(((originalPrice - product.price) / originalPrice) * 100)
    : null;
  const condition = conditionLabel(product.condition);
  const listedAt = timeAgo(product.createdAt);
  const seller = product.seller;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      id: product.id,
      title: product.title,
      price: product.price,
      image: imageUrl,
      quantity: 1,
      stock: product.quantity,
      sellerId: product.seller?.id,
      sellerName: product.seller?.name ?? undefined,
      condition: product.condition,
      originalPrice: product.originalPrice ?? undefined,
    });
    toast.success("Added to cart");
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setFavorite({ productId: product.id, favorite: !product.isFavorited });
  };

  return (
    <Link
      href={`/products/${product.id}`}
      className="flex items-stretch gap-[18px] rounded-[14px] border border-line bg-white p-3.5 transition-all hover:border-line-hover hover:shadow-[0_6px_18px_rgba(27,28,33,0.07)]"
    >
      <div className="relative h-[118px] w-[118px] flex-none overflow-hidden rounded-[10px] bg-mist">
        <Image src={imageUrl} alt={product.title} fill sizes="118px" className="object-cover" />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-[9px] py-0.5">
        <div className="flex items-center gap-[9px]">
          <span className="rounded-full bg-wash px-[9px] py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-ink-muted">
            {product.category?.name ?? "Uncategorized"}
          </span>
          {condition && (
            <span className="flex items-center gap-[5px]">
              <span
                className={cn("h-1.5 w-1.5 rounded-full", conditionDotClass(product.condition))}
              />
              <span className="text-[12px] font-bold">{condition}</span>
            </span>
          )}
        </div>

        <div className="truncate text-lg font-bold leading-[1.25] tracking-[-0.022em]">
          {product.title}
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
          {seller && (
            <span className="flex items-center gap-[7px]">
              <span className="flex h-[22px] w-[22px] flex-none items-center justify-center overflow-hidden rounded-full bg-ink text-[9.5px] font-extrabold text-lime">
                {seller.avatarUrl ? (
                  <Image
                    src={seller.avatarUrl}
                    alt={seller.name ?? "Seller"}
                    width={22}
                    height={22}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initialsOf(seller.name)
                )}
              </span>
              <span className="text-[12.5px] font-semibold text-ink-soft">
                {seller.name ?? "Seller"}
              </span>
              {typeof seller.rating === "number" && (
                <span className="font-mono text-[11px] text-ink-meta">
                  {seller.rating.toFixed(1)}★
                </span>
              )}
            </span>
          )}
          <span className="h-3.5 w-px bg-line" />
          <span className="text-[12.5px] text-ink-muted">{product.location || "Nearby"}</span>
          {listedAt && (
            <>
              <span className="h-3.5 w-px bg-line" />
              <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-paper-faint">
                {listedAt}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="hidden min-w-[186px] flex-none flex-col items-end justify-between gap-3 border-l border-line-soft py-0.5 pl-5 pr-1 sm:flex">
        <div className="flex flex-col items-end gap-0.5">
          <span className="text-[26px] font-extrabold leading-none tracking-[-0.035em]">
            {formatPrice(product.price)}
          </span>
          {originalPrice && (
            <div className="flex items-baseline gap-[7px]">
              <span className="text-[12.5px] text-ink-faint line-through">
                {formatPrice(originalPrice)}
              </span>
              {discount ? (
                <span className="font-mono text-[10.5px] text-lime-dark">&minus;{discount}%</span>
              ) : null}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleToggleFavorite}
            disabled={isPending}
            aria-label={product.isFavorited ? "Remove from wishlist" : "Add to wishlist"}
            className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-line transition-colors hover:border-ink"
          >
            <Heart
              className={cn("h-[15px] w-[15px] text-ink", product.isFavorited && "fill-lime")}
              strokeWidth={1.9}
            />
          </button>
          {/* Only offered when the seller marked the listing negotiable. */}
          {product.isNegotiable && (
            <span className="flex h-[34px] flex-none items-center whitespace-nowrap rounded-full border-[1.5px] border-ink px-[15px] text-[13px] font-bold text-ink transition-colors hover:bg-line-soft">
              Make offer
            </span>
          )}
          <button
            onClick={handleAddToCart}
            className="h-[34px] flex-none whitespace-nowrap rounded-full bg-lime px-4 text-[13px] font-bold text-ink transition-colors hover:bg-lime-hover"
          >
            Add
          </button>
        </div>
      </div>
    </Link>
  );
};

const ProductListings: React.FC<ProductListingsProps> = ({ state, view, onTotalChange }) => {
  const params = toProductsApiQuery(state, PAGE_SIZE);
  const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useGetProductsInfinite(params);

  const products = (data?.pages.flatMap((p) => p.products) ?? []) as ProductWithImages[];
  const total = data?.pages[0]?.total ?? 0;

  React.useEffect(() => {
    onTotalChange?.(total);
  }, [total, onTotalChange]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center rounded-[14px] border border-line bg-white py-16">
        <h3 className="text-xl font-bold text-ink">Something went wrong</h3>
        <p className="mt-2 text-ink-muted">Please try again in a moment.</p>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-[14px] border border-line bg-white py-16">
        <div className="mb-3 rounded-full bg-lime p-3 text-ink">
          <Compass size={20} />
        </div>
        <h3 className="mb-2 text-xl font-bold text-ink">No listings match those filters</h3>
        <p className="text-ink-muted">Try widening the price range or clearing a filter.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-7">
      <div
        className={cn(
          view === "grid"
            ? "grid grid-cols-1 gap-[18px] sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            : "flex flex-col gap-2.5"
        )}
      >
        {products.map((product) =>
          view === "grid" ? (
            <ProductCard key={product.id} product={product} variant="listing" />
          ) : (
            <ListRow key={product.id} product={product} />
          )
        )}
      </div>

      <div className="flex flex-col items-center gap-3.5 pt-1.5">
        <div className="h-1 w-[220px] overflow-hidden rounded-full bg-line">
          <div
            className="h-full bg-lime transition-[width] duration-300"
            style={{ width: `${total ? Math.min((products.length / total) * 100, 100) : 100}%` }}
          />
        </div>
        <div className="font-mono text-[11.5px] uppercase tracking-[0.1em] text-ink-faint">
          {products.length.toLocaleString()} of {total.toLocaleString()} shown
        </div>
        {hasNextPage && (
          <button
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="h-[46px] rounded-full border-[1.5px] border-ink px-[30px] text-[15.5px] font-bold text-ink transition-colors hover:bg-ink hover:text-paper disabled:opacity-60"
          >
            {isFetchingNextPage ? "Loading…" : `Load ${PAGE_SIZE} more`}
          </button>
        )}
      </div>
    </div>
  );
};

export default ProductListings;
