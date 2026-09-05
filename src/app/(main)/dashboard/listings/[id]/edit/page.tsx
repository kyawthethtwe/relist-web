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
      <section className="rounded-xl border border-l-4 border-line border-l-lime bg-white p-5 md:p-6">
        <Button
          className="mb-4 h-9 rounded-lg border-line bg-white text-ink-soft hover:bg-accent"
          onClick={() => router.back()}
          variant="outline"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to listings
        </Button>
        <p className="page-kicker mb-1">Edit Listing</p>
        <h1 className="text-2xl font-black tracking-tight text-ink md:text-3xl">
          Update product details
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-ink-soft md:text-base">
          Adjust pricing, stock, or description before republishing this product.
        </p>
      </section>

      <ProductForm mode="edit" productId={productId} />
    </div>
  );
}
