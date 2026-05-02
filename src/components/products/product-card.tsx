import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useToggleFavorite } from "@/services/queries/productQueries";
import { useCartStore } from "@/services/stores/cart";
import { ProductWithImages } from "@/types/IProduct";
import { Heart, MapPin, ShoppingCart, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";

export default function ProductCard({ product }: { product: ProductWithImages }) {
  const addToCart = useCartStore((state) => state.addItem);
  const imageUrl = product.images?.[0]?.url ?? "/retro.jpg";
  const categoryLabel = product.category?.name ?? "Uncategorized";

  const { mutate: toggleFavoriteMutation, isPending } = useToggleFavorite();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigation if clicking the cart button
    e.stopPropagation();
    addToCart({
      id: product.id,
      title: product.title,
      price: product.price,
      image: imageUrl,
      quantity: 1,
      stock: product.quantity,
    });
    toast.success("Added to cart");
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigation
    e.stopPropagation();
    toggleFavoriteMutation(product.id);
  };

  return (
    <div className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition-all duration-300 hover:shadow-xl">
      {/* Image Container */}
      <div className="relative aspect-square overflow-hidden bg-slate-100">
        <Link href={`/products/${product.id}`} className="block h-full w-full">
          <Image
            src={imageUrl}
            alt={product.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Favorite Button */}
        <button
          onClick={handleToggleFavorite}
          disabled={isPending}
          className={cn(
            "absolute right-3 top-3 rounded-full p-2 shadow-sm backdrop-blur-md transition-all duration-200 hover:scale-110",
            product.isFavorited
              ? "bg-red-50 text-red-500"
              : "bg-white/80 text-slate-400 hover:bg-white hover:text-red-500"
          )}
        >
          <Heart className="h-5 w-5" fill={product.isFavorited ? "currentColor" : "none"} />
        </button>

        {/* Category Badge */}
        <div className="absolute bottom-3 left-3">
          <Badge className="rounded-full border-none bg-slate-900/80 px-3 py-1 text-xs font-bold text-white backdrop-blur hover:bg-slate-900">
            {categoryLabel}
          </Badge>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-grow flex-col p-5">
        <div className="mb-2 flex items-start justify-between">
          <Link href={`/products/${product.id}`} className="block">
            <h3 className="line-clamp-1 text-lg font-bold leading-tight text-slate-800 transition-colors group-hover:text-primary">
              {product.title}
            </h3>
          </Link>
        </div>

        <div className="mb-4 text-2xl font-extrabold text-slate-900">
          ${product.price.toFixed(2)}
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3 text-sm text-slate-500">
          <div className="flex items-center space-x-1">
            <MapPin className="h-4 w-4 text-slate-400" />
            <span className="max-w-[80px] truncate text-xs">{product.location || "Nearby"}</span>
          </div>

          <button
            onClick={handleAddToCart}
            className="hover:text-primary-dark flex items-center space-x-1 font-medium text-primary transition-colors"
          >
            <ShoppingCart className="h-4 w-4" />
            <span className="text-xs">Add</span>
          </button>
        </div>
      </div>
    </div>
  );
}
