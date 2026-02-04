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
    });
    toast.success("Added to cart");
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigation
    e.stopPropagation();
    toggleFavoriteMutation(product.id);
  };

  return (
    <div className="group relative bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer h-full flex flex-col">
      {/* Image Container */}
      <div className="relative aspect-square overflow-hidden bg-slate-100">
        <Link href={`/products/${product.id}`} className="block w-full h-full">
          <Image
            src={imageUrl}
            alt={product.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>
        
        {/* Favorite Button */}
        <button
          onClick={handleToggleFavorite}
          disabled={isPending}
          className={cn(
            "absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all duration-200 hover:scale-110 shadow-sm",
            product.isFavorited 
              ? "bg-red-50 text-red-500" 
              : "bg-white/80 text-slate-400 hover:text-red-500 hover:bg-white"
          )}
        >
          <Heart
            className="h-5 w-5"
            fill={product.isFavorited ? "currentColor" : "none"}
          />
        </button>

        {/* Category Badge */}
        <div className="absolute bottom-3 left-3">
          <Badge className="bg-slate-900/80 hover:bg-slate-900 backdrop-blur text-white text-xs font-bold px-3 py-1 rounded-full border-none">
            {categoryLabel}
          </Badge>
        </div>
      </div>
      
      {/* Content */}
      <div className="p-5 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2">
          <Link href={`/products/${product.id}`} className="block">
            <h3 className="font-bold text-slate-800 text-lg leading-tight line-clamp-1 group-hover:text-primary transition-colors">
              {product.title}
            </h3>
          </Link>
        </div>
        
        <div className="text-2xl font-extrabold text-slate-900 mb-4">
          ${product.price.toFixed(2)}
        </div>
        
        <div className="mt-auto flex items-center justify-between text-sm text-slate-500 border-t border-slate-100 pt-3">
          <div className="flex items-center space-x-1">
            <MapPin className="h-4 w-4 text-slate-400" />
            <span className="text-xs truncate max-w-[80px]">{product.location || "Nearby"}</span>
          </div>
          
          <button 
             onClick={handleAddToCart}
             className="flex items-center space-x-1 text-primary font-medium hover:text-primary-dark transition-colors"
          >
             <ShoppingCart className="h-4 w-4" />
             <span className="text-xs">Add</span>
          </button>
        </div>
      </div>
    </div>
  );
}