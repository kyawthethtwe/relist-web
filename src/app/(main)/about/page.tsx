import { ABOUT_HERO_IMAGES, ABOUT_VALUES, type AboutValueIcon } from "@/data/AboutData";
import { cn } from "@/lib/utils";
import { ArrowRight, ClipboardCheck, Lock, RotateCcw } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Relist",
  description:
    "Why Relist exists: a simpler way to buy and sell pre-loved things, with honest condition grades and secure card payments.",
};

const VALUE_ICONS: Record<AboutValueIcon, LucideIcon> = {
  payments: Lock,
  condition: ClipboardCheck,
  refund: RotateCcw,
};

const KICKER = "font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink-faint";
const SECTION_H2 =
  "m-0 text-balance text-[32px] font-black leading-[0.98] tracking-[-0.042em] md:text-[42px]";

export default function AboutPage() {
  return (
    <div className="bg-paper">
      {/* Hero */}
      <section className="shell-wide grid items-center gap-10 pb-16 pt-14 lg:grid-cols-[1.08fr_1fr] lg:gap-[60px]">
        <div className="flex flex-col items-start gap-6">
          <span className={KICKER}>About Relist</span>
          <h1 className="m-0 text-balance text-[44px] font-black leading-[0.9] tracking-[-0.05em] md:text-[68px]">
            Nothing good should sit in a cupboard.
          </h1>
          <p className="m-0 max-w-[480px] text-pretty text-[18px] leading-[1.55] text-ink-muted">
            Most homes hold things nobody uses any more. Relist exists to move them — at a fair
            price, to someone who wants them.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              className="flex h-[52px] items-center gap-2.5 rounded-full bg-ink px-[26px] text-[16px] font-bold text-paper transition-colors hover:bg-black"
              href="/products"
            >
              Browse the marketplace
              <ArrowRight className="h-4 w-4 text-lime" strokeWidth={2.4} />
            </Link>
            <Link
              className="flex h-[52px] items-center rounded-full border-[1.5px] border-ink px-6 text-[16px] font-bold text-ink transition-colors hover:bg-line-soft"
              href="/dashboard/listings/create"
            >
              Start selling
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 grid-rows-[168px_168px] gap-3">
          {ABOUT_HERO_IMAGES.map((image) => (
            <div
              className={cn(
                "relative overflow-hidden rounded-[18px] bg-mist",
                image.tall && "row-span-2"
              )}
              key={image.src}
            >
              <Image
                alt={image.alt}
                className="object-cover"
                fill
                priority={image.tall}
                sizes="(max-width: 1024px) 50vw, 320px"
                src={image.src}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Why we built it */}
      <section className="shell-wide grid items-start gap-10 pt-[76px] lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <div className="flex flex-col gap-4">
          <span className={KICKER}>Why we built it</span>
          <h2 className={SECTION_H2}>Resale was either sketchy or slow.</h2>
        </div>
        <div className="flex flex-col gap-5 pt-1.5">
          <p className="m-0 text-pretty text-[18px] leading-[1.6] text-ink-soft">
            Selling something used meant meeting a stranger in a car park with cash, or shipping to
            a buyer who could vanish and dispute the charge. Buying meant hoping the photos were
            honest.
          </p>
          <p className="m-0 text-pretty text-[18px] leading-[1.6] text-ink-soft">
            So we started with the essentials: card payments through Stripe, a condition grade every
            seller has to choose, and a full refund if a buyer cancels before the item ships. When
            buying second-hand feels safe, reuse stops being a compromise.
          </p>
        </div>
      </section>

      {/* Values — ink panel */}
      <section className="shell-wide pt-[76px]">
        <div className="flex flex-col gap-9 rounded-[24px] bg-ink px-7 py-10 md:px-14 md:py-[52px]">
          <div className="flex max-w-[520px] flex-col gap-3">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-lime">
              What we hold to
            </span>
            <h2 className={cn(SECTION_H2, "text-paper")}>Three rules we don&rsquo;t break.</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {ABOUT_VALUES.map((value) => {
              const Icon = VALUE_ICONS[value.icon];
              return (
                <div
                  className="flex flex-col gap-[15px] rounded-[18px] border border-ink-border bg-ink-raise px-[26px] pb-[30px] pt-7"
                  key={value.title}
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-[11px] bg-lime">
                    <Icon className="h-[22px] w-[22px] text-ink" strokeWidth={1.9} />
                  </span>
                  <h3 className="m-0 text-[21px] font-extrabold tracking-[-0.025em] text-paper">
                    {value.title}
                  </h3>
                  <p className="m-0 text-[15px] leading-[1.55] text-paper-dim">{value.detail}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="shell-wide pb-[90px] pt-20">
        <div className="flex flex-col items-start justify-between gap-10 rounded-[24px] border border-line bg-white px-7 py-12 md:px-14 md:py-16 lg:flex-row lg:items-center">
          <div className="flex flex-col gap-3.5">
            <h2 className="m-0 max-w-[520px] text-balance text-[34px] font-black leading-[0.94] tracking-[-0.045em] md:text-[46px]">
              So &mdash; what are you not using?
            </h2>
            <p className="m-0 text-[17px] text-ink-muted">
              List it in a few minutes and let someone else put it to use.
            </p>
          </div>
          <div className="flex flex-none flex-wrap items-center gap-3">
            <Link
              className="flex h-14 items-center gap-2.5 rounded-full bg-lime px-[30px] text-[17px] font-bold text-ink transition-colors hover:bg-lime-hover"
              href="/dashboard/listings/create"
            >
              List your first item
              <ArrowRight className="h-[17px] w-[17px]" strokeWidth={2.4} />
            </Link>
            <Link
              className="flex h-14 items-center rounded-full border-[1.5px] border-ink px-7 text-[17px] font-bold text-ink transition-colors hover:bg-line-soft"
              href="/products"
            >
              Browse first
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
