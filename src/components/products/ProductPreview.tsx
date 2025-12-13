"use client"

import { Badge } from "@/components/ui/badge"
import type { CreateProductFormData } from "@/lib/product-schema"
import { motion } from "framer-motion"
import { Box, Calendar, MapPin, Tag } from "lucide-react"
import Image from "next/image"

interface ProductPreviewProps {
  data: Partial<CreateProductFormData>
}

const formatLabel = (value?: string) =>
  value
    ? value
        .split("_")
        .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
        .join(" ")
    : undefined

export default function ProductPreview({ data }: ProductPreviewProps) {
  const {
    title,
    description,
    price,
    condition,
    images,
    location,
    brand,
    model,
    isNegotiable,
    originalPrice,
    yearOfPurchase,
    hasWarranty,
    modelUrl,
  } = data

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-white rounded-lg shadow-lg overflow-hidden sticky top-4"
    >
      <div className="p-4 border-b">
        <h3 className="text-lg font-semibold">Preview</h3>
        <p className="text-sm text-gray-500">How your product will appear</p>
      </div>

      <div className="p-4 space-y-4">
        {/* Image Preview */}
        <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden relative">
          {images && images.length > 0 ? (
            <Image src={images[0] || "/placeholder.svg"} alt="Product preview" fill className="object-cover" />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400">
              <div className="text-center">
                <Box className="h-12 w-12 mx-auto mb-2" />
                <p className="text-sm">No image uploaded</p>
              </div>
            </div>
          )}
          {images && images.length > 1 && (
            <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
              +{images.length - 1} more
            </div>
          )}
          {modelUrl && (
            <div className="absolute top-2 right-2 bg-primary text-white text-xs px-2 py-1 rounded flex items-center space-x-1">
              <Box className="h-3 w-3" />
              <span>AR</span>
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-3">
          <div>
            <h4 className="font-semibold text-lg">{title || "Product Title"}</h4>
            {(brand || model) && (
              <p className="text-sm text-gray-600">
                {brand} {model}
              </p>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-2xl font-bold text-primary">${price?.toFixed(2) || "0.00"}</span>
            {isNegotiable && <Badge variant="secondary">Negotiable</Badge>}
          </div>

          {originalPrice && originalPrice > (price || 0) && (
            <div className="text-sm text-gray-500">
              Original: <span className="line-through">${originalPrice.toFixed(2)}</span>
              <span className="ml-2 text-green-600 font-medium">Save ${(originalPrice - (price || 0)).toFixed(2)}</span>
            </div>
          )}

          {condition && (
            <div className="flex items-center space-x-2">
              <Tag className="h-4 w-4 text-gray-400" />
              <span className="text-sm">Condition: {formatLabel(condition)}</span>
            </div>
          )}

          {yearOfPurchase && (
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-gray-400" />
              <span className="text-sm">Purchased in {yearOfPurchase}</span>
            </div>
          )}

          {hasWarranty && (
            <Badge variant="outline" className="text-green-600 border-green-600">
              Under Warranty
            </Badge>
          )}

          {location && (
            <div className="flex items-center space-x-2">
              <MapPin className="h-4 w-4 text-gray-400" />
              <span className="text-sm">{location}</span>
            </div>
          )}

          {description && (
            <div>
              <p className="text-sm text-gray-600 line-clamp-3">{description}</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}
