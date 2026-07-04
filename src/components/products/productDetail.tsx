"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useGetSingleProduct, useToggleFavorite } from "@/services/queries/productQueries";
import { useCartStore } from "@/services/stores/cart";
import { Heart, Minus, Plus, ShoppingCart } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React from "react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { toast } from "sonner";
import { Loading } from "../theme/Loading";
import ProductModelViewer from "./ProductModelViewer";

const fallbackImages = ["/retro.jpg"];

const formatCondition = (value?: string | null) => {
  if (!value) return "Condition unknown";

  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
};

const ProductDetail = ({ productId }: { productId: string }) => {
  const router = useRouter();
  const [quantity, setQuantity] = React.useState(1);
  const addItem = useCartStore((state) => state.addItem);
  const setInstantBuyItem = useCartStore((state) => state.setInstantBuyItem);
  const { mutate: toggleFavoriteMutation, isPending } = useToggleFavorite();
  const { data: product, isLoading } = useGetSingleProduct(productId);

  const productImages = React.useMemo(() => {
    if (product?.images && product.images.length > 0) {
      return product.images.map((img) => img.url);
    }
    return fallbackImages;
  }, [product]);

  const productPrice = Number(product?.price ?? 0);
  const primaryImage = product?.images?.[0]?.url ?? fallbackImages[0];
  const maxQuantity = Math.max(product?.quantity ?? 1, 1);
  const isOutOfStock = (product?.quantity ?? 0) <= 0;

  const updateQuantity = (value: number) => {
    if (Number.isNaN(value)) return;

    const safeQuantity = Math.min(Math.max(Math.floor(value), 1), maxQuantity);
    setQuantity(safeQuantity);
  };

  const handleAddToCart = () => {
    if (quantity <= 0 || !product) return;

    addItem({
      id: product.id,
      title: product.title,
      price: productPrice,
      image: primaryImage,
      quantity, // how much the user wants to buy
      stock: product.quantity, // how much the seller has available
    });
    toast.success("Product added to cart");
    setQuantity(1);
  };

  const handleToggleWishlist = () => {
    if (!product) return;
    toggleFavoriteMutation(product.id);
  };

  if (isLoading) {
    return <Loading />;
  }

  if (!product) {
    return (
      <section className="page-card p-8 text-center">
        <h1 className="text-2xl font-black tracking-tight text-slate-900">Product not found</h1>
        <p className="mt-3 text-sm text-slate-600 md:text-base">
          The product may have been removed or is no longer available.
        </p>
        <Button className="mt-5 h-11 rounded-xl px-6" onClick={() => router.push("/products")}>
          Browse products
        </Button>
      </section>
    );
  }

  return (
    <div className="grid w-full gap-6 lg:grid-cols-[1.05fr_1fr]">
      <section className="page-card overflow-hidden p-3 md:p-4">
        <Swiper
          className="h-[320px] overflow-hidden rounded-2xl sm:h-[420px] md:h-[500px]"
          modules={[Navigation, Pagination]}
          navigation
          pagination={{ clickable: true }}
          slidesPerView={1}
          spaceBetween={12}
        >
          {productImages.map((image, index) => (
            <SwiperSlide key={`${image}-${index}`}>
              <div className="relative h-full w-full">
                <Image
                  alt={product.title}
                  className="object-cover object-center"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  src={image}
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        {product.modelUrl && (
          <div className="mt-3">
            <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-600">
              3D preview
            </p>
            <ProductModelViewer alt={product.title} src={product.modelUrl} />
          </div>
        )}
      </section>

      <section className="page-card p-5 md:p-7">
        <div className="flex flex-wrap gap-2">
          {product.category?.name && (
            <Badge className="bg-slate-100 text-slate-700 hover:bg-slate-100" variant="outline">
              {product.category.name}
            </Badge>
          )}
          <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100" variant="outline">
            {formatCondition(product.condition)}
          </Badge>
          {product.isNegotiable && (
            <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100" variant="outline">
              Negotiable
            </Badge>
          )}
        </div>

        <h1 className="mt-4 text-3xl font-black tracking-tight text-slate-900 md:text-4xl">
          {product.title}
        </h1>
        <p className="mt-3 text-2xl font-black text-sky-700 md:text-3xl">
          ${productPrice.toFixed(2)}
        </p>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-600">
            Description
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-700 md:text-base">
            {product.description}
          </p>
        </div>

        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-600">
            Seller details
          </h2>
          <p className="mt-2 text-sm font-semibold text-slate-900 md:text-base">
            {product.seller?.name || "ReVibe seller"}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {product.location || "Location shared at checkout"}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 text-sm">
          <span className="text-slate-600">Stock available</span>
          <span className="font-semibold text-slate-900">
            {product.quantity > 0 ? `${product.quantity} item(s)` : "Out of stock"}
          </span>
        </div>

        <div className="mt-4 inline-flex items-center overflow-hidden rounded-xl border border-slate-300 bg-white">
          <button
            aria-label="Decrease quantity"
            className="inline-flex h-11 w-11 items-center justify-center text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40"
            disabled={quantity <= 1 || isOutOfStock}
            onClick={() => updateQuantity(quantity - 1)}
            type="button"
          >
            <Minus className="h-4 w-4" />
          </button>
          <input
            className="h-11 w-16 border-x border-slate-200 text-center text-sm font-semibold text-slate-900 outline-none"
            disabled={isOutOfStock}
            inputMode="numeric"
            max={maxQuantity}
            min={1}
            onBlur={(e) => updateQuantity(Number(e.target.value))}
            onChange={(e) => updateQuantity(Number(e.target.value))}
            type="number"
            value={quantity}
          />
          <button
            aria-label="Increase quantity"
            className="inline-flex h-11 w-11 items-center justify-center text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40"
            disabled={quantity >= maxQuantity || isOutOfStock}
            onClick={() => updateQuantity(quantity + 1)}
            type="button"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <Button
            className="h-11 flex-1 rounded-xl"
            disabled={isOutOfStock}
            onClick={() => {
              if (isOutOfStock) return;

              setInstantBuyItem({
                id: product.id,
                title: product.title,
                price: productPrice,
                image: primaryImage,
                quantity,
                stock: product.quantity,
              });
              router.push("/checkout");
            }}
          >
            {isOutOfStock ? "Out of stock" : "Buy now"}
          </Button>

          <Button
            className="h-11 flex-1 rounded-xl border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            variant="outline"
          >
            <ShoppingCart className="mr-2 h-4 w-4" />
            Add to cart
          </Button>
        </div>

        <Button
          className="mt-3 h-11 w-full rounded-xl border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
          disabled={isPending}
          onClick={handleToggleWishlist}
          variant="outline"
        >
          <Heart
            className={cn("mr-2 h-4 w-4", {
              "fill-red-500 text-red-500": product.isFavorited,
            })}
          />
          {product.isFavorited ? "Saved to wishlist" : "Save to wishlist"}
        </Button>
      </section>
    </div>
  );
};

export default ProductDetail;
