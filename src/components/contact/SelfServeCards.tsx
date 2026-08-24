"use client";

import type { PanelKey } from "@/components/contact/contact-static";
import { ChevronRight, MessageSquare, Package, ShieldCheck, Truck } from "lucide-react";
import type { LucideIcon } from "lucide-react";

const CARDS: Array<{ key: PanelKey; icon: LucideIcon; title: string; note: string }> = [
  {
    key: "track",
    icon: Truck,
    title: "Track an order",
    note: "Live status and courier updates",
  },
  {
    key: "return",
    icon: Package,
    title: "Start a return",
    note: "Within 3 days of delivery",
  },
  {
    key: "message",
    icon: MessageSquare,
    title: "Message a seller",
    note: "Item questions get faster answers",
  },
  {
    key: "dispute",
    icon: ShieldCheck,
    title: "Open a dispute",
    note: "Item not as described or missing",
  },
];

const SelfServeCards = ({ onOpen }: { onOpen: (key: PanelKey) => void }) => (
  <section className="flex flex-col gap-3.5">
    <h2 className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink-faint">
      Fix it yourself, faster
    </h2>
    <div className="grid gap-3 sm:grid-cols-2">
      {CARDS.map((card) => (
        <button
          className="flex items-center gap-3.5 rounded-[14px] border border-line bg-white px-5 py-[18px] text-left transition-colors hover:border-ink"
          key={card.key}
          onClick={() => onOpen(card.key)}
          type="button"
        >
          <span className="flex h-[38px] w-[38px] flex-none items-center justify-center rounded-[10px] bg-wash">
            <card.icon className="h-[19px] w-[19px] text-ink" strokeWidth={1.8} />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-[15.5px] font-bold tracking-[-0.015em]">{card.title}</span>
            <span className="text-[13px] text-ink-meta">{card.note}</span>
          </span>
          <ChevronRight
            className="h-[15px] w-[15px] flex-none text-paper-faint"
            strokeWidth={2.4}
          />
        </button>
      ))}
    </div>
  </section>
);

export default SelfServeCards;
