import { cn } from "@/lib/utils";
import type { StatCard } from "@/components/dashboard/useDashboardStats";

const DashboardStats = ({ cards }: { cards: StatCard[] }) => (
  <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
    {cards.map((card) => (
      <div
        className="flex flex-col gap-2.5 rounded-[14px] border border-line bg-white px-5 py-[18px]"
        key={card.label}
      >
        <span className="font-mono text-[9.5px] uppercase tracking-[0.15em] text-ink-faint">
          {card.label}
        </span>
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="text-[28px] font-black leading-none tracking-[-0.04em]">
            {card.value}
          </span>
          {card.delta && (
            <span
              className={cn(
                "font-mono text-[11px]",
                card.deltaTone === "positive" ? "text-lime-dark" : "text-ink-faint"
              )}
            >
              {card.delta}
            </span>
          )}
        </div>
        {card.note && <span className="text-[12.5px] text-ink-meta">{card.note}</span>}
      </div>
    ))}
  </div>
);

export default DashboardStats;
