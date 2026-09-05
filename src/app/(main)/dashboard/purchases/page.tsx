"use client";

import FilterChips from "@/components/dashboard/FilterChips";
import PurchaseOrderCard from "@/components/dashboard/PurchaseOrderCard";
import RenderPagination from "@/components/pagination";
import { ORDER_FILTER_OPTIONS, orderFilterToParams } from "@/lib/order-status";
import { useGetPurchases } from "@/services/queries/usePurchasesQuery";
import Link from "next/link";
import { useState } from "react";

const LIMIT = 6;

export default function PurchasesPage() {
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState("all");

  const { data, isLoading, error } = useGetPurchases({
    page,
    limit: LIMIT,
    ...orderFilterToParams(filter),
  });

  const orders = data?.data ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(Math.ceil(total / LIMIT), 1);

  const changeFilter = (next: string) => {
    setFilter(next);
    setPage(1);
  };

  if (isLoading) {
    return (
      <div className="rounded-[16px] border border-line bg-white p-16 text-center">
        <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-lime-deep border-t-transparent" />
        <p className="text-sm text-ink-muted">Loading your purchases…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-[16px] border border-danger-line bg-white p-8 text-center">
        <h2 className="text-xl font-bold text-danger">Failed to load purchases</h2>
        <p className="mt-2 text-sm text-ink-muted">Please try again in a moment.</p>
      </div>
    );
  }

  if (!orders.length && filter === "all") {
    return (
      <div className="rounded-[16px] border border-line bg-white p-12 text-center">
        <h2 className="text-[22px] font-black tracking-[-0.03em]">No purchases yet</h2>
        <p className="mx-auto mt-3 max-w-md text-[15px] text-ink-muted">
          Orders you place show up here with live delivery progress.
        </p>
        <Link
          className="mt-6 inline-flex h-11 items-center rounded-full bg-lime px-6 text-[15px] font-bold text-ink transition-colors hover:bg-lime-hover"
          href="/products"
        >
          Browse listings
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3.5">
      {/* Not in the design, but the page it replaces could filter by status and
          dropping that would be a regression — restyled to the design's chips. */}
      <FilterChips
        chips={ORDER_FILTER_OPTIONS.map((option) => ({
          value: option.value,
          label: option.value === "all" ? "All" : option.label,
        }))}
        onChange={changeFilter}
        value={filter}
      />

      <div className="overflow-hidden rounded-[16px] border border-line bg-white">
        {orders.length ? (
          orders.map((transaction) => (
            <PurchaseOrderCard key={transaction.id} transaction={transaction} />
          ))
        ) : (
          <p className="px-5 py-12 text-center text-sm text-ink-muted">
            No orders match this filter.
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-5 border-t border-line-soft px-5 py-[22px]">
          <span className="font-mono text-[11.5px] uppercase tracking-[0.1em] text-ink-faint">
            {orders.length} of {total} order{total === 1 ? "" : "s"}
          </span>
          <Link className="text-[13.5px] font-bold text-lime-dark hover:underline" href="/products">
            Keep shopping
          </Link>
        </div>
      </div>

      {totalPages > 1 && (
        <RenderPagination
          currentPage={page}
          nextPage={() => setPage((p) => Math.min(p + 1, totalPages))}
          onPageChange={setPage}
          prevPage={() => setPage((p) => Math.max(p - 1, 1))}
          totalPages={totalPages}
        />
      )}
    </div>
  );
}
