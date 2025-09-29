"use client"

import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import ProductForm from "@/components/products/ProductForm"
import type { CreateProductFormData } from "@/lib/product-schema"
import { toast } from "sonner"

export default function CreateProductPage() {
  const router = useRouter()

  const handleSubmit = async (data: CreateProductFormData) => {
    try {
      console.log("Product data:", { ...data })

      //API call
      await new Promise((resolve) => setTimeout(resolve, 2000))
      toast.success("Product created successfully!")
      // Redirect to listings page
      router.push("/dashboard/listings")
    } catch (error) {
      console.error("Failed to create product:", error)
      toast.error("Failed to create product. Please try again.")
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <Button variant="ghost" onClick={() => router.back()} className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Listings
          </Button>
          <h1 className="text-3xl font-bold">Create New Product</h1>
          <p className="text-gray-600 mt-2">Fill in the details below to list your product for sale</p>
        </motion.div>

        {/* Form */}
        <ProductForm onSubmit={handleSubmit} />
      </div>
    </div>
  )
}
