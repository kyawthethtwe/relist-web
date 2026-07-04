import MainPadding from "@/components/theme/MainPadding";
import PageIntro from "@/components/theme/PageIntro";
import ProductDetail from "@/components/products/productDetail";
import RelatedProducts from "@/components/products/relatedProducts";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Product Details | ReVibe",
  description: "Review product details, seller information, and related listings.",
};

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const productId = (await params).id;

  return (
    <MainPadding className="pb-16">
      <PageIntro
        description="Review details before adding to cart or checking out instantly."
        kicker="Product"
        title="Listing details"
      />
      <ProductDetail productId={productId} />
      <RelatedProducts productId={productId} />
    </MainPadding>
  );
}
