import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

const statusClassMap: Record<string, string> = {
  completed: "bg-emerald-100 text-emerald-700",
  delivered: "bg-emerald-100 text-emerald-700",
  pending: "bg-amber-100 text-amber-700",
  paid: "bg-sky-100 text-sky-700",
  processing: "bg-sky-100 text-sky-700",
  shipping: "bg-violet-100 text-violet-700",
  shipped: "bg-violet-100 text-violet-700",
  cancelled: "bg-rose-100 text-rose-700",
  refunded: "bg-slate-200 text-slate-700",
  expired: "bg-orange-100 text-orange-700",
};

export default function StatusBadge({ status, className }: StatusBadgeProps) {
  const normalizedStatus = status.toLowerCase();

  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize",
        statusClassMap[normalizedStatus] || "bg-slate-200 text-slate-700",
        className
      )}
    >
      {normalizedStatus}
    </span>
  );
}
