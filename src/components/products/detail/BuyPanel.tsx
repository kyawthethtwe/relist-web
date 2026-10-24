"use client";

import { formatPrice } from "@/lib/money";
import { cn, initialsOf } from "@/lib/utils";
import type { ProductWithImages } from "@/types/IProduct";
import { Clock, Heart, Minus, Plus, ShieldCheck, ShoppingCart, TrendingUp } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const chip =
  "rounded-full bg-wash px-2.5 py-[5px] font-mono text-[9.5px] uppercase tracking-[0.13em] text-ink-muted";

const iconButton =
  "flex h-12 w-12 flex-none items-center justify-center rounded-full border-[1.5px] border-line-strong transition-colors hover:border-ink disabled:opacity-50";

// Shows only what the API knows. The design's price benchmark, seller
// verification, ratings, reply time, on-time rate, offers, messaging and
// seller profile had no backend behind them and were removed.
const BuyPanel = ({
  product,
  quantity,
  onQuantityChange,
  onBuyNow,
  onAddToCart,
  onToggleFavorite,
  favoritePending,
  isOwnListing = false,
}: {
  product: ProductWithImages;
  quantity: number;
  onQuantityChange: (next: number) => void;
  onBuyNow: () => void;
  onAddToCart: () => void;
  onToggleFavorite: () => void;
  favoritePending: boolean;
  /** The signed-in user's own listing: the API refuses the order, so no buy controls. */
  isOwnListing?: boolean;
}) => {
  const price = Number(product.price ?? 0);
  const originalPrice =
    product.originalPrice && product.originalPrice > price ? product.originalPrice : null;
  const discount = originalPrice
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : null;

  const stock = product.quantity ?? 0;
  const isOutOfStock = stock <= 0;
  const lineTotal = price * Math.max(quantity, 1);
  const seller = product.seller;
  const sellerName = seller?.name ?? "Relist seller";

  return (
    <div className="flex flex-col gap-3.5 lg:sticky lg:top-[88px]">
      <div className="overflow-hidden rounded-[18px] border border-line bg-white">
        <div className="flex flex-col gap-[18px] px-[26px] pb-6 pt-[26px]">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-[7px]">
              <span className={cn(chip, "flex items-center gap-1.5")}>
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    isOutOfStock ? "bg-ink-faint" : "bg-lime-dark"
                  )}
                />
                {isOutOfStock ? "Sold out" : "Available"}
              </span>
              {product.isNegotiable && <span className={chip}>Negotiable</span>}
              {product.isUrgentSale && <span className={chip}>Urgent sale</span>}
              <span className={chip}>{stock <= 1 ? "1 of 1" : `${stock} available`}</span>
            </div>
            <h1 className="m-0 text-balance text-[27px] font-extrabold leading-[1.13] tracking-[-0.033em]">
              {product.title}
            </h1>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-baseline gap-[11px]">
              <span className="text-[46px] font-black leading-none tracking-[-0.045em]">
                {formatPrice(price)}
              </span>
              {originalPrice && (
                <span className="text-[17px] text-ink-faint line-through">
                  {formatPrice(originalPrice)}
                </span>
              )}
              {discount ? (
                <span className="rounded-full bg-lime px-[9px] py-1 font-mono text-[11px]">
                  &minus;{discount}%
                </span>
              ) : null}
            </div>
            {originalPrice && (
              <div className="flex items-center gap-[7px]">
                <TrendingUp className="h-3.5 w-3.5 flex-none text-lime-dark" strokeWidth={2.2} />
                <span className="text-[13px] text-ink-muted">
                  {formatPrice(originalPrice - price)} below the seller&apos;s original price
                </span>
              </div>
            )}
          </div>

          {/* The design assumes a one-of-a-kind item. The backend allows stock > 1,
              so the stepper appears only when there is genuinely a choice. */}
          {stock > 1 && !isOwnListing && (
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.13em] text-ink-faint">
                Quantity
              </span>
              <div className="inline-flex items-center overflow-hidden rounded-full border border-line">
                <button
                  aria-label="Decrease quantity"
                  className="flex h-10 w-10 items-center justify-center text-ink-muted transition-colors hover:bg-wash disabled:opacity-40"
                  disabled={quantity <= 1}
                  onClick={() => onQuantityChange(quantity - 1)}
                  type="button"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center font-mono text-[14px] font-medium">
                  {quantity}
                </span>
                <button
                  aria-label="Increase quantity"
                  className="flex h-10 w-10 items-center justify-center text-ink-muted transition-colors hover:bg-wash disabled:opacity-40"
                  disabled={quantity >= stock}
                  onClick={() => onQuantityChange(quantity + 1)}
                  type="button"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {isOwnListing ? (
            <Link
              className="flex h-[52px] w-full items-center justify-center rounded-full border-[1.5px] border-ink text-[16px] font-bold text-ink transition-colors hover:bg-line-soft"
              href={`/dashboard/listings/${product.id}/edit`}
            >
              Edit listing
            </Link>
          ) : (
            <div className="flex flex-col gap-[9px]">
              <button
                className="h-[52px] w-full rounded-full bg-lime text-[16.5px] font-bold text-ink transition-colors hover:bg-lime-hover disabled:cursor-not-allowed disabled:opacity-50"
                disabled={isOutOfStock}
                onClick={onBuyNow}
                type="button"
              >
                {isOutOfStock ? "Sold out" : `Buy now · ${formatPrice(lineTotal)}`}
              </button>

              <div className="flex gap-[9px]">
                <button
                  className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full border-[1.5px] border-ink text-[15px] font-bold text-ink transition-colors hover:bg-line-soft disabled:opacity-50"
                  disabled={isOutOfStock}
                  onClick={onAddToCart}
                  type="button"
                >
                  <ShoppingCart className="h-[18px] w-[18px]" strokeWidth={1.8} />
                  Add to cart
                </button>

                <button
                  aria-label={product.isFavorited ? "Remove from wishlist" : "Save to wishlist"}
                  className={iconButton}
                  disabled={favoritePending}
                  onClick={onToggleFavorite}
                  title="Save to wishlist"
                  type="button"
                >
                  <Heart
                    className={cn("h-[18px] w-[18px] text-ink", product.isFavorited && "fill-lime")}
                    strokeWidth={1.9}
                  />
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 rounded-[11px] bg-paper px-3.5 py-[11px]">
            <ShieldCheck className="h-[15px] w-[15px] flex-none text-lime-dark" strokeWidth={2.1} />
            <span className="text-[13px] leading-[1.4] text-ink-soft">
              {isOwnListing
                ? "This is your listing, so it can't be bought from this account."
                : "You're charged at checkout. Cancel before it ships for a full refund."}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-line-soft px-[26px] py-5">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 flex-none items-center justify-center overflow-hidden rounded-full bg-lime text-[15px] font-extrabold text-ink">
              {seller?.avatarUrl ? (
                <Image
                  alt={sellerName}
                  className="h-full w-full object-cover"
                  height={44}
                  src={seller.avatarUrl}
                  width={44}
                />
              ) : (
                initialsOf(seller?.name)
              )}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
              <span className="truncate text-[16px] font-extrabold tracking-[-0.02em]">
                {sellerName}
              </span>
              <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-faint">
                {product.location?.trim() || "Seller"}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-[14px] bg-ink px-5 py-4">
        <Clock className="h-[18px] w-[18px] flex-none text-lime" strokeWidth={2} />
        <span className="text-[13.5px] leading-[1.45] text-paper-dim">
          <strong className="font-bold text-paper">
            {(product.viewCount ?? 0).toLocaleString()} view
            {product.viewCount === 1 ? "" : "s"}
          </strong>{" "}
          on this listing.{" "}
          {product.favoriteCount > 0
            ? `${product.favoriteCount} ${product.favoriteCount === 1 ? "person has" : "people have"} saved it.`
            : "Be the first to save it."}
        </span>
      </div>
    </div>
  );
};

export default BuyPanel;
