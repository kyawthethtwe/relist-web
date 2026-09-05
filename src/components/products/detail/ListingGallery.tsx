"use client";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { conditionDotClass, conditionLabel } from "@/lib/product-search-state";
import type { ProductWithImages } from "@/types/IProduct";
import { Box, Heart, Maximize2 } from "lucide-react";
import Image from "next/image";
import React from "react";
import ProductModelViewer from "../ProductModelViewer";

/** The 3D viewer is addressed as a slide so it shares the thumbnail rail. */
const MODEL_SLIDE = -1;

const ListingGallery = ({
  product,
  images,
  conditionNote,
  isFavorited,
  onToggleFavorite,
  favoritePending,
}: {
  product: ProductWithImages;
  images: string[];
  conditionNote: string;
  isFavorited: boolean;
  onToggleFavorite: () => void;
  favoritePending: boolean;
}) => {
  const [active, setActive] = React.useState(0);
  const [expanded, setExpanded] = React.useState(false);

  const hasModel = Boolean(product.modelUrl);
  const showingModel = active === MODEL_SLIDE;
  const heroImage = images[Math.min(Math.max(active, 0), images.length - 1)] ?? images[0];
  const condition = conditionLabel(product.condition);
  const showRail = images.length > 1 || hasModel;

  return (
    <div
      className={cn(
        "grid items-start gap-3.5",
        showRail
          ? "grid-cols-[62px_minmax(0,1fr)] md:grid-cols-[78px_minmax(0,1fr)]"
          : "grid-cols-1"
      )}
    >
      {showRail && (
        <div className="flex flex-col gap-2.5">
          {images.map((image, index) => (
            <button
              aria-label={`View photo ${index + 1}`}
              className={cn(
                "relative aspect-square overflow-hidden rounded-[10px] bg-mist transition-shadow",
                active === index ? "ring-2 ring-ink" : "hover:ring-2 hover:ring-line-hover"
              )}
              key={`${image}-${index}`}
              onClick={() => setActive(index)}
              type="button"
            >
              <Image alt="" className="object-cover" fill sizes="78px" src={image} />
            </button>
          ))}

          {hasModel && (
            <button
              aria-label="View the 3D model"
              className={cn(
                "flex aspect-square flex-col items-center justify-center gap-1 rounded-[10px] bg-mist transition-shadow",
                showingModel ? "ring-2 ring-ink" : "hover:ring-2 hover:ring-line-hover"
              )}
              onClick={() => setActive(MODEL_SLIDE)}
              type="button"
            >
              <Box className="h-4 w-4 text-ink" strokeWidth={1.9} />
              <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink-meta">
                3D
              </span>
            </button>
          )}
        </div>
      )}

      <div className="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-mist">
        {showingModel && product.modelUrl ? (
          <ProductModelViewer alt={product.title} src={product.modelUrl} />
        ) : (
          <Image
            alt={product.title}
            className="object-cover object-center"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 60vw"
            src={heroImage}
          />
        )}

        {/* Bounded so the chips wrap instead of sliding under the controls on the right. */}
        <div className="pointer-events-none absolute left-3.5 top-3.5 flex max-w-[calc(100%-150px)] flex-wrap gap-[7px]">
          {product.category?.name && (
            <span className="rounded-full bg-ink/[0.88] px-[11px] py-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-paper">
              {product.category.name}
            </span>
          )}
          {condition && (
            <span className="flex items-center gap-1.5 rounded-full bg-white/95 px-[11px] py-1.5">
              <span
                className={cn("h-1.5 w-1.5 rounded-full", conditionDotClass(product.condition))}
              />
              {/* TODO: MOCK — the trailing note ("worn twice" in the design) needs
                  a free-text condition field on the Product entity. */}
              <span className="whitespace-nowrap text-[11.5px] font-bold">
                {condition}
                <span className="hidden sm:inline"> &middot; {conditionNote}</span>
              </span>
            </span>
          )}
        </div>

        <div className="absolute right-3 top-3 flex gap-2">
          <button
            aria-label={isFavorited ? "Remove from wishlist" : "Save to wishlist"}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/95 transition-transform hover:scale-105 disabled:opacity-60"
            disabled={favoritePending}
            onClick={onToggleFavorite}
            type="button"
          >
            <Heart
              className={cn("h-[17px] w-[17px] text-ink", isFavorited && "fill-lime")}
              strokeWidth={1.9}
            />
          </button>
          {!showingModel && (
            <button
              className="flex h-9 items-center gap-1.5 rounded-full bg-white/95 px-[13px] transition-colors hover:bg-white"
              onClick={() => setExpanded(true)}
              type="button"
            >
              <Maximize2 className="h-[15px] w-[15px] text-ink" strokeWidth={2} />
              <span className="text-[12.5px] font-bold">Expand</span>
            </button>
          )}
        </div>

        {!showingModel && images.length > 1 && (
          <div className="pointer-events-none absolute bottom-3.5 left-3.5 rounded-full bg-ink/[0.82] px-[11px] py-1.5 font-mono text-[11px] text-paper">
            {active + 1} / {images.length}
          </div>
        )}
      </div>

      <Dialog onOpenChange={setExpanded} open={expanded}>
        <DialogContent
          className="max-w-[min(1100px,calc(100vw-3rem))] border-line bg-white p-3 sm:max-w-[min(1100px,calc(100vw-3rem))]"
          showCloseButton
        >
          <DialogTitle className="sr-only">{product.title}</DialogTitle>
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[14px] bg-mist">
            <Image
              alt={product.title}
              className="object-contain"
              fill
              sizes="90vw"
              src={heroImage}
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ListingGallery;
