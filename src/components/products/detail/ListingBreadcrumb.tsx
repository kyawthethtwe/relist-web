"use client";

import { AlertCircle, Share2 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

/**
 * The design's crumb row: Shop / Category / Title, with Share and Report
 * pinned to the right.
 */
const ListingBreadcrumb = ({
  categoryName,
  categoryHref,
  title,
}: {
  categoryName?: string | null;
  categoryHref?: string;
  title: string;
}) => {
  const handleShare = async () => {
    const url = typeof window === "undefined" ? "" : window.location.href;

    // navigator.share is mobile-only and needs a user gesture; the clipboard
    // copy is the desktop path and the fallback when the sheet is dismissed.
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // dismissed — fall through to the copy
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy the link");
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pt-5">
      <nav
        aria-label="Breadcrumb"
        className="flex min-w-0 items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-faint"
      >
        <Link className="hover:text-ink" href="/products">
          Shop
        </Link>
        {categoryName && (
          <>
            <span aria-hidden>/</span>
            <Link className="hover:text-ink" href={categoryHref ?? "/products"}>
              {categoryName}
            </Link>
          </>
        )}
        {/* TODO: the design nests a sub-category (Fashion / Sneakers). `Category`
            has no parent/child relation, so only the one level is shown. */}
        <span aria-hidden>/</span>
        <span className="truncate text-ink" title={title}>
          {title}
        </span>
      </nav>

      <div className="flex flex-none items-center gap-3.5">
        <button
          className="flex items-center gap-1.5 text-[13px] font-semibold text-ink-muted transition-colors hover:text-ink"
          onClick={handleShare}
          type="button"
        >
          <Share2 className="h-3.5 w-3.5 text-ink-faint" strokeWidth={2.1} />
          Share
        </button>
        <button
          className="flex items-center gap-1.5 text-[13px] font-semibold text-ink-muted transition-colors hover:text-ink"
          // TODO: MOCK — there is no moderation/report endpoint. This only
          // acknowledges the click so the control isn't a dead pixel.
          onClick={() => toast.info("Reporting isn't live yet — thanks for flagging it.")}
          type="button"
        >
          <AlertCircle className="h-3.5 w-3.5 text-ink-faint" strokeWidth={2.1} />
          Report listing
        </button>
      </div>
    </div>
  );
};

export default ListingBreadcrumb;
