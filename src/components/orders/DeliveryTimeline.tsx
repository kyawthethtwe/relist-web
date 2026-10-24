import { formatMoney } from "@/lib/money";
import {
  DELIVERY_RUN_TIME,
  DELIVERY_RUN_ZONE,
  itemRefundAmountOf,
  payoutReleaseOf,
  payoutStateOf,
  RETURN_WINDOW_DAYS,
} from "@/lib/order-status";
import { cn } from "@/lib/utils";
import type { TransactionItem } from "@/services/api/purchase";
import type React from "react";

type StepState = "done" | "current" | "upcoming";

interface Step {
  label: string;
  state: StepState;
  date?: string | null;
  detail?: React.ReactNode;
}

const formatDateTime = (value: string | Date) =>
  new Date(value).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });

const nextRun = `the next ${DELIVERY_RUN_TIME} run`;

// Where each status sits on the rail; a return carries on past delivery
const STAGE: Partial<Record<TransactionItem["status"], number>> = {
  processing: 0,
  shipped: 1,
  delivered: 2,
  return_requested: 3,
  returned: 4,
};

const stateAt = (index: number, stage: number, finished: boolean): StepState =>
  index < stage || (index === stage && finished)
    ? "done"
    : index === stage
      ? "current"
      : "upcoming";

/**
 * The stages of one item, from the timestamps revibe-core's simulated delivery
 * run stamps: processing (paid) → shipped with a generated tracking number →
 * delivered, then optionally return requested → returned. With `showPayout`,
 * an item that earns its seller a payout ends on the (simulated) payout
 * instead. Null for items that never entered delivery (unpaid, expired,
 * cancelled).
 */
function buildSteps(
  item: TransactionItem,
  paidAt: string | null,
  showPayout: boolean
): Step[] | null {
  const stage = STAGE[item.status];
  if (stage === undefined) return null;

  // Delivered is an end state unless a return follows; "returned" always is
  const finished = item.status === "delivered" || item.status === "returned";
  const tracking = item.trackingNumber && (
    <>
      {item.shippingMethod ?? "Relist Delivery"} ·{" "}
      <span className="font-mono text-ink">{item.trackingNumber}</span>
    </>
  );

  const steps: Step[] = [
    {
      label: "Processing",
      state: stateAt(0, stage, false),
      date: paidAt,
      detail: item.status === "processing" ? `Ships at ${nextRun} (${DELIVERY_RUN_ZONE}).` : null,
    },
    {
      label: "Shipped",
      state: stateAt(1, stage, false),
      date: item.shippedAt,
      detail:
        item.status === "shipped" ? (
          <>
            {tracking}
            {tracking && <br />}
            Arrives at {nextRun}.
          </>
        ) : (
          tracking
        ),
    },
    {
      label: "Delivered",
      state: stateAt(2, stage, finished),
      date: item.deliveredAt,
    },
  ];

  if (item.status === "return_requested" || item.status === "returned") {
    const reason = item.returnReason && <>&ldquo;{item.returnReason}&rdquo;</>;
    steps.push(
      {
        label: "Return requested",
        state: stateAt(3, stage, false),
        date: item.returnRequestedAt,
        detail:
          item.status === "return_requested" ? (
            <>
              {reason}
              {reason && <br />}
              Refunded at {nextRun}.
            </>
          ) : (
            reason
          ),
      },
      {
        label:
          item.status === "returned"
            ? `Returned · refunded ${formatMoney(itemRefundAmountOf(item))}`
            : "Returned",
        state: stateAt(4, stage, finished),
        date: item.refundedAt,
      }
    );
  }

  if (showPayout && payoutStateOf(item) !== "none") {
    const amount = formatMoney(item.sellerPayout);
    const release = payoutReleaseOf(item);
    steps.push(
      item.paidOutAt
        ? {
            label: `Paid out ${amount}`,
            state: "done",
            date: item.paidOutAt,
            detail: "Simulated: no money is actually transferred.",
          }
        : {
            label: `Payout of ${amount}`,
            state: "upcoming",
            detail: release
              ? `Released at the ${DELIVERY_RUN_TIME} run after ${formatDateTime(release)}.`
              : `Released at the first ${DELIVERY_RUN_TIME} run ${RETURN_WINDOW_DAYS} days after delivery.`,
          }
    );
  }

  return steps;
}

/**
 * Vertical progress rail for one item, read-only. Used by the buyer's, the
 * seller's and the admin's order pages; only the last two pass `showPayout`,
 * since the seller's payout is none of the buyer's business.
 */
export default function DeliveryTimeline({
  item,
  paidAt,
  showPayout = false,
  className,
}: {
  item: TransactionItem;
  paidAt: string | null;
  showPayout?: boolean;
  className?: string;
}) {
  const steps = buildSteps(item, paidAt, showPayout);
  if (!steps) return null;

  return (
    <ol aria-label="Delivery progress" className={cn("m-0 flex list-none flex-col p-0", className)}>
      {steps.map((step, index) => {
        const reached = step.state !== "upcoming";
        const last = index === steps.length - 1;
        return (
          <li
            aria-current={step.state === "current" ? "step" : undefined}
            className="relative flex gap-3 pb-3.5 last:pb-0"
            key={step.label}
          >
            {/* The rail between dots: lime once the next stage is reached */}
            {!last && (
              <span
                aria-hidden
                className={cn(
                  "absolute left-[8px] top-[20px] h-[calc(100%-22px)] w-0.5 rounded-full",
                  steps[index + 1].state !== "upcoming" ? "bg-lime" : "bg-line-track"
                )}
              />
            )}
            <span
              aria-hidden
              className={cn(
                "mt-0.5 flex h-[18px] w-[18px] flex-none items-center justify-center rounded-full",
                reached ? "bg-lime" : "bg-line-track",
                step.state === "current" && "ring-2 ring-lime/40 ring-offset-1"
              )}
            >
              <span
                className={cn("h-1.5 w-1.5 rounded-full", reached ? "bg-ink" : "bg-line-hover")}
              />
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <span
                className={cn("text-[13.5px] font-bold", reached ? "text-ink" : "text-ink-meta")}
              >
                {step.label}
                {step.state === "current" && <span className="sr-only"> (current stage)</span>}
              </span>
              {reached && step.date && (
                <span className="text-[12.5px] text-ink-meta">{formatDateTime(step.date)}</span>
              )}
              {step.detail && (
                <span className="break-words text-[12.5px] leading-[1.45] text-ink-soft">
                  {step.detail}
                </span>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
