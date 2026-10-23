import { timeAgo } from "@/lib/utils";
import type { ProductWithImages } from "@/types/IProduct";
import ListingSection from "./ListingSection";

/**
 * Real fields only. The design had fixed Size / Colourway / Style code / Box
 * rows that fell back to invented values; instead every attribute the seller
 * entered is shown as they typed it, and fields they left empty are skipped.
 */
const ListingSpecs = ({ product }: { product: ProductWithImages }) => {
  const attributes = Object.entries(product.attributes ?? {})
    .map(([label, value]) => ({
      label: label.trim(),
      value:
        typeof value === "string" ? value.trim() : typeof value === "number" ? String(value) : "",
    }))
    .filter((spec) => spec.label && spec.value);

  const specs: Array<{ label: string; value: string }> = [
    ...(product.brand?.trim() ? [{ label: "Brand", value: product.brand.trim() }] : []),
    ...(product.model?.trim() ? [{ label: "Model", value: product.model.trim() }] : []),
    ...(product.yearOfPurchase ? [{ label: "Year", value: String(product.yearOfPurchase) }] : []),
    ...attributes,
    { label: "Listed", value: timeAgo(product.createdAt) ?? "Recently" },
    {
      label: "Listing ID",
      value: `#RL-${product.id.replace(/-/g, "").slice(0, 6).toUpperCase()}`,
    },
  ];

  return (
    <ListingSection title="Details">
      <div className="flex flex-col gap-6 rounded-[16px] border border-line bg-white px-7 py-[26px]">
        <p className="m-0 max-w-[660px] text-pretty text-[16.5px] leading-[1.6] text-ink-soft">
          {product.description}
        </p>

        {product.reasonForSelling?.trim() && (
          <p className="m-0 border-l-2 border-lime pl-4 text-[15px] leading-[1.55] text-ink-muted">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-faint">
              Why I&rsquo;m selling
            </span>
            <br />
            {product.reasonForSelling}
          </p>
        )}

        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[12px] bg-line-soft md:grid-cols-4">
          {specs.map((spec) => (
            <div className="flex flex-col gap-[5px] bg-white px-[18px] py-4" key={spec.label}>
              <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink-faint">
                {spec.label}
              </span>
              <span className="text-[15px] font-bold">{spec.value}</span>
            </div>
          ))}
        </div>
      </div>
    </ListingSection>
  );
};

export default ListingSpecs;
