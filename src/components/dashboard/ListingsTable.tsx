"use client";

import StatusPill, { type PillTone } from "@/components/dashboard/StatusPill";
import { bucketOf } from "@/components/dashboard/useDashboardStats";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { formatPrice } from "@/lib/money";
import { cn, timeAgo } from "@/lib/utils";
import { ProductStatus, type ProductWithImages } from "@/types/IProduct";
import { Heart, ImageIcon, MoreHorizontal, Share2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const BUCKET_PILL: Record<string, { label: string; tone: PillTone }> = {
  active: { label: "Active", tone: "positive" },
  draft: { label: "Draft", tone: "neutral" },
  sold: { label: "Sold", tone: "ink" },
  other: { label: "Inactive", tone: "neutral" },
};
const RESERVED_PILL: { label: string; tone: PillTone } = { label: "Reserved", tone: "attention" };

export const LISTING_SORTS = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "price-high", label: "Price: high to low" },
  { value: "price-low", label: "Price: low to high" },
  { value: "views", label: "Most viewed" },
] as const;

export type ListingSort = (typeof LISTING_SORTS)[number]["value"];

export function sortListings(products: ProductWithImages[], sort: ListingSort) {
  const copy = [...products];
  switch (sort) {
    case "oldest":
      return copy.sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt));
    case "price-high":
      return copy.sort((a, b) => b.price - a.price);
    case "price-low":
      return copy.sort((a, b) => a.price - b.price);
    case "views":
      return copy.sort((a, b) => (b.viewCount ?? 0) - (a.viewCount ?? 0));
    default:
      return copy.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  }
}

const GRID = "md:grid md:grid-cols-[1fr_108px_108px_108px_152px] md:gap-4";

const ListingsTable = ({
  products,
  onDelete,
  deletingId,
}: {
  products: ProductWithImages[];
  onDelete: (id: string) => void;
  deletingId?: string;
}) => {
  const router = useRouter();

  const share = async (id: string, title: string) => {
    const url = `${window.location.origin}/products/${id}`;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // dismissed — fall through to the copy
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Listing link copied");
    } catch {
      toast.error("Could not copy the link");
    }
  };

  return (
    <>
      <div className={cn("hidden border-b border-line-soft bg-rowwash px-5 py-3", GRID)}>
        {["Item", "Price", "Views", "Saves"].map((label) => (
          <span
            className="font-mono text-[9.5px] uppercase tracking-[0.15em] text-ink-faint"
            key={label}
          >
            {label}
          </span>
        ))}
        <span className="text-right font-mono text-[9.5px] uppercase tracking-[0.15em] text-ink-faint">
          Actions
        </span>
      </div>

      {products.map((product) => {
        const bucket = bucketOf(product.status);
        // Reserved stays under the Active chip but says so: a buyer is paying
        const pill =
          product.status === ProductStatus.RESERVED ? RESERVED_PILL : BUCKET_PILL[bucket];
        const image = product.images?.[0]?.url;
        const originalPrice =
          product.originalPrice && product.originalPrice > product.price
            ? product.originalPrice
            : null;

        const priceNote = !image
          ? "no photos yet"
          : originalPrice
            ? `was ${formatPrice(originalPrice)}`
            : bucket === "sold"
              ? "sold"
              : `${product.quantity} in stock`;

        return (
          <div
            className={cn(
              "flex flex-col gap-3 border-b border-line-soft px-5 py-4 transition-colors hover:bg-rowwash md:items-center",
              GRID
            )}
            key={product.id}
          >
            <div className="flex min-w-0 items-center gap-3.5">
              <Link
                className="relative flex h-[60px] w-[60px] flex-none items-center justify-center overflow-hidden rounded-[10px] bg-mist"
                href={`/products/${product.id}`}
              >
                {image ? (
                  <Image alt="" className="object-cover" fill sizes="60px" src={image} />
                ) : (
                  <ImageIcon className="h-5 w-5 text-line-hover" strokeWidth={1.8} />
                )}
              </Link>
              <div className="flex min-w-0 flex-col gap-[5px]">
                <div className="flex items-center gap-2">
                  <StatusPill label={pill.label} tone={pill.tone} />
                  <span className="font-mono text-[10px] text-paper-faint">
                    {timeAgo(product.createdAt) ?? "just now"}
                  </span>
                </div>
                <Link
                  className="truncate text-[15px] font-bold tracking-[-0.015em] hover:text-lime-dark"
                  href={`/products/${product.id}`}
                >
                  {product.title}
                </Link>
              </div>
            </div>

            <div className="flex items-baseline gap-2 md:flex-col md:items-start md:gap-0.5">
              <span className="text-[16px] font-extrabold tracking-[-0.025em]">
                {formatPrice(product.price)}
              </span>
              <span className="font-mono text-[10px] text-paper-faint">{priceNote}</span>
            </div>

            <div className="flex items-center gap-2 md:block">
              <span className="font-mono text-[9.5px] uppercase tracking-[0.15em] text-ink-faint md:hidden">
                Views
              </span>
              <span className="text-[15px] font-semibold">
                {(product.viewCount ?? 0).toLocaleString()}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <Heart className="h-[13px] w-[13px] flex-none text-ink-faint" strokeWidth={2} />
              <span className="text-[15px] font-semibold">
                {(product.favoriteCount ?? 0).toLocaleString()}
              </span>
            </div>

            <div className="flex items-center gap-[7px] md:justify-end">
              <button
                className="h-8 rounded-full border-[1.5px] border-ink px-3.5 text-[12.5px] font-bold text-ink transition-colors hover:bg-line-soft"
                onClick={() => router.push(`/dashboard/listings/${product.id}/edit`)}
                type="button"
              >
                Edit
              </button>
              <button
                aria-label="Share listing"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-line transition-colors hover:border-ink"
                onClick={() => share(product.id, product.title)}
                type="button"
              >
                <Share2 className="h-3.5 w-3.5 text-ink-muted" strokeWidth={2} />
              </button>
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label="More actions"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-line transition-colors hover:border-ink"
                >
                  <MoreHorizontal className="h-3.5 w-3.5 text-ink-muted" strokeWidth={2} />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => router.push(`/products/${product.id}`)}>
                    View public listing
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => router.push(`/dashboard/listings/${product.id}/edit`)}
                  >
                    Edit listing
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-danger focus:text-danger"
                    disabled={deletingId === product.id}
                    onClick={() => onDelete(product.id)}
                  >
                    Delete listing
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        );
      })}
    </>
  );
};

export default ListingsTable;
