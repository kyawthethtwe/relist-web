"use client";

import FilterChips from "@/components/dashboard/FilterChips";
import StatusPill, { type PillTone } from "@/components/dashboard/StatusPill";
import {
  flattenSaleRows,
  localDate,
  payoutStatementCsv,
  summarisePayouts,
} from "@/components/dashboard/sales-rows";
import { formatMoney } from "@/lib/money";
import { DELIVERY_RUN_TIME, RETURN_WINDOW_DAYS } from "@/lib/order-status";
import type { ItemStatus } from "@/services/api/purchase";
import { useGetMySales } from "@/services/queries/usePurchasesQuery";
import { useUserStore } from "@/services/stores/user";
import { cn } from "@/lib/utils";
import { DollarSign, ImageIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

// Built in the browser from the sales already on the page: there is no
// statement endpoint, and this page loads the seller's latest 100 orders
function downloadPayoutStatement(csv: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `relist-payout-statement-${localDate(new Date())}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

/**
 * Item lifecycle → the design's status pill and its "next step" button.
 * Relist's simulated delivery ships every paid item itself, so no stage asks
 * the seller to act and no button is the primary one any more.
 */
const ITEM_PRESENTATION: Record<
  ItemStatus,
  { label: string; tone: PillTone; cta: string; ctaPrimary: boolean }
> = {
  pending: { label: "Awaiting payment", tone: "neutral", cta: "View", ctaPrimary: false },
  processing: { label: "Processing", tone: "attention", cta: "View", ctaPrimary: false },
  shipped: { label: "In transit", tone: "positive", cta: "Track", ctaPrimary: false },
  delivered: { label: "Complete", tone: "ink", cta: "Receipt", ctaPrimary: false },
  cancelled: { label: "Cancelled", tone: "neutral", cta: "View", ctaPrimary: false },
  expired: { label: "Expired", tone: "neutral", cta: "View", ctaPrimary: false },
  return_requested: {
    label: "Return requested",
    tone: "attention",
    cta: "View",
    ctaPrimary: false,
  },
  returned: { label: "Returned", tone: "neutral", cta: "View", ctaPrimary: false },
};

// An admin refund leaves a shipped or delivered item's status as it was; the
// pill should still say the sale was reversed
const REFUNDED_PRESENTATION = {
  label: "Refunded",
  tone: "neutral" as PillTone,
  cta: "View",
  ctaPrimary: false,
};

const FILTERS = [
  { value: "all", label: "All" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "In transit" },
  { value: "delivered", label: "Complete" },
];

const GRID = "md:grid md:grid-cols-[1fr_128px_132px_148px] md:gap-4";

export default function SellerSalesPage() {
  const [filter, setFilter] = useState("all");
  const { user } = useUserStore();
  const { data, isLoading, error } = useGetMySales({ limit: 100 });

  const allRows = useMemo(() => flattenSaleRows(data?.data, user?.id), [data?.data, user?.id]);
  const payouts = useMemo(() => summarisePayouts(allRows), [allRows]);
  const rows = useMemo(
    () =>
      allRows
        .filter((row) => filter === "all" || row.item.status === filter)
        .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)),
    [allRows, filter]
  );

  if (isLoading) {
    return (
      <div className="rounded-[16px] border border-line bg-white p-16 text-center">
        <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-lime-deep border-t-transparent" />
        <p className="text-sm text-ink-muted">Loading your sales…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-[16px] border border-danger-line bg-white p-8 text-center">
        <h2 className="text-xl font-bold text-danger">Failed to load sales</h2>
        <p className="mt-2 text-sm text-ink-muted">Please refresh and try again.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-center justify-between gap-5 rounded-[16px] bg-ink px-6 py-5">
        <div className="flex items-center gap-3.5">
          <span className="flex h-[42px] w-[42px] flex-none items-center justify-center rounded-[11px] bg-lime">
            <DollarSign className="h-[21px] w-[21px] text-ink" strokeWidth={2} />
          </span>
          <div className="flex flex-col gap-0.5">
            <span className="text-[13px] text-paper-dim">Paid out · simulated</span>
            <span className="text-[26px] font-black leading-none tracking-[-0.035em] text-paper">
              {formatMoney(payouts.paidOut)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          {(
            [
              ["Pending payout", payouts.pending],
              ["Awaiting delivery", payouts.awaitingDelivery],
            ] as const
          ).map(([label, amount]) => (
            <div className="flex flex-col gap-0.5 text-right" key={label}>
              <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-paper-faint">
                {label}
              </span>
              <span className="text-[17px] font-extrabold text-paper">{formatMoney(amount)}</span>
            </div>
          ))}
          {/* No Withdraw button: payouts are simulated, so there is nothing
              to withdraw. */}
          <span className="max-w-[220px] text-[12.5px] leading-[1.4] text-paper-dim">
            Released at the {DELIVERY_RUN_TIME} run once the {RETURN_WINDOW_DAYS}-day return window
            closes. No money is actually transferred.
          </span>
        </div>
      </div>

      {allRows.length === 0 ? (
        <div className="rounded-[16px] border border-line bg-white p-12 text-center">
          <h2 className="text-[22px] font-black tracking-[-0.03em]">No sales yet</h2>
          <p className="mx-auto mt-3 max-w-md text-[15px] text-ink-muted">
            Once a buyer checks out, the item and its payout land here.
          </p>
          <Link
            className="mt-6 inline-flex h-11 items-center rounded-full bg-lime px-6 text-[15px] font-bold text-ink transition-colors hover:bg-lime-hover"
            href="/dashboard/listings/create"
          >
            Create a listing
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-[16px] border border-line bg-white">
          <div className="border-b border-line-soft px-5 py-3.5">
            <FilterChips
              chips={FILTERS.map((f) => ({
                ...f,
                count:
                  f.value === "all"
                    ? allRows.length
                    : allRows.filter((row) => row.item.status === f.value).length,
              }))}
              onChange={setFilter}
              value={filter}
            />
          </div>

          <div className={cn("hidden border-b border-line-soft bg-rowwash px-5 py-3", GRID)}>
            {["Sold item", "Payout", "Status"].map((label) => (
              <span
                className="font-mono text-[9.5px] uppercase tracking-[0.15em] text-ink-faint"
                key={label}
              >
                {label}
              </span>
            ))}
            <span className="text-right font-mono text-[9.5px] uppercase tracking-[0.15em] text-ink-faint">
              Next step
            </span>
          </div>

          {rows.length ? (
            rows.map(({ item, transactionId, buyerName }) => {
              const presentation =
                item.refundedAt && item.status !== "cancelled" && item.status !== "returned"
                  ? REFUNDED_PRESENTATION
                  : ITEM_PRESENTATION[item.status];
              const image =
                item.product?.images?.find((img) => img.isMain)?.url ??
                item.product?.images?.[0]?.url;

              return (
                <div
                  className={cn(
                    "flex flex-col gap-3 border-b border-line-soft px-5 py-4 transition-colors last:border-b-0 hover:bg-rowwash md:items-center",
                    GRID
                  )}
                  key={item.id}
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span className="relative flex h-[54px] w-[54px] flex-none items-center justify-center overflow-hidden rounded-[9px] bg-mist">
                      {image ? (
                        <Image alt="" className="object-cover" fill sizes="54px" src={image} />
                      ) : (
                        <ImageIcon
                          className="h-[19px] w-[19px] text-line-hover"
                          strokeWidth={1.8}
                        />
                      )}
                    </span>
                    <div className="flex min-w-0 flex-col gap-1">
                      <span className="truncate text-[15px] font-bold tracking-[-0.015em]">
                        {item.product?.title ?? "Item"}
                        {item.quantity > 1 && (
                          <span className="font-semibold text-ink-meta"> × {item.quantity}</span>
                        )}
                      </span>
                      <span className="truncate text-[12.5px] text-ink-meta">to {buyerName}</span>
                    </div>
                  </div>

                  <div className="flex items-baseline gap-2 md:flex-col md:items-start md:gap-0.5">
                    <span className="text-[16px] font-extrabold tracking-[-0.025em]">
                      {formatMoney(Number(item.sellerPayout ?? 0))}
                    </span>
                    <span className="font-mono text-[10px] text-paper-faint">
                      after {formatMoney(Number(item.commissionAmount ?? 0))} fee
                    </span>
                  </div>

                  <StatusPill
                    className="self-start"
                    label={presentation.label}
                    tone={presentation.tone}
                    withDot={false}
                  />

                  <div className="flex md:justify-end">
                    <Link
                      className={cn(
                        "flex h-[34px] items-center rounded-full px-[15px] text-[12.5px] font-bold transition-colors",
                        presentation.ctaPrimary
                          ? "bg-lime text-ink hover:bg-lime-hover"
                          : "bg-wash text-ink hover:bg-line-soft"
                      )}
                      href={`/dashboard/sales/${transactionId}`}
                    >
                      {presentation.cta}
                    </Link>
                  </div>
                </div>
              );
            })
          ) : (
            <p className="px-5 py-12 text-center text-sm text-ink-muted">
              Nothing in this filter yet.
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-5 px-5 py-[22px]">
            <span className="font-mono text-[11.5px] uppercase tracking-[0.1em] text-ink-faint">
              {rows.length} of {allRows.length} sale{allRows.length === 1 ? "" : "s"}
            </span>
            <button
              className="text-[13.5px] font-bold text-lime-dark hover:underline disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:no-underline"
              disabled={!allRows.length}
              onClick={() => downloadPayoutStatement(payoutStatementCsv(allRows))}
              type="button"
            >
              Download payout statement (CSV)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
