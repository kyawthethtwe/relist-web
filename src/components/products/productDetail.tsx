"use client"
import Image from "next/image"
import React from "react"
import "swiper/css"
import "swiper/css/navigation"
import "swiper/css/pagination"
import { Navigation, Pagination } from "swiper/modules"
import { Swiper, SwiperSlide } from "swiper/react"
// import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useGetSingleProduct } from "@/services/queries/productQueries"
import { useCartStore } from "@/services/stores/cart"
import { useWishlistStore } from "@/services/stores/wishlist"
import { Heart, Minus, Plus, ShoppingCart } from "lucide-react"
import { toast } from "sonner"
import { Loading } from "../theme/Loading"
const fallbackImages = ["/retro.jpg"]
const ProductDetail = ({productId} : {productId : string}) => {
  // const [showAR, setShowAR] = React.useState(false)
  const [quantity, setQuantity] = React.useState(1)
  const addItem = useCartStore((state) => state.addItem)
  const wishlist = useWishlistStore((state) => state.wishlist)
  const addToWishlist = useWishlistStore((state) => state.addWishlist)
  const removeFromWishlist = useWishlistStore((state) => state.removeWishlist)
  const isWishlisted = (id: string) => wishlist.some((item) => item.id === id)
  const {
    data: product,
    isLoading,
  } = useGetSingleProduct(productId)
  const productImages = React.useMemo(() => {
    if (product?.images && product.images.length > 0) {
      return product.images.map((img) => img.url)
    }
    return fallbackImages
  }, [product])
  const primaryImage = product?.images?.[0]?.url ?? fallbackImages[0]
  const productPrice = Number(product?.price ?? 0)
  const handleAddToCart = () => {
    if (quantity <= 0 || !product) return;
    
    addItem({
      id: product.id,
      title: product.title,
      price: productPrice,
      image: primaryImage,
      quantity: quantity,
    });
    toast.success("Product added to cart 🛒");
    setQuantity(1); // Reset to 1 instead of 0 for better UX
  };

  const handleToggleWishlist = () => {
      if (!product) return;

      if (isWishlisted(product.id)) {
        removeFromWishlist(product.id);
        toast.info("Product removed from wishlist");
      } else {
        addToWishlist({
          id: product.id,
          title: product.title,
          price: productPrice,
          image: primaryImage,
        });
        toast.success("Product added to wishlist");
      }
  }
  
  if (isLoading) {
    return <Loading />
  }
  if (!product) {
    return <div className="flex justify-center items-center text-4xl text-primary ">Product not found</div>
  }
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
      {/* AR */}
      <div className=""> 
          <Swiper
            modules={[Navigation, Pagination]}
            spaceBetween={10}
            slidesPerView={1}
            navigation
            pagination={{ clickable: true }}
            className="rounded-lg overflow-hidden h-[500px]"
          >
            {productImages.map((image: string, index: number) => (
              <SwiperSlide key={index}>
                <Image
                  src={image}
                  alt={product?.title ?? "Product Image"}
                  fill
                  priority
                  sizes="100%"
                  className="object-cover w-full object-center "
                />
              </SwiperSlide>
            ))}
          </Swiper>
        {/* <Button className="mt-4 w-full" onClick={() => setShowAR(!showAR)}>
          {showAR ? "View Images" : "View in AR"}
        </Button> */}
      </div>
      <div>
        <h1 className="text-3xl font-bold mb-4">{product?.title}</h1>
  <p className="text-2xl font-semibold text-primary mb-4">${productPrice.toFixed(2)}</p>
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Description</h2>
          <p className="text-gray-600">{product?.description}</p>
        </div>
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Seller Information</h2>
          {/* <p className="text-gray-600">{product?.seller.name}</p>
          <p className="text-gray-600">{product?.seller.rating} ⭐️</p> */}
          <p className="text-gray-600">Seller Name</p>
            <p className="text-gray-600">Rating ⭐️</p>
        </div>
        <div className=" border-primary-light2 border rounded-lg h-12 max-lg:h-10 flex justify-between items-center mt-2">
          {/* Minus Button */}
          <button
            className=" w-16 h-full flex justify-center items-center disabled:opacity-40"
            disabled={quantity <= 1}
            onClick={() => setQuantity((prev) => prev - 1) }
          >
            <Minus className=" w-6 h-6" />
          </button>
          {/* Quantity Input */}
          <input
            type="text"
            value={quantity}
            min={1}
            onChange={(e) => {
              // check if input is number
              if (isNaN(+e.target.value)) {
                return;
              }
              setQuantity(+e.target.value);
            }}
            onBlur={(e) => {
              if (+e.target.value <= 0) {
                setQuantity(1);
              }

              setQuantity(+e.target.value);
            }}
            className="w-full h-full text-center focus:ring-0 focus:outline-none"
          />
          {/* Plus Button */}
          <button
            className=" w-16 h-full flex justify-center items-center"
            onClick={() => {
              setQuantity((prev) => prev + 1);
            }}
          >
            <Plus className=" w-6 h-6" />
          </button>
        </div>
        <div className="flex gap-4 mt-4">
          {/* buy button */}
          <button
            className=" bg-primary  w-full rounded-lg h-12 max-lg:h-10 text-white disabled:opacity-40  hover:bg-primary-light2 disabled:cursor-not-allowed"
            onClick={() => {
              if (quantity === 0) {
                return;
              }
            }}
            disabled={quantity === 0}
          >
          Buy
          </button>
          {/* add to cart button */}
          <button
            className=" border border-primary text-primary  w-full rounded-lg h-12 max-lg:h-10 flex justify-center gap-4 max-md:gap-2  max-375:text-xs max-md:text-sm items-center disabled:opacity-40 disabled:cursor-not-allowed disabled:text-[#707070] disabled:border-[#707070]"
            onClick={handleAddToCart}
            disabled={quantity === 0 }
          >
            <ShoppingCart className=" max-md:w-5 max-md:h-5 w-6 h-6" />
            add to cart
          </button>
          <button
            className=" border border-primary text-primary  w-full rounded-lg h-12 max-lg:h-10 flex justify-center gap-4  max-lg:gap-2 max-lg:text-sm max-375:text-xs max-375:gap-1 items-center"
            onClick={handleToggleWishlist}
          >
            <Heart
              className={cn(
                " w-6 h-6 max-lg:w-5 max-lg:h-5  text-primary",
                "",
                {
                  "fill-primary  ": product && isWishlisted(product.id),
                }
               
              )}
            />
            {product && isWishlisted(product.id) ? "Remove from Wishlist" : "Add to Wishlist"}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ProductDetail

