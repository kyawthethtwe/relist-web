"use client";

import StatusPill, { type PillTone } from "@/components/dashboard/StatusPill";
import { formatMoney } from "@/lib/money";
import { DELIVERY_RUN_TIME, getOrderStatus, isPaymentWindowOpen } from "@/lib/order-status";
import { cn } from "@/lib/utils";
import type { Transaction } from "@/services/api/purchase";
import { ImageIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

/** "19 Aug" — the compact form the design's progress rail uses. */
const shortDate = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : null;

const STATUS_TONE: Record<string, PillTone> = {
  pending: "attention",
  unfulfilled: "attention",
  in_transit: "positive",
  delivered: "ink",
  paid: "positive",
  cancelled: "neutral",
  expired: "neutral",
  refunded: "neutral",
};

interface Step {
  label: string;
  when: string;
  done: boolean;
}

/**
 * The design draws a fixed four-stage rail. These four are the stages the
 * backend actually records — payment on the transaction, shipping and delivery
 * timestamps on the items — rather than the design's literal
 * "Paid / Packed / In transit / Delivered", since nothing tracks packing.
 */
function buildSteps(transaction: Transaction): Step[] {
  const isPaid = transaction.paymentStatus === "paid";
  const { fulfillment, fulfillmentStatus, items } = transaction;
  const moving = (fulfillment?.shipped ?? 0) + (fulfillment?.delivered ?? 0);

  const shippedAt = items
    .map((item) => item.shippedAt)
    .filter(Boolean)
    .sort()[0];
  const deliveredAt = items
    .map((item) => item.deliveredAt)
    .filter(Boolean)
    .sort()
    .at(-1);

  return [
    { label: "Ordered", when: shortDate(transaction.createdAt) ?? "—", done: true },
    { label: "Paid", when: isPaid ? "Confirmed" : "Awaiting payment", done: isPaid },
    {
      label: "In transit",
      // Paid and waiting: the simulated delivery run dispatches it next
      when:
        shortDate(shippedAt) ??
        (moving > 0 ? "On the way" : isPaid ? `Ships at ${DELIVERY_RUN_TIME}` : "Not yet"),
      done: moving > 0,
    },
    {
      label: "Delivered",
      when: shortDate(deliveredAt) ?? "Pending",
      done: fulfillmentStatus === "delivered",
    },
  ];
}

const PurchaseOrderCard = ({ transaction }: { transaction: Transaction }) => {
  const status = getOrderStatus(transaction);
  const firstItem = transaction.items[0];
  const extraItems = transaction.items.length - 1;
  const image =
    firstItem?.product?.images?.find((img) => img.isMain)?.url ??
    firstItem?.product?.images?.[0]?.url;

  const sellers = new Set(transaction.items.map((item) => item.seller?.name).filter(Boolean));
  const sellerLine =
    sellers.size > 1
      ? `from ${sellers.size} sellers`
      : `from ${[...sellers][0] ?? "a Relist seller"}`;

  // Money-exit states never entered fulfilment, so the rail would be all-grey noise.
  const isClosed = ["cancelled", "expired", "refunded"].includes(transaction.paymentStatus);
  const steps = isClosed ? [] : buildSteps(transaction);

  return (
    <div className="flex flex-col gap-4 border-b border-line-soft p-5 last:border-b-0">
      <div className="flex flex-wrap items-center gap-3.5">
        <span className="relative flex h-16 w-16 flex-none items-center justify-center overflow-hidden rounded-[10px] bg-mist">
          {image ? (
            <Image alt="" className="object-cover" fill sizes="64px" src={image} />
          ) : (
            <ImageIcon className="h-[21px] w-[21px] text-line-hover" strokeWidth={1.8} />
          )}
        </span>

        <div className="flex min-w-0 flex-1 flex-col gap-[5px]">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
              #RL-{transaction.id.replace(/-/g, "").slice(0, 6).toUpperCase()}
            </span>
            <StatusPill
              label={status.label}
              tone={STATUS_TONE[status.key] ?? "neutral"}
              withDot={false}
            />
          </div>
          <span className="truncate text-[16.5px] font-bold tracking-[-0.02em]">
            {firstItem?.product?.title ?? "Order"}
            {extraItems > 0 && (
              <span className="font-semibold text-ink-meta"> + {extraItems} more</span>
            )}
          </span>
          <span className="text-[13px] text-ink-meta">{sellerLine}</span>
        </div>

        <div className="flex flex-none flex-col items-end gap-2">
          <span className="text-[22px] font-extrabold tracking-[-0.03em]">
            {formatMoney(transaction.totalAmount)}
          </span>
          <Link
            className="flex h-8 items-center rounded-full border-[1.5px] border-ink px-3.5 text-[12.5px] font-bold text-ink transition-colors hover:bg-line-soft"
            href={`/dashboard/purchases/${transaction.id}`}
          >
            {/* The detail page is where an unpaid order is paid or cancelled */}
            {isPaymentWindowOpen(transaction)
              ? "Complete payment"
              : status.key === "delivered"
                ? "View receipt"
                : "Track order"}
          </Link>
        </div>
      </div>

      {isClosed ? (
        <p className="m-0 rounded-[11px] bg-rowwash px-4 py-3.5 text-[13px] text-ink-meta">
          This order ended as <strong className="font-bold text-ink">{status.label}</strong>
          {transaction.cancellationReason ? ` — ${transaction.cancellationReason}` : "."}
        </p>
      ) : (
        <div className="flex flex-wrap gap-4 rounded-[11px] bg-rowwash px-4 py-3.5">
          {steps.map((step) => (
            <div className="flex flex-1 basis-[130px] items-center gap-2.5" key={step.label}>
              <span
                className={cn(
                  "flex h-[18px] w-[18px] flex-none items-center justify-center rounded-full",
                  step.done ? "bg-lime" : "bg-line-track"
                )}
              >
                <span
                  className={cn("h-1.5 w-1.5 rounded-full", step.done ? "bg-ink" : "bg-line-hover")}
                />
              </span>
              <div className="flex min-w-0 flex-col">
                <span
                  className={cn(
                    "text-[12.5px] font-bold",
                    step.done ? "text-ink" : "text-paper-faint"
                  )}
                >
                  {step.label}
                </span>
                <span className="font-mono text-[9.5px] text-paper-faint">{step.when}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PurchaseOrderCard;
