"use client";
import { formatPrice } from "@/lib/money";
import { cn, initialsOf, timeAgo } from "@/lib/utils";
import { conditionLabel } from "@/lib/product-search-state";
import { useSetFavorite } from "@/services/queries/productQueries";
import { useCartStore } from "@/services/stores/cart";
import { useIsOwnListing } from "@/services/stores/user";
import { ProductWithImages } from "@/types/IProduct";
import { Heart, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import YourListingTag from "./YourListingTag";

/**
 * Two dressings of one card:
 *  - "home"    the four-up row on the landing page
 *  - "listing" the denser browse grid, which also shows condition, seller and age
 */
type CardVariant = "home" | "listing";

export default function ProductCard({
  product,
  variant = "home",
}: {
  product: ProductWithImages;
  variant?: CardVariant;
}) {
  const addToCart = useCartStore((state) => state.addItem);
  const imageUrl = product.images?.[0]?.url ?? "/retro.jpg";
  const categoryLabel = product.category?.name ?? "Uncategorized";
  const originalPrice =
    product.originalPrice && product.originalPrice > product.price ? product.originalPrice : null;
  const discount = originalPrice
    ? Math.round(((originalPrice - product.price) / originalPrice) * 100)
    : null;

  const listing = variant === "listing";
  const condition = conditionLabel(product.condition);
  const listedAt = timeAgo(product.createdAt);
  const seller = product.seller;

  const { mutate: setFavorite, isPending } = useSetFavorite();
  const isOwnListing = useIsOwnListing(product.sellerId);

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
    <div
      className={cn(
        "group flex h-full flex-col overflow-hidden border border-line bg-white transition-all",
        listing
          ? "rounded-[14px] hover:border-line-hover hover:shadow-[0_6px_18px_rgba(27,28,33,0.07)]"
          : "rounded-[16px] hover:border-line-strong"
      )}
    >
      <div className={cn("relative bg-mist", listing ? "aspect-square" : "h-[226px]")}>
        <Link href={`/products/${product.id}`} className="block h-full w-full">
          <Image
            src={imageUrl}
            alt={product.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 300px"
            className="object-cover"
          />
        </Link>

        <div
          className={cn(
            "pointer-events-none absolute rounded-full bg-ink/[0.86] font-mono uppercase text-paper",
            listing
              ? "left-2.5 top-2.5 px-[9px] py-[5px] text-[9px] tracking-[0.14em]"
              : "left-3 top-3 px-2.5 py-[5px] text-[9.5px] tracking-[0.14em]"
          )}
        >
          {categoryLabel}
        </div>

        {!isOwnListing && (
          <button
            onClick={handleToggleFavorite}
            disabled={isPending}
            aria-label={product.isFavorited ? "Remove from wishlist" : "Add to wishlist"}
            className={cn(
              "absolute flex items-center justify-center rounded-full bg-white/[0.94] transition-transform hover:scale-105",
              listing ? "right-2 top-2 h-[30px] w-[30px]" : "right-2.5 top-2.5 h-8 w-8"
            )}
          >
            <Heart
              className={cn(
                "text-ink",
                listing ? "h-[15px] w-[15px]" : "h-4 w-4",
                product.isFavorited && "fill-lime"
              )}
              strokeWidth={1.9}
            />
          </button>
        )}

        {listing && condition && (
          <div className="pointer-events-none absolute bottom-2.5 left-2.5 flex items-center gap-[5px] rounded-full bg-white/[0.94] px-[9px] py-[5px]">
            <span className="h-1.5 w-1.5 rounded-full bg-lime-dark" />
            <span className="text-[11px] font-bold">{condition}</span>
          </div>
        )}
      </div>

      <div
        className={cn(
          "flex flex-1 flex-col",
          listing ? "gap-[11px] p-3.5" : "gap-3 px-4 pb-3.5 pt-4"
        )}
      >
        <div className="flex flex-col gap-[5px]">
          <Link href={`/products/${product.id}`}>
            <h3
              className={cn(
                "line-clamp-2 font-semibold tracking-[-0.01em] text-ink",
                listing ? "text-[14.5px] leading-[1.3]" : "line-clamp-1 text-[15.5px]"
              )}
            >
              {product.title}
            </h3>
          </Link>
          <div className={cn("flex items-baseline", listing ? "gap-[7px]" : "gap-2")}>
            <span
              className={cn(
                "font-extrabold tracking-[-0.03em] text-ink",
                listing ? "text-[21px]" : "text-[22px]"
              )}
            >
              {formatPrice(product.price)}
            </span>
            {originalPrice && (
              <span
                className={cn(
                  "text-ink-faint line-through",
                  listing ? "text-[12.5px]" : "text-[13.5px]"
                )}
              >
                {formatPrice(originalPrice)}
              </span>
            )}
            {listing && discount ? (
              <span className="font-mono text-[10.5px] text-lime-dark">&minus;{discount}%</span>
            ) : null}
          </div>
        </div>

        {listing && seller && (
          <div className="flex items-center gap-2">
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
            <span className="truncate text-[12.5px] font-semibold text-ink-soft">
              {seller.name ?? "Seller"}
            </span>
            {typeof seller.rating === "number" && (
              <span className="ml-auto flex-none font-mono text-[11px] text-ink-meta">
                {seller.rating.toFixed(1)}★
              </span>
            )}
          </div>
        )}

        <div
          className={cn(
            "mt-auto flex items-center justify-between gap-2 border-t border-line-soft",
            listing ? "pt-[11px]" : "pt-3"
          )}
        >
          <div className="flex min-w-0 flex-col gap-0.5">
            <span
              className={cn(
                "flex min-w-0 items-center gap-1.5 truncate",
                listing ? "text-[12px] text-ink-muted" : "text-[12.5px] text-ink-muted"
              )}
            >
              {!listing && (
                <MapPin className="h-[13px] w-[13px] flex-none text-ink-faint" strokeWidth={2} />
              )}
              <span className="truncate">{product.location || "Nearby"}</span>
            </span>
            {listing && listedAt && (
              <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-paper-faint">
                {listedAt}
              </span>
            )}
          </div>
          {isOwnListing ? (
            <YourListingTag />
          ) : (
            <button
              onClick={handleAddToCart}
              className={cn(
                "flex-none rounded-full bg-lime font-bold text-ink transition-colors hover:bg-lime-hover",
                listing ? "h-[31px] px-[13px] text-[12.5px]" : "h-8 px-3.5 text-[13px]"
              )}
            >
              Add
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
