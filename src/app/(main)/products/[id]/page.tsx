import ProductDetail from "@/components/products/productDetail";
import RelatedProducts from "@/components/products/relatedProducts";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Listing | Relist",
  description: "Condition, delivery, seller and price — everything before you commit.",
};

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const productId = (await params).id;

  return (
    <div className="bg-paper pb-[90px]">
      <div className="shell-wide">
        <ProductDetail productId={productId} />
        <RelatedProducts productId={productId} />
      </div>
    </div>
  );
}
