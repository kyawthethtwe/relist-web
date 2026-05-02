"use client";

import { Button } from "@/components/ui/button";
import { useGetUserFavorites, useToggleFavorite } from "@/services/queries/productQueries";
import { ProductWithImages } from "@/types/IProduct";
import { AnimatePresence, motion } from "framer-motion";
import { HeartOff } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function WishlistPage() {
  const { data, isLoading, isError } = useGetUserFavorites();
  const { mutate: toggleFavoriteMutation, isPending } = useToggleFavorite();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-slate-600">Loading your wishlist...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <h2 className="text-xl font-bold text-red-700">Failed to load wishlist</h2>
        <p className="mt-2 text-sm text-red-600">Please refresh and try again.</p>
      </div>
    );
  }

  const wishlistProducts = data?.products || [];

  if (!wishlistProducts.length) {
    return (
      <div className="space-y-6">
        <section className="rounded-2xl border border-slate-200 bg-gradient-to-r from-amber-100/60 via-orange-50 to-teal-50 p-5 md:p-6">
          <p className="page-kicker mb-1">Wishlist</p>
          <h2 className="text-2xl font-black tracking-tight text-slate-900 md:text-3xl">
            Saved items
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 md:text-base">
            Keep products here while you decide. Move them to cart anytime.
          </p>
        </section>
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-8 text-center">
          <h3 className="text-lg font-bold text-slate-900">Your wishlist is empty</h3>
          <p className="mt-2 text-sm text-slate-600">
            Browse listings and save products you want to revisit.
          </p>
          <Button asChild className="mt-5 h-10 rounded-xl">
            <Link href="/products">Explore products</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-gradient-to-r from-amber-100/60 via-orange-50 to-teal-50 p-5 md:p-6">
        <p className="page-kicker mb-1">Wishlist</p>
        <h2 className="text-2xl font-black tracking-tight text-slate-900 md:text-3xl">
          Saved items ({wishlistProducts.length})
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 md:text-base">
          Review your favorites and jump back into product details quickly.
        </p>
      </section>

      <div className="space-y-3">
        <AnimatePresence>
          {wishlistProducts.map((item) => {
            const productWithImages = item as ProductWithImages;
            return (
              <motion.article
                animate={{ opacity: 1, y: 0 }}
                className="grid grid-cols-[80px_1fr] items-center gap-4 rounded-2xl border border-slate-200 bg-white p-3 md:grid-cols-[100px_1fr_auto]"
                exit={{ opacity: 0, y: -8 }}
                initial={{ opacity: 0, y: 8 }}
                key={item.id}
                layout
              >
                <Image
                  alt={item.title ?? "Product image"}
                  className="h-20 w-20 rounded-xl object-cover md:h-[100px] md:w-[100px]"
                  height={100}
                  src={productWithImages.images?.[0]?.url ?? "/retro.jpg"}
                  width={100}
                />
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 md:text-base">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-sky-700 md:text-base">
                    ${item.price.toFixed(2)}
                  </p>
                  <Button
                    asChild
                    className="mt-3 h-9 rounded-lg border-slate-300 bg-white px-3 text-slate-700 hover:bg-slate-100"
                    variant="outline"
                  >
                    <Link href={`/products/${item.id}`}>View product</Link>
                  </Button>
                </div>
                <Button
                  className="col-span-2 h-10 rounded-xl border-red-200 bg-red-50 text-red-700 hover:bg-red-100 md:col-span-1"
                  disabled={isPending}
                  onClick={() => toggleFavoriteMutation(item.id)}
                  variant="outline"
                >
                  <HeartOff className="mr-2 h-4 w-4" />
                  Remove
                </Button>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
