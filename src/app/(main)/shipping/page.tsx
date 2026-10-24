import MainPadding from "@/components/theme/MainPadding";
import PageIntro from "@/components/theme/PageIntro";
import { Box, Clock3, MapPin, Truck } from "lucide-react";

// Relist is a portfolio project: delivery is a daily job in revibe-core
// (11:00 Asia/Bangkok), not a carrier, so this page describes that schedule
// instead of rates and services that don't exist.
const sections = [
  {
    title: "Delivery Schedule",
    icon: Clock3,
    items: [
      "Paid orders are dispatched at the next 11:00 (Bangkok time) after payment.",
      "Dispatched items are delivered at 11:00 the next day.",
      "Paid on Monday afternoon → dispatched Tuesday 11:00 → delivered Wednesday 11:00.",
    ],
  },
  {
    title: "Cost",
    icon: Box,
    items: [
      "Delivery is free: your order total is just the item prices.",
      "No rate tiers, and no size or weight charges.",
      "No international shipping, so no customs or import duties.",
    ],
  },
  {
    title: "Tracking & Returns",
    icon: MapPin,
    items: [
      "Each item gets a Relist Delivery tracking number when it's dispatched.",
      "Your tracking number and every stage, with dates, are shown in Purchases.",
      "Cancel until dispatch, or return within 7 days of delivery; returns are refunded at the next 11:00 run.",
    ],
  },
];

export default function Shipping() {
  return (
    <div className="min-h-screen">
      <MainPadding>
        <PageIntro
          kicker="Shipping"
          title="Shipping Information"
          description="Relist Delivery is simulated — this is a portfolio project — but every order still moves through dated stages with a tracking number."
        />
      </MainPadding>

      <MainPadding className="pb-16">
        <div className="grid gap-5 lg:grid-cols-3">
          {sections.map((section) => (
            <article
              className="rounded-3xl border border-line bg-white p-6 shadow-sm"
              key={section.title}
            >
              <div className="mb-4 inline-flex rounded-full bg-emerald-50 p-2 text-emerald-700">
                <section.icon size={18} />
              </div>
              <h2 className="text-xl font-bold text-ink">{section.title}</h2>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink-soft">
                {section.items.map((item) => (
                  <li className="flex gap-2" key={item}>
                    <span className="mt-1 inline-block h-1.5 w-1.5 rounded-full bg-slate-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="mt-8 rounded-xl border border-l-4 border-line border-l-lime bg-white p-6">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-full bg-white p-2 text-emerald-700 shadow-sm">
              <Truck size={18} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-ink">Why it&apos;s simulated</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                Relist is a portfolio project with no courier behind it. A daily job stands in for
                the carrier: it dispatches paid orders, delivers the previous day&apos;s parcels and
                completes returns, so the whole order flow can be tried end to end. Sellers never
                ship anything themselves.
              </p>
            </div>
          </div>
        </div>
      </MainPadding>
    </div>
  );
}
