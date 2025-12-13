"use client"

import ProductForm from "@/components/products/ProductForm"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
import { ArrowLeft } from "lucide-react"
import { useParams, useRouter } from "next/navigation"

export default function EditProductPage() {
  const router = useRouter()
  const params = useParams()
  const productId = params.id as string

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <Button variant="ghost" onClick={() => router.back()} className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Listings
          </Button>
          <h1 className="text-3xl font-bold">Edit Product</h1>
          <p className="text-gray-600 mt-2">Update your product details below</p>
        </motion.div>

        {/* Form - Pass productId to ProductForm for edit mode */}
        <ProductForm productId={productId} mode="edit" />
      </div>
    </div>
  )
}
