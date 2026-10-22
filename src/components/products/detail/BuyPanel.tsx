"use client";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { CURRENCY_SYMBOL, formatPrice } from "@/lib/money";
import { cn, initialsOf } from "@/lib/utils";
import type { ProductWithImages } from "@/types/IProduct";
import {
  Clock,
  Heart,
  MessageSquare,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  TrendingUp,
} from "lucide-react";
import Image from "next/image";
import React from "react";
import { toast } from "sonner";
import type { ListingMock } from "./listing-mock";

const chip =
  "rounded-full bg-wash px-2.5 py-[5px] font-mono text-[9.5px] uppercase tracking-[0.13em] text-ink-muted";

const iconButton =
  "flex h-12 w-12 flex-none items-center justify-center rounded-full border-[1.5px] border-line-strong transition-colors hover:border-ink disabled:opacity-50";

const BuyPanel = ({
  product,
  mock,
  quantity,
  onQuantityChange,
  onBuyNow,
  onAddToCart,
  onToggleFavorite,
  favoritePending,
}: {
  product: ProductWithImages;
  mock: ListingMock;
  quantity: number;
  onQuantityChange: (next: number) => void;
  onBuyNow: () => void;
  onAddToCart: () => void;
  onToggleFavorite: () => void;
  favoritePending: boolean;
}) => {
  const [offerOpen, setOfferOpen] = React.useState(false);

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
  const hasRating = typeof seller?.rating === "number";

  const [offerAmount, setOfferAmount] = React.useState(() =>
    String(Math.max(Math.round(price * 0.9), 1))
  );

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
            <div className="flex items-center gap-[7px]">
              <TrendingUp className="h-3.5 w-3.5 flex-none text-lime-dark" strokeWidth={2.2} />
              <span className="text-[13px] text-ink-muted">
                {originalPrice
                  ? `${formatPrice(originalPrice - price)} below the seller's original price`
                  : /* TODO: MOCK — no price history exists to compute a rolling
                       average from. Needs aggregate sold-price data per category. */
                    mock.priceInsight}
              </span>
            </div>
          </div>

          {/* The design assumes a one-of-a-kind item. The backend allows stock > 1,
              so the stepper appears only when there is genuinely a choice. */}
          {stock > 1 && (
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
              {product.isNegotiable ? (
                <button
                  className="h-12 flex-1 rounded-full border-[1.5px] border-ink text-[15px] font-bold text-ink transition-colors hover:bg-line-soft disabled:opacity-50"
                  disabled={isOutOfStock}
                  onClick={() => setOfferOpen(true)}
                  type="button"
                >
                  Make an offer
                </button>
              ) : (
                <button
                  className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full border-[1.5px] border-ink text-[15px] font-bold text-ink transition-colors hover:bg-line-soft disabled:opacity-50"
                  disabled={isOutOfStock}
                  onClick={onAddToCart}
                  type="button"
                >
                  <ShoppingCart className="h-[18px] w-[18px]" strokeWidth={1.8} />
                  Add to cart
                </button>
              )}

              {product.isNegotiable && (
                <button
                  aria-label="Add to cart"
                  className={iconButton}
                  disabled={isOutOfStock}
                  onClick={onAddToCart}
                  title="Add to cart"
                  type="button"
                >
                  <ShoppingCart className="h-[18px] w-[18px] text-ink" strokeWidth={1.8} />
                </button>
              )}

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

          <div className="flex items-center gap-2 rounded-[11px] bg-paper px-3.5 py-[11px]">
            <ShieldCheck className="h-[15px] w-[15px] flex-none text-lime-dark" strokeWidth={2.1} />
            <span className="text-[13px] leading-[1.4] text-ink-soft">
              Money is held until the order is marked delivered.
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
              <div className="flex items-center gap-[7px]">
                <span className="truncate text-[16px] font-extrabold tracking-[-0.02em]">
                  {sellerName}
                </span>
                {/* TODO: MOCK — `SellerSummary` has no verification flag, so the
                    shield and the line below it are shown for every seller. */}
                <ShieldCheck className="h-3.5 w-3.5 flex-none text-lime-dark" strokeWidth={2.2} />
              </div>
              <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-faint">
                {mock.seller.verifiedCopy}
              </span>
            </div>
            <button
              className="flex-none rounded-full border border-line-strong px-3.5 py-1.5 text-[13px] font-bold transition-colors hover:border-ink"
              // TODO: MOCK — there is no public seller profile route yet.
              onClick={() => toast.info("Seller profiles aren't live yet.")}
              type="button"
            >
              Profile
            </button>
          </div>

          <div className="grid grid-cols-3 gap-px overflow-hidden rounded-[11px] bg-line-soft">
            <div className="flex flex-col gap-[3px] bg-white px-3.5 py-3">
              <span className="text-[17px] font-extrabold tracking-[-0.025em]">
                {hasRating ? `${seller!.rating!.toFixed(1)}★` : "New"}
              </span>
              {/* TODO: MOCK — review count needs a reviews/ratings table. Until
                  then an unrated seller claims no reviews rather than inventing
                  a number the star rating would contradict. */}
              <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-ink-faint">
                {hasRating ? `${mock.seller.reviewCount} reviews` : "No reviews yet"}
              </span>
            </div>
            {/* TODO: MOCK — reply time needs a messaging service to measure. */}
            <div className="flex flex-col gap-[3px] bg-white px-3.5 py-3">
              <span className="text-[17px] font-extrabold tracking-[-0.025em]">
                {mock.seller.replyTime}
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-ink-faint">
                Reply time
              </span>
            </div>
            {/* TODO: derivable for real from TransactionItem shipped-vs-paid dates. */}
            <div className="flex flex-col gap-[3px] bg-white px-3.5 py-3">
              <span className="text-[17px] font-extrabold tracking-[-0.025em]">
                {mock.seller.onTimeRate}%
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-ink-faint">
                Ships on time
              </span>
            </div>
          </div>

          <button
            className="flex h-11 w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-line-strong text-[14.5px] font-bold text-ink transition-colors hover:border-ink"
            // TODO: MOCK — no buyer↔seller messaging exists in `revibe-core`.
            onClick={() => toast.info("Messaging isn't live yet.")}
            type="button"
          >
            <MessageSquare className="h-4 w-4" strokeWidth={1.9} />
            Message {sellerName.split(" ")[0]}
          </button>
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
          {/* TODO: MOCK window — `favoriteCount` is real, but nothing timestamps
              favourites, so "in the last 24 hours" is invented. */}
          {product.favoriteCount > 0
            ? `${product.favoriteCount} saved it ${mock.watchWindow}.`
            : "Be the first to save it."}
        </span>
      </div>

      <Dialog onOpenChange={setOfferOpen} open={offerOpen}>
        <DialogContent className="max-w-sm border-line bg-white sm:max-w-sm">
          <DialogTitle className="text-[19px] font-extrabold tracking-[-0.02em]">
            Make an offer
          </DialogTitle>
          {/* TODO: MOCK — there is no offers/negotiation API. `isNegotiable` is
              the only real signal; this dialog persists nothing. */}
          <form
            className="flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              setOfferOpen(false);
              toast.info("Offers aren't live yet — nothing was sent to the seller.");
            }}
          >
            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-faint">
                Your offer
              </span>
              <div className="flex items-center gap-1.5 rounded-[12px] border border-line bg-paper px-3.5 py-3">
                <span className="text-[20px] font-extrabold">{CURRENCY_SYMBOL}</span>
                <input
                  className="w-full bg-transparent text-[20px] font-extrabold outline-none"
                  inputMode="numeric"
                  min={1}
                  onChange={(event) => setOfferAmount(event.target.value)}
                  type="number"
                  value={offerAmount}
                />
              </div>
            </label>
            <p className="m-0 text-[13px] leading-[1.45] text-ink-muted">
              Asking price is {formatPrice(price)}. {sellerName} usually replies in{" "}
              {mock.seller.replyTime}.
            </p>
            <button
              className="h-11 rounded-full bg-lime text-[15px] font-bold text-ink transition-colors hover:bg-lime-hover disabled:opacity-50"
              disabled={!offerAmount || Number(offerAmount) <= 0}
              type="submit"
            >
              Send offer
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BuyPanel;
