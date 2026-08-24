import { timeAgo } from "@/lib/utils";
import type { ProductWithImages } from "@/types/IProduct";
import ListingSection from "./ListingSection";
import type { ListingMock } from "./listing-mock";

/**
 * `Product.attributes` is a free-form JSON bag, so the design's per-category
 * rows (size, colourway, …) are read out of it by key when the seller filled
 * one in, and fall back to the mock otherwise.
 */
const readAttribute = (product: ProductWithImages, ...keys: string[]) => {
  const bag = product.attributes;
  if (!bag) return null;

  for (const key of keys) {
    const value = bag[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number") return String(value);
  }
  return null;
};

const ListingSpecs = ({ product, mock }: { product: ProductWithImages; mock: ListingMock }) => {
  const specs: Array<{ label: string; value: string }> = [
    { label: "Brand", value: product.brand?.trim() || "Not stated" },
    // TODO: MOCK fallback — sizing lives in `attributes` only if the seller typed it.
    { label: "Size", value: readAttribute(product, "size") ?? mock.specs.size },
    // TODO: MOCK fallback — same story for colour.
    {
      label: "Colourway",
      value: readAttribute(product, "colourway", "colour", "color") ?? mock.specs.colourway,
    },
    {
      label: "Year",
      value: product.yearOfPurchase ? String(product.yearOfPurchase) : "Not stated",
    },
    // TODO: MOCK fallback — `model` is the closest real field to a style code.
    { label: "Style code", value: product.model?.trim() || mock.specs.styleCode },
    // TODO: MOCK fallback — no "original packaging" flag on the entity.
    { label: "Box", value: readAttribute(product, "box", "packaging") ?? mock.specs.box },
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
