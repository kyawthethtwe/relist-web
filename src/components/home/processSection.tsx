"use client";
import { useState } from "react";
import {
  Camera,
  ClipboardCheck,
  DollarSign,
  Package,
  Search,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

type Step = { icon: LucideIcon; title: string; description: string };

// Each step describes what the product actually does today: no auto-filled
// listings, offers, messaging, prepaid labels, pickup points or escrow, and
// delivery is a simulated daily run rather than a real courier.
const STEPS: Record<"seller" | "buyer", Step[]> = {
  seller: [
    {
      icon: Camera,
      title: "Snap a photo",
      description:
        "Add a few photos, a title and the item's condition. Your listing goes live straight away.",
    },
    {
      icon: DollarSign,
      title: "Name your price",
      description:
        "You set the price. Relist keeps a 5% commission when it sells — no listing fees.",
    },
    {
      icon: Package,
      title: "We deliver it",
      description:
        "Nothing to post. Relist Delivery (simulated on this demo) dispatches it at the next 11:00 after payment.",
    },
  ],
  buyer: [
    {
      icon: Search,
      title: "Search & filter",
      description: "Find what you want by category, price, condition or location — not by luck.",
    },
    {
      icon: ClipboardCheck,
      title: "Check the details",
      description: "Photos, condition grade and the seller's own description, all on one page.",
    },
    {
      icon: ShieldCheck,
      title: "Pay securely",
      description:
        "Pay by card through Stripe. Cancel before dispatch, or return within 7 days of delivery, for a full refund.",
    },
  ],
};

const ProcessSection = () => {
  const [audience, setAudience] = useState<"seller" | "buyer">("seller");

  return (
    <section id="how-it-works" className="panel-ink mt-[84px]">
      <div className="shell py-[76px]">
        <div className="flex flex-col gap-8 pb-11 md:flex-row md:items-end md:justify-between md:gap-10">
          <div className="flex max-w-[560px] flex-col gap-3">
            <div className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-lime">
              How it works
            </div>
            <h2 className="text-4xl leading-[0.95] tracking-[-0.04em] lg:text-[46px]">
              {audience === "seller"
                ? "Three steps from shelf to sold."
                : "Three steps from browse to box."}
            </h2>
          </div>

          <div className="flex flex-none gap-1.5 self-start rounded-full bg-ink-raise2 p-[5px] md:self-auto">
            {(["seller", "buyer"] as const).map((key) => (
              <button
                key={key}
                onClick={() => setAudience(key)}
                aria-pressed={audience === key}
                className={`flex h-[38px] items-center rounded-full px-[22px] text-[14.5px] transition-colors ${
                  audience === key
                    ? "bg-lime font-bold text-ink"
                    : "font-semibold text-paper-faint hover:text-paper"
                }`}
              >
                {key === "seller" ? "For sellers" : "For buyers"}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {STEPS[audience].map((step, i) => (
            <div
              key={step.title}
              className="relative flex flex-col gap-4 overflow-hidden rounded-[18px] border border-ink-border bg-ink-raise px-7 pb-8 pt-[30px]"
            >
              <div className="absolute right-[22px] top-3.5 font-mono text-[62px] leading-none text-ink-border">
                {String(i + 1).padStart(2, "0")}
              </div>
              <div className="flex h-[46px] w-[46px] items-center justify-center rounded-xl bg-lime">
                <step.icon className="h-[23px] w-[23px] text-ink" strokeWidth={1.9} />
              </div>
              <div className="relative flex flex-col gap-2">
                <h3 className="text-[22px] font-extrabold tracking-[-0.025em]">{step.title}</h3>
                <p className="text-[15px] leading-[1.55] text-paper-dim">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProcessSection;
