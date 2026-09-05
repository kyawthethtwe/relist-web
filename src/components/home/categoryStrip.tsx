"use client";
import Link from "next/link";
import { Bike, BookOpen, LayoutGrid, Shirt, Smartphone, Sofa, type LucideIcon } from "lucide-react";
import { useGetCategories } from "@/services/queries/categoryQueries";

// Slug -> icon. Anything unmapped falls back to the generic grid mark.
const ICONS: Record<string, LucideIcon> = {
  electronics: Smartphone,
  fashion: Shirt,
  clothing: Shirt,
  home: Sofa,
  "home-living": Sofa,
  furniture: Sofa,
  sports: Bike,
  books: BookOpen,
  collectibles: LayoutGrid,
};

// Shown until the API answers, so the band never collapses.
const FALLBACK = [
  { id: "electronics", slug: "electronics", name: "Electronics" },
  { id: "fashion", slug: "fashion", name: "Fashion" },
  { id: "home", slug: "home", name: "Home" },
  { id: "sports", slug: "sports", name: "Sports" },
  { id: "books", slug: "books", name: "Books" },
  { id: "collectibles", slug: "collectibles", name: "Collectibles" },
];

const CategoryStrip = () => {
  const { data } = useGetCategories();
  const categories = (data?.length ? data : FALLBACK).slice(0, 6);

  return (
    <section className="border-y border-line bg-white">
      <div className="shell flex flex-col gap-4 py-[30px] md:flex-row md:items-center md:gap-[26px]">
        <div className="flex-none font-mono text-[10.5px] uppercase leading-[1.5] tracking-[0.16em] text-ink-faint">
          Browse
          <br className="hidden md:block" /> by category
        </div>
        <div className="grid flex-1 grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((category) => {
            const Icon = ICONS[category.slug] ?? LayoutGrid;
            return (
              <Link
                key={category.id}
                href={`/products?category=${category.slug}`}
                className="flex items-center gap-[11px] rounded-xl border border-line px-[15px] py-[13px] transition-colors hover:border-ink hover:bg-paper"
              >
                <Icon className="h-[19px] w-[19px] flex-none text-ink" strokeWidth={1.7} />
                <span className="truncate text-sm font-semibold">{category.name}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default CategoryStrip;
