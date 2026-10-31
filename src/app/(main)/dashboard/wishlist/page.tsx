"use client";

import { formatPrice } from "@/lib/money";
import { cn } from "@/lib/utils";
import { useGetUserFavorites, useSetFavorite } from "@/services/queries/productQueries";
import YourListingTag from "@/components/products/YourListingTag";
import { useCartStore } from "@/services/stores/cart";
import { useUserStore } from "@/services/stores/user";
import { ProductStatus, type ProductWithImages } from "@/types/IProduct";
import { Heart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function WishlistPage() {
  const router = useRouter();
  const { data, isLoading, isError } = useGetUserFavorites();
  const { mutate: setFavorite, isPending } = useSetFavorite();
  const setInstantBuyItem = useCartStore((state) => state.setInstantBuyItem);
  const userId = useUserStore((state) => state.user?.id);

  const saved = (data?.products ?? []) as ProductWithImages[];

  if (isLoading) {
    return (
      <div className="rounded-[16px] border border-line bg-white p-16 text-center">
        <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-lime-deep border-t-transparent" />
        <p className="text-sm text-ink-muted">Loading your wishlist…</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-[16px] border border-danger-line bg-white p-8 text-center">
        <h2 className="text-xl font-bold text-danger">Failed to load wishlist</h2>
        <p className="mt-2 text-sm text-ink-muted">Please refresh and try again.</p>
      </div>
    );
  }

  if (!saved.length) {
    return (
      <div className="rounded-[16px] border border-line bg-white p-12 text-center">
        <h2 className="text-[22px] font-black tracking-[-0.03em]">Your wishlist is empty</h2>
        <p className="mx-auto mt-3 max-w-md text-[15px] text-ink-muted">
          Save anything you are still deciding on and it will wait for you here.
        </p>
        <Link
          className="mt-6 inline-flex h-11 items-center rounded-full bg-lime px-6 text-[15px] font-bold text-ink transition-colors hover:bg-lime-hover"
          href="/products"
        >
          Explore listings
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
      {saved.map((product) => {
        const image = product.images?.[0]?.url ?? "/retro.jpg";
        const originalPrice =
          product.originalPrice && product.originalPrice > product.price
            ? product.originalPrice
            : null;
        const isSold = product.status === ProductStatus.SOLD;

        // The design flags "Price dropped"; the real signal is the seller's own
        // original price, since nothing records the price at the time of saving.
        const flag = isSold
          ? { label: "Sold", onLime: false }
          : originalPrice
            ? { label: "Below original", onLime: true }
            : { label: product.category?.name ?? "Saved", onLime: false };

        return (
          <div
            className="flex flex-col overflow-hidden rounded-[14px] border border-line bg-white transition-all hover:border-line-hover hover:shadow-[0_6px_18px_rgba(27,28,33,0.07)]"
            key={product.id}
          >
            <div className="relative aspect-square bg-mist">
              <Link href={`/products/${product.id}`}>
                <Image
                  alt={product.title}
                  className={cn("object-cover", isSold && "opacity-60")}
                  fill
                  sizes="(max-width: 768px) 50vw, 260px"
                  src={image}
                />
              </Link>
              <span
                className={cn(
                  "pointer-events-none absolute left-2.5 top-2.5 rounded-full px-2.5 py-[5px] font-mono text-[9px] uppercase tracking-[0.12em]",
                  flag.onLime ? "bg-lime text-ink" : "bg-ink/[0.86] text-paper"
                )}
              >
                {flag.label}
              </span>
              <button
                aria-label="Remove from wishlist"
                className="absolute right-2 top-2 flex h-[30px] w-[30px] items-center justify-center rounded-full bg-white/[0.94] transition-transform hover:scale-105 disabled:opacity-60"
                disabled={isPending}
                onClick={() => setFavorite({ productId: product.id, favorite: false })}
                type="button"
              >
                <Heart className="h-[15px] w-[15px] fill-lime text-ink" strokeWidth={1.9} />
              </button>
            </div>

            <div className="flex flex-1 flex-col gap-2.5 p-3.5">
              <Link
                className="line-clamp-2 text-[14.5px] font-semibold leading-[1.3] hover:text-lime-dark"
                href={`/products/${product.id}`}
              >
                {product.title}
              </Link>
              <div className="flex items-baseline gap-[7px]">
                <span className="text-[20px] font-extrabold tracking-[-0.03em]">
                  {formatPrice(product.price)}
                </span>
                <span
                  className={cn(
                    "font-mono text-[10.5px]",
                    originalPrice ? "text-lime-dark" : "text-paper-faint"
                  )}
                >
                  {originalPrice
                    ? `−${formatPrice(originalPrice - product.price)}`
                    : `${product.favoriteCount ?? 0} saved`}
                </span>
              </div>

              <div className="mt-auto flex items-center justify-between gap-2 border-t border-line-soft pt-[11px]">
                <span className="min-w-0 truncate text-[12px] text-ink-muted">
                  {product.location || "Location not given"}
                </span>
                {/* Saved before sellers were stopped from saving their own listings */}
                {product.sellerId === userId ? (
                  <YourListingTag />
                ) : (
                  <button
                    className="h-[31px] flex-none rounded-full bg-lime px-[13px] text-[12.5px] font-bold text-ink transition-colors hover:bg-lime-hover disabled:opacity-40"
                    disabled={isSold || product.quantity <= 0}
                    onClick={() => {
                      setInstantBuyItem({
                        id: product.id,
                        title: product.title,
                        price: product.price,
                        image,
                        quantity: 1,
                        stock: product.quantity,
                        sellerId: product.seller?.id,
                        sellerName: product.seller?.name ?? undefined,
                        condition: product.condition,
                        originalPrice: product.originalPrice ?? undefined,
                      });
                      router.push("/checkout");
                    }}
                    type="button"
                  >
                    {isSold ? "Gone" : "Buy"}
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
