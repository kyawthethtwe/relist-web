"use client";

import FilterChips from "@/components/dashboard/FilterChips";
import ListingsTable, {
  LISTING_SORTS,
  sortListings,
  type ListingSort,
} from "@/components/dashboard/ListingsTable";
import { bucketOf, countListingBuckets } from "@/components/dashboard/useDashboardStats";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { useDeleteProduct, useGetUserProducts } from "@/services/queries/productQueries";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

export default function ListingsPage() {
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState<ListingSort>("newest");
  const { data, isLoading, error } = useGetUserProducts();
  const { mutate: deleteProduct, isPending, variables: deletingId } = useDeleteProduct();

  const counts = useMemo(() => countListingBuckets(data), [data]);

  const rows = useMemo(() => {
    const filtered = (data ?? []).filter(
      (product) => filter === "all" || bucketOf(product.status) === filter
    );
    return sortListings(filtered, sort);
  }, [data, filter, sort]);

  const sortLabel = LISTING_SORTS.find((option) => option.value === sort)?.label ?? "Newest";

  if (isLoading) {
    return (
      <div className="rounded-[16px] border border-line bg-white p-16 text-center">
        <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-lime-deep border-t-transparent" />
        <p className="text-sm text-ink-muted">Loading your listings…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-[16px] border border-danger-line bg-white p-8 text-center">
        <h2 className="text-xl font-bold text-danger">Failed to load listings</h2>
        <p className="mt-2 text-sm text-ink-muted">Please refresh and try again.</p>
      </div>
    );
  }

  if (!data?.length) {
    return (
      <div className="rounded-[16px] border border-line bg-white p-12 text-center">
        <h2 className="text-[22px] font-black tracking-[-0.03em]">No listings yet</h2>
        <p className="mx-auto mt-3 max-w-md text-[15px] text-ink-muted">
          Add your first item and it will show up here with its views, saves and offers.
        </p>
        <Link
          className="mt-6 inline-flex h-11 items-center rounded-full bg-lime px-6 text-[15px] font-bold text-ink transition-colors hover:bg-lime-hover"
          href="/dashboard/listings/create"
        >
          Create your first listing
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[16px] border border-line bg-white">
      <div className="flex flex-wrap items-center gap-2.5 border-b border-line-soft px-5 py-3.5">
        <FilterChips
          chips={[
            { value: "all", label: "All", count: counts.all },
            { value: "active", label: "Active", count: counts.active },
            { value: "draft", label: "Draft", count: counts.draft },
            { value: "sold", label: "Sold", count: counts.sold },
          ]}
          onChange={setFilter}
          value={filter}
        />

        <DropdownMenu>
          <DropdownMenuTrigger className="ml-auto flex h-8 items-center gap-[7px] rounded-[9px] border border-line px-3 transition-colors hover:border-line-hover">
            <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-faint">
              Sort
            </span>
            <span className="text-[13px] font-semibold">{sortLabel}</span>
            <ChevronDown className="h-3 w-3" strokeWidth={2.6} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {LISTING_SORTS.map((option) => (
              <DropdownMenuItem key={option.value} onClick={() => setSort(option.value)}>
                {option.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {rows.length ? (
        <ListingsTable
          deletingId={isPending ? (deletingId as string) : undefined}
          onDelete={deleteProduct}
          products={rows}
        />
      ) : (
        <p className="px-5 py-12 text-center text-sm text-ink-muted">Nothing in this filter yet.</p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-5 px-5 py-[22px]">
        <span className="font-mono text-[11.5px] uppercase tracking-[0.1em] text-ink-faint">
          {rows.length} of {counts.all} listing{counts.all === 1 ? "" : "s"}
        </span>
        <Link
          className="text-[13.5px] font-bold text-lime-dark hover:underline"
          href="/dashboard/listings/create"
        >
          Add another listing
        </Link>
      </div>
    </div>
  );
}
