"use client";

import { ProductSearchState } from "@/lib/product-search-state";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { useGetCategories } from "@/services/queries/categoryQueries";
import { SlidersHorizontal, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";

const DEFAULT_MIN_PRICE = 0;
const DEFAULT_MAX_PRICE = 1000;

interface FilterSidebarProps {
  state: ProductSearchState;
  onApplyFilters: (filters: {
    category?: string;
    minPrice?: number;
    maxPrice?: number;
  }) => void;
  onClearFilters: () => void;
  onClearAll: () => void;
  isOpen?: boolean;
  onClose?: () => void;
  className?: string;
}

interface FormValues {
  priceRange: number[];
  categories: string[];
}

const toSlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const FilterSidebar: React.FC<FilterSidebarProps> = ({
  state,
  onApplyFilters,
  onClearFilters,
  onClearAll,
  isOpen = true,
  onClose,
  className = "",
}) => {
  const [priceRange, setPriceRange] = useState([
    state.minPrice ?? DEFAULT_MIN_PRICE,
    state.maxPrice ?? DEFAULT_MAX_PRICE,
  ]);
  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);

  const { data: categories, isLoading } = useGetCategories();

  useEffect(() => {
    setMounted(true);
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const { control, handleSubmit, setValue } = useForm<FormValues>({
    defaultValues: {
      priceRange: [
        state.minPrice ?? DEFAULT_MIN_PRICE,
        state.maxPrice ?? DEFAULT_MAX_PRICE,
      ],
      categories: state.category ? [state.category] : [],
    },
  });

  useEffect(() => {
    const nextRange = [
      state.minPrice ?? DEFAULT_MIN_PRICE,
      state.maxPrice ?? DEFAULT_MAX_PRICE,
    ];
    setPriceRange(nextRange);
    setValue("priceRange", nextRange);
    setValue("categories", state.category ? [state.category] : []);
  }, [setValue, state.category, state.maxPrice, state.minPrice]);

  const onSubmit = (data: FormValues) => {
    const [minPrice, maxPrice] = data.priceRange;

    onApplyFilters({
      category: data.categories[0],
      minPrice: minPrice === DEFAULT_MIN_PRICE ? undefined : minPrice,
      maxPrice: maxPrice === DEFAULT_MAX_PRICE ? undefined : maxPrice,
    });

    onClose?.();
  };

  const baseClasses =
    "z-40 h-fit rounded-3xl border border-amber-100 bg-gradient-to-b from-amber-50/80 to-white p-6 shadow-lg shadow-amber-100/60";
  const desktopClasses = "hidden lg:block sticky top-24 lg:w-72 xl:w-80";
  const mobileClasses =
    "lg:hidden fixed inset-x-0 top-20 w-full transform transition-transform duration-300 ease-in-out";
  const mobileOpenClasses = "translate-x-0";
  const mobileClosedClasses = "-translate-x-full";

  const sidebarClasses = `${baseClasses} ${
    !isMobile
      ? desktopClasses
      : `${mobileClasses} ${isOpen ? mobileOpenClasses : mobileClosedClasses}`
  } ${className}`;

  if (isLoading || !mounted) {
    return (
      <aside className={`${baseClasses} ${desktopClasses} ${className}`}>
        <div className="animate-pulse">
          <div className="mb-4 h-6 rounded bg-amber-100" />
          <div className="mb-4 h-28 rounded bg-amber-100" />
          <div className="h-40 rounded bg-amber-100" />
        </div>
      </aside>
    );
  }

  if (isMobile && !isOpen) {
    return null;
  }

  return (
    <>
      {isOpen && isMobile && (
        <div className="fixed inset-0 z-30 bg-slate-900/40" onClick={onClose} />
      )}

      <aside className={sidebarClasses}>
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="rounded-full bg-white p-2 shadow-sm">
              <SlidersHorizontal size={16} />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Filters</h2>
          </div>
          {isMobile && (
            <Button className="lg:hidden" onClick={onClose} size="sm" variant="ghost">
              <X size={18} />
            </Button>
          )}
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="mb-8 rounded-2xl border border-amber-100 bg-white p-4">
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-600">
              Price Range
            </h3>
            <Controller
              control={control}
              name="priceRange"
              render={({ field }) => (
                <Slider
                  max={DEFAULT_MAX_PRICE}
                  min={DEFAULT_MIN_PRICE}
                  onValueChange={(value) => {
                    field.onChange(value);
                    setPriceRange(value);
                  }}
                  step={10}
                  value={field.value}
                />
              )}
            />
            <div className="mt-3 flex items-center justify-between text-sm font-semibold text-slate-700">
              <span>${priceRange[0]}</span>
              <span>${priceRange[1]}</span>
            </div>
          </div>

          <div className="mb-8 rounded-2xl border border-amber-100 bg-white p-4">
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-600">
              Category
            </h3>
            <div className="space-y-2">
              {categories?.map((category) => {
                const slug = category.slug || toSlug(category.name);
                return (
                  <div className="flex items-center" key={category.id}>
                    <Controller
                      control={control}
                      name="categories"
                      render={({ field }) => (
                        <Checkbox
                          checked={field.value.includes(slug)}
                          id={slug}
                          onCheckedChange={(checked) => {
                            const nextValue = checked
                              ? [slug]
                              : field.value.filter((value) => value !== slug);
                            field.onChange(nextValue);
                          }}
                        />
                      )}
                    />
                    <label className="ml-2 text-sm font-medium text-slate-700" htmlFor={slug}>
                      {category.name}
                    </label>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <Button className="h-11 w-full rounded-xl font-semibold" type="submit">
              Apply Filters
            </Button>
            <div className="grid grid-cols-2 gap-2">
              <Button
                onClick={() => {
                  setValue("categories", []);
                  setValue("priceRange", [DEFAULT_MIN_PRICE, DEFAULT_MAX_PRICE]);
                  setPriceRange([DEFAULT_MIN_PRICE, DEFAULT_MAX_PRICE]);
                  onClearFilters();
                  onClose?.();
                }}
                type="button"
                variant="outline"
              >
                Clear Filters
              </Button>
              <Button
                onClick={() => {
                  setValue("categories", []);
                  setValue("priceRange", [DEFAULT_MIN_PRICE, DEFAULT_MAX_PRICE]);
                  setPriceRange([DEFAULT_MIN_PRICE, DEFAULT_MAX_PRICE]);
                  onClearAll();
                  onClose?.();
                }}
                type="button"
                variant="ghost"
              >
                Clear All
              </Button>
            </div>
          </div>
        </form>
      </aside>
    </>
  );
};

export default FilterSidebar;
