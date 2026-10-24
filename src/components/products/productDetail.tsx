"use client";

import BuyPanel from "@/components/products/detail/BuyPanel";
import ConditionReport, { type ConditionNote } from "@/components/products/detail/ConditionReport";
import ListingBreadcrumb from "@/components/products/detail/ListingBreadcrumb";
import ListingGallery from "@/components/products/detail/ListingGallery";
import ListingSpecs from "@/components/products/detail/ListingSpecs";
import { formatDate } from "@/lib/utils";
import { useGetSingleProduct, useSetFavorite } from "@/services/queries/productQueries";
import { useCartStore } from "@/services/stores/cart";
import { useUserStore } from "@/services/stores/user";
import { useRouter } from "next/navigation";
import React from "react";
import { toast } from "sonner";
import { Loading } from "../theme/Loading";

const fallbackImages = ["/retro.jpg"];

const toSlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const ProductDetail = ({ productId }: { productId: string }) => {
  const router = useRouter();
  const [quantity, setQuantity] = React.useState(1);
  const addItem = useCartStore((state) => state.addItem);
  const setInstantBuyItem = useCartStore((state) => state.setInstantBuyItem);
  const userId = useUserStore((state) => state.user?.id);
  const { mutate: setFavorite, isPending } = useSetFavorite();
  const { data: product, isLoading } = useGetSingleProduct(productId);

  const productImages = React.useMemo(() => {
    if (product?.images && product.images.length > 0) {
      return product.images.map((img) => img.url);
    }
    return fallbackImages;
  }, [product]);

  // Only facts the listing actually states. The design filled the grid with
  // invented notes ("no scratches", "smoke-free home"); those were removed.
  const conditionNotes = React.useMemo<ConditionNote[]>(() => {
    if (!product) return [];

    const real: ConditionNote[] = [];
    if (product.hasWarranty) {
      real.push({
        tone: "good",
        text: product.warrantyExpiration
          ? `Warranty runs to ${formatDate(product.warrantyExpiration)}`
          : "Still covered by the manufacturer's warranty",
      });
    }
    if (product.modelUrl) {
      real.push({ tone: "good", text: "3D scan available — inspect it before you buy" });
    }

    return real;
  }, [product]);

  const productPrice = Number(product?.price ?? 0);
  const primaryImage = product?.images?.[0]?.url ?? fallbackImages[0];
  const maxQuantity = Math.max(product?.quantity ?? 1, 1);

  const updateQuantity = (value: number) => {
    if (Number.isNaN(value)) return;
    setQuantity(Math.min(Math.max(Math.floor(value), 1), maxQuantity));
  };

  const handleAddToCart = () => {
    if (!product || quantity <= 0) return;

    addItem({
      id: product.id,
      title: product.title,
      price: productPrice,
      image: primaryImage,
      quantity, // how much the user wants to buy
      stock: product.quantity, // how much the seller has available
      sellerId: product.seller?.id,
      sellerName: product.seller?.name ?? undefined,
      condition: product.condition,
      originalPrice: product.originalPrice ?? undefined,
    });
    toast.success("Added to cart");
    setQuantity(1);
  };

  const handleBuyNow = () => {
    if (!product || (product.quantity ?? 0) <= 0) return;

    setInstantBuyItem({
      id: product.id,
      title: product.title,
      price: productPrice,
      image: primaryImage,
      quantity,
      stock: product.quantity,
      sellerId: product.seller?.id,
      sellerName: product.seller?.name ?? undefined,
      condition: product.condition,
      originalPrice: product.originalPrice ?? undefined,
    });
    router.push("/checkout");
  };

  const handleToggleWishlist = () => {
    if (!product) return;
    // isFavorited is absent for signed-out viewers, so their click is a save
    // (which sends them to sign in)
    setFavorite({ productId: product.id, favorite: !product.isFavorited });
  };

  if (isLoading) {
    return <Loading />;
  }

  if (!product) {
    return (
      <section className="my-16 rounded-[16px] border border-line bg-white p-10 text-center">
        <h1 className="text-2xl font-black tracking-tight text-ink">Listing not found</h1>
        <p className="mt-3 text-[15px] text-ink-muted">
          It may have been sold, hidden or removed by the seller.
        </p>
        <button
          className="mt-6 h-11 rounded-full bg-lime px-6 text-[15px] font-bold text-ink transition-colors hover:bg-lime-hover"
          onClick={() => router.push("/products")}
          type="button"
        >
          Browse listings
        </button>
      </section>
    );
  }

  const categorySlug = product.category
    ? (product.category.slug ?? toSlug(product.category.name))
    : undefined;

  return (
    <>
      <ListingBreadcrumb
        productId={product.id}
        categoryHref={categorySlug ? `/products?category=${categorySlug}` : undefined}
        categoryName={product.category?.name}
        title={product.title}
      />

      {/*
       * Two rows on desktop so the buy panel can span both and actually have
       * somewhere to stick. On mobile the grid collapses to source order, which
       * is why the panel sits between the gallery and the detail sections
       * rather than below all of them — price and Buy shouldn't be five
       * scrolls down.
       */}
      <div className="grid gap-8 pt-5 lg:grid-cols-[minmax(0,1fr)_428px] lg:gap-x-11 lg:gap-y-10">
        <div className="lg:col-start-1 lg:row-start-1">
          <ListingGallery
            favoritePending={isPending}
            images={productImages}
            isFavorited={Boolean(product.isFavorited)}
            onToggleFavorite={handleToggleWishlist}
            product={product}
          />
        </div>

        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <BuyPanel
            isOwnListing={!!userId && userId === product.sellerId}
            favoritePending={isPending}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            onQuantityChange={updateQuantity}
            onToggleFavorite={handleToggleWishlist}
            product={product}
            quantity={quantity}
          />
        </div>

        <div className="flex flex-col gap-10 lg:col-start-1 lg:row-start-2">
          <ConditionReport condition={product.condition} notes={conditionNotes} />

          <ListingSpecs product={product} />
        </div>
      </div>
    </>
  );
};

export default ProductDetail;
