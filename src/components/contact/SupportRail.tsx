"use client";

import { CONTACT_CHANNELS, SUPPORT_SLA } from "@/components/contact/contact-static";
import { cn } from "@/lib/utils";
import { ArrowRight, Mail, MapPin, MessageSquare } from "lucide-react";
import Link from "next/link";

const SupportRail = ({ onOpenChat }: { onOpenChat: () => void }) => (
  <div className="flex flex-col gap-3.5 lg:sticky lg:top-[92px]">
    {/* TODO: STATIC — no support-desk integration, so presence and every SLA
        figure below are copy, not measurements. */}
    <div className="flex flex-col gap-5 rounded-[18px] bg-ink px-[26px] py-6">
      <div className="flex items-center gap-2.5">
        <span className="h-2 w-2 rounded-full bg-lime" />
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-lime">
          {SUPPORT_SLA.online ? "Support is online" : "Support is offline"}
        </span>
      </div>

      <div className="flex flex-col gap-[5px]">
        <span className="text-[34px] font-black leading-none tracking-[-0.04em] text-paper">
          {SUPPORT_SLA.medianReply}
        </span>
        <span className="text-[13.5px] text-paper-dim">{SUPPORT_SLA.medianNote}</span>
      </div>

      <div className="flex flex-col">
        {SUPPORT_SLA.rows.map((row) => (
          <div
            className="flex items-center justify-between gap-3 border-t border-ink-border py-[13px]"
            key={row.label}
          >
            <span className="text-[13.5px] text-[hsl(var(--relist-line-strong))]">{row.label}</span>
            <span
              className={cn("font-mono text-[12px]", row.fast ? "text-lime" : "text-paper-faint")}
            >
              {row.value}
            </span>
          </div>
        ))}
      </div>
    </div>

    <div className="overflow-hidden rounded-[18px] border border-line bg-white">
      <h2 className="border-b border-line-soft px-[22px] py-[18px] font-mono text-[10px] uppercase tracking-[0.16em] text-ink-faint">
        Other ways to reach us
      </h2>
      <div className="px-[22px] py-2">
        <div className="flex items-center gap-3 border-b border-line-soft py-4">
          <Mail className="h-[18px] w-[18px] flex-none text-ink" strokeWidth={1.8} />
          <div className="flex flex-1 flex-col gap-0.5">
            <a
              className="text-[14.5px] font-bold hover:text-lime-dark"
              href={`mailto:${CONTACT_CHANNELS.email}`}
            >
              {CONTACT_CHANNELS.email}
            </a>
            <span className="text-[12.5px] text-ink-meta">{CONTACT_CHANNELS.emailNote}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 border-b border-line-soft py-4">
          <MessageSquare className="h-[18px] w-[18px] flex-none text-ink" strokeWidth={1.8} />
          <button
            className="flex flex-1 flex-col gap-0.5 text-left"
            onClick={onOpenChat}
            type="button"
          >
            <span className="text-[14.5px] font-bold text-lime-dark">Live chat</span>
            <span className="text-[12.5px] text-ink-meta">{CONTACT_CHANNELS.chatHours}</span>
          </button>
          <span className="flex-none rounded-full bg-limewash px-[9px] py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-limewash-foreground">
            Open
          </span>
        </div>

        <div className="flex items-center gap-3 py-4">
          <MapPin className="h-[18px] w-[18px] flex-none text-ink" strokeWidth={1.8} />
          <div className="flex flex-1 flex-col gap-0.5">
            <span className="text-[14.5px] font-bold">{CONTACT_CHANNELS.place}</span>
            <span className="text-[12.5px] text-ink-meta">{CONTACT_CHANNELS.placeNote}</span>
          </div>
        </div>
      </div>
    </div>

    <div className="flex flex-col gap-3 rounded-[18px] bg-lime px-6 py-[22px]">
      <span className="text-[17px] font-extrabold tracking-[-0.025em]">Selling and stuck?</span>
      <p className="m-0 text-[13.5px] leading-[1.5] text-olive">
        Payout delays, label problems and listing appeals go to a separate seller queue that answers
        in under two hours.
      </p>
      <Link
        className="flex h-10 items-center gap-2 self-start rounded-full bg-ink px-[18px] text-[14px] font-bold text-paper transition-colors hover:bg-black"
        href="/dashboard/sales"
      >
        Seller support
        <ArrowRight className="h-3.5 w-3.5 text-lime" strokeWidth={2.4} />
      </Link>
    </div>
  </div>
);

export default SupportRail;
