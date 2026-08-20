"use client";
import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

export interface Testimonial {
  id: string;
  name: string;
  meta: string;
  initials: string;
  content: string;
}

const testimonials: Testimonial[] = [
  {
    id: "1",
    name: "Elena Rodriguez",
    meta: "Seller · 34 items",
    initials: "ER",
    content:
      "Cleared out my garage in a weekend and made $400. The app wrote the listings for me — ten seconds an item.",
  },
  {
    id: "2",
    name: "Marcus Chen",
    meta: "Buyer · 12 orders",
    initials: "MC",
    content:
      "Found a vintage turntable for half of retail. Seller met me at a coffee shop, took four minutes. 10/10.",
  },
  {
    id: "3",
    name: "Sarah Jenkins",
    meta: "Seller · 61 items",
    initials: "SJ",
    content:
      "My old clothes are getting a second life instead of ending up in a landfill. That's worth more than the money.",
  },
];

const Testimonials = () => {
  // The middle slot is the featured (ink) card; the arrows rotate which quote lands there.
  const [offset, setOffset] = useState(0);
  const rotate = (step: number) =>
    setOffset((o) => (o + step + testimonials.length) % testimonials.length);
  const ordered = testimonials.map((_, i) => testimonials[(i + offset) % testimonials.length]);

  return (
    <section className="shell py-20 lg:py-[84px]">
      <div className="flex flex-col gap-6 pb-[30px] sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <div className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink-faint">
            Community
          </div>
          <h2 className="text-4xl leading-[0.95] tracking-[-0.04em] lg:text-[44px]">
            Real people, real savings.
          </h2>
        </div>
        <div className="flex flex-none items-center gap-2">
          <button
            onClick={() => rotate(-1)}
            aria-label="Previous testimonial"
            className="flex h-10 w-10 items-center justify-center rounded-full border-[1.5px] border-line-strong transition-colors hover:border-ink"
          >
            <ArrowLeft className="h-4 w-4 text-ink" strokeWidth={2.4} />
          </button>
          <button
            onClick={() => rotate(1)}
            aria-label="Next testimonial"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-ink transition-colors hover:bg-black"
          >
            <ArrowRight className="h-4 w-4 text-lime" strokeWidth={2.4} />
          </button>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {ordered.map((t, i) => {
          const featured = i === 1;
          return (
            <div
              key={t.id}
              className={`flex flex-col gap-[22px] rounded-[18px] border px-7 py-[30px] ${
                featured ? "panel-ink border-ink" : "border-line bg-white"
              }`}
            >
              <div
                aria-label="Rated 5 out of 5"
                className={`text-[13px] ${featured ? "text-lime" : "text-lime-deep"}`}
              >
                ★★★★★
              </div>
              <p className="text-pretty text-lg leading-[1.5] tracking-[-0.015em]">{t.content}</p>
              <div className="mt-auto flex items-center gap-3">
                <div
                  className={`flex h-[38px] w-[38px] items-center justify-center rounded-full text-[13px] font-extrabold ${
                    featured ? "bg-lime text-ink" : "bg-ink text-lime"
                  }`}
                >
                  {t.initials}
                </div>
                <div className="flex flex-col gap-0.5">
                  <div className="text-[14.5px] font-bold">{t.name}</div>
                  <div
                    className={`font-mono text-[10px] uppercase tracking-[0.14em] ${
                      featured ? "text-paper-faint" : "text-ink-faint"
                    }`}
                  >
                    {t.meta}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default Testimonials;
