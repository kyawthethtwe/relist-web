"use client";

import ProductForm from "@/components/products/ProductForm";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useParams, useRouter } from "next/navigation";

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params.id as string;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-gradient-to-r from-amber-100/60 via-orange-50 to-teal-50 p-5 md:p-6">
        <Button
          className="mb-4 h-9 rounded-lg border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
          onClick={() => router.back()}
          variant="outline"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to listings
        </Button>
        <p className="page-kicker mb-1">Edit Listing</p>
        <h1 className="text-2xl font-black tracking-tight text-slate-900 md:text-3xl">
          Update product details
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 md:text-base">
          Adjust pricing, stock, or description before republishing this product.
        </p>
      </section>

      <ProductForm mode="edit" productId={productId} />
    </div>
  );
}
