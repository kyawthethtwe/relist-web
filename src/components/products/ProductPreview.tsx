"use client";

import { Badge } from "@/components/ui/badge";
import type { CreateProductFormData } from "@/lib/product-schema";
import { motion } from "framer-motion";
import { Box, Calendar, MapPin, Tag } from "lucide-react";
import Image from "next/image";

interface ProductPreviewProps {
  data: Partial<CreateProductFormData>;
}

const formatLabel = (value?: string) =>
  value
    ? value
        .split("_")
        .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
        .join(" ")
    : undefined;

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
  } = data;

  return (
    <motion.div
      animate={{ opacity: 1, x: 0 }}
      className="page-card sticky top-4 overflow-hidden"
      initial={{ opacity: 0, x: 20 }}
    >
      <div className="border-b border-slate-200 bg-gradient-to-r from-amber-100/60 via-orange-50 to-teal-50 p-4">
        <p className="page-kicker mb-1">Live Preview</p>
        <h3 className="text-lg font-black tracking-tight text-slate-900">Listing appearance</h3>
      </div>

      <div className="space-y-4 p-4">
        <div className="relative aspect-square overflow-hidden rounded-xl bg-slate-100">
          {images && images.length > 0 ? (
            <Image
              alt="Product preview"
              className="object-cover"
              fill
              src={images[0] || "/placeholder.jpg"}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-slate-400">
              <div className="text-center">
                <Box className="mx-auto mb-2 h-12 w-12" />
                <p className="text-sm">No image uploaded</p>
              </div>
            </div>
          )}

          {images && images.length > 1 && (
            <div className="absolute bottom-2 right-2 rounded bg-black/70 px-2 py-1 text-xs text-white">
              +{images.length - 1} more
            </div>
          )}

          {modelUrl && (
            <div className="absolute right-2 top-2 flex items-center gap-1 rounded bg-sky-700 px-2 py-1 text-xs text-white">
              <Box className="h-3 w-3" />
              <span>AR</span>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <div>
            <h4 className="text-lg font-bold text-slate-900">{title || "Product Title"}</h4>
            {(brand || model) && (
              <p className="text-sm text-slate-600">
                {brand} {model}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-2xl font-black text-sky-700">${price?.toFixed(2) || "0.00"}</span>
            {isNegotiable && (
              <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100" variant="outline">
                Negotiable
              </Badge>
            )}
          </div>

          {originalPrice && originalPrice > (price || 0) && (
            <div className="text-sm text-slate-500">
              Original: <span className="line-through">${originalPrice.toFixed(2)}</span>
              <span className="ml-2 font-semibold text-emerald-700">
                Save ${(originalPrice - (price || 0)).toFixed(2)}
              </span>
            </div>
          )}

          {condition && (
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Tag className="h-4 w-4 text-slate-400" />
              <span>Condition: {formatLabel(condition)}</span>
            </div>
          )}

          {yearOfPurchase && (
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Calendar className="h-4 w-4 text-slate-400" />
              <span>Purchased in {yearOfPurchase}</span>
            </div>
          )}

          {hasWarranty && (
            <Badge
              className="border-emerald-300 bg-emerald-100 text-emerald-700 hover:bg-emerald-100"
              variant="outline"
            >
              Under Warranty
            </Badge>
          )}

          {location && (
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <MapPin className="h-4 w-4 text-slate-400" />
              <span>{location}</span>
            </div>
          )}

          {description && <p className="line-clamp-3 text-sm text-slate-600">{description}</p>}
        </div>
      </div>
    </motion.div>
  );
}
