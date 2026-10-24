import { cn } from "@/lib/utils";
import { getOrderStatus } from "@/lib/order-status";
import type { Transaction } from "@/services/api/purchase";

interface StatusBadgeProps {
  status: string;
  // Optional display override; defaults to the status value itself
  label?: string;
  className?: string;
}

const statusClassMap: Record<string, string> = {
  delivered: "bg-emerald-100 text-emerald-700",
  pending: "bg-amber-100 text-amber-700",
  // Payment status "paid" and item status "processing" are the same stage
  paid: "bg-sky-100 text-sky-700",
  processing: "bg-sky-100 text-sky-700",
  unfulfilled: "bg-sky-100 text-sky-700",
  in_transit: "bg-violet-100 text-violet-700",
  shipped: "bg-violet-100 text-violet-700",
  cancelled: "bg-rose-100 text-rose-700",
  return_requested: "bg-amber-100 text-amber-700",
  returned: "bg-line text-ink-soft",
  refunded: "bg-line text-ink-soft",
  expired: "bg-orange-100 text-orange-700",
};

export default function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const normalizedStatus = status.toLowerCase();

  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize",
        statusClassMap[normalizedStatus] || "bg-line text-ink-soft",
        className
      )}
    >
      {label ?? normalizedStatus.replace(/_/g, " ")}
    </span>
  );
}

// The single order-level chip: payment state while unpaid/exited, shipping
// progress once paid. Use on list pages and order headers.
export function OrderStatusBadge({
  transaction,
  className,
}: {
  transaction: Pick<Transaction, "paymentStatus" | "fulfillmentStatus" | "fulfillment">;
  className?: string;
}) {
  const { key, label } = getOrderStatus(transaction);
  return <StatusBadge className={className} label={label} status={key} />;
}
