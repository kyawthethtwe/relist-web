import MainPadding from "@/components/theme/MainPadding";
import PageIntro from "@/components/theme/PageIntro";
import { Box, Clock3, Leaf, MapPin } from "lucide-react";

const sections = [
  {
    title: "Shipping Options",
    icon: Clock3,
    items: [
      "Standard shipping: 5-7 business days with recyclable packaging.",
      "Express shipping: 2-3 business days with optimized route carriers.",
      "Local pickup: meet-up or pickup hub options to reduce delivery emissions.",
    ],
  },
  {
    title: "Rates & Thresholds",
    icon: Box,
    items: [
      "Rates are calculated from package size, weight, and travel distance.",
      "Free standard shipping is available for eligible orders over $50.",
      "Final shipping cost is shown before payment confirmation.",
    ],
  },
  {
    title: "Tracking & Delivery",
    icon: MapPin,
    items: [
      "A tracking number is sent by email once the parcel is dispatched.",
      "Buyers can track status directly from their purchases page.",
      "If delivery is delayed, contact support from the order detail page.",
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
          description="Fast, transparent, and eco-aware delivery for every marketplace order."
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
              <Leaf size={18} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-ink">Sustainability First</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                Relist prioritizes lower-impact logistics through recyclable materials, smart
                batching, and local transaction encouragement.
              </p>
            </div>
          </div>
        </div>
      </MainPadding>
    </div>
  );
}
