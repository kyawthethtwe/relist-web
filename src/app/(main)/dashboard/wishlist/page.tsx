"use client"
import { Button } from "@/components/ui/button"
import { useGetUserFavorites, useToggleFavorite } from "@/services/queries/productQueries"
import { ProductWithImages } from "@/types/IProduct"
import { AnimatePresence, motion } from "framer-motion"
import { Trash2 } from "lucide-react"
import Image from "next/image"
// import { toast } from "sonner"

export default function WishlistPage() {
  const { data, isLoading, isError } = useGetUserFavorites();
  const { mutate: toggleFavoriteMutation, isPending } = useToggleFavorite();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p>Loading your wishlist...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold mb-4 text-red-600">Error</h2>
        <p className="text-muted-foreground">Failed to load wishlist. Please try again later.</p>
      </div>
    );
  }

  const wishlistProducts = data?.products || [];

  if (wishlistProducts.length === 0) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold mb-4">Your Wishlist is Empty</h2>
        <p className="text-muted-foreground">Browse our products and add items to your wishlist!</p>
      </div>
    );
  }

  const handleRemoveFromWishlist = (productId: string) => {
    toggleFavoriteMutation(productId);
    // toast.info("Product removed from wishlist");
  };

  return (
    <div>
      <h1 className="xl:text-3xl text-lg sm:text-xl md:text-2xl font-semibold text-center mb-8">My Wishlist</h1>
      <div className="w-full">
        <AnimatePresence>
          {wishlistProducts.map((item) => {
            const productWithImages = item as ProductWithImages;
            return (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-4 border-b py-4"
            >
              <Image
                src={productWithImages.images?.[0]?.url ?? "/retro.jpg"}
                alt={item.title ?? "Product Image"}
                width={80}
                height={80}
                className="rounded-md"
              />
              <div className="flex-grow">
                <h3 className="font-semibold text-sm lg:text-base">{item.title}</h3>
                <p className="text-primary text-sm lg:text-base">${item.price.toFixed(2)}</p>
              </div>
              <Button
                size="icon"
                onClick={() => handleRemoveFromWishlist(item.id)}
                disabled={isPending}
                className="shrink-0"
              >
                <Trash2 className="h-4 w-4 " />
              </Button>
            </motion.div>
          )})}
        </AnimatePresence>
      </div>
    </div>
  );
}


