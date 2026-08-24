import {
  ABOUT_HERO_IMAGES,
  ABOUT_MILESTONES,
  ABOUT_PULL_QUOTE,
  ABOUT_STATS,
  ABOUT_TEAM,
  ABOUT_VALUES,
  type AboutValueIcon,
} from "@/data/AboutData";
import { cn, initialsOf } from "@/lib/utils";
import { ArrowRight, MapPin, Recycle, ShieldCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Relist",
  description:
    "Why Relist exists: safer resale with escrow, honest condition grades and local pickup, so nothing good sits in a cupboard.",
};

const VALUE_ICONS: Record<AboutValueIcon, LucideIcon> = {
  escrow: Recycle,
  condition: ShieldCheck,
  local: MapPin,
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
            The average home holds $2,300 of things nobody uses. Relist exists to move them —
            safely, at a fair price, to someone a few miles away who wants them.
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

      {/* Stats band — full-bleed lime */}
      <section className="bg-lime">
        <div className="shell-wide grid grid-cols-2 gap-x-10 gap-y-8 py-11 lg:grid-cols-4">
          {ABOUT_STATS.map((stat, index) => (
            <div
              className={cn(
                "flex flex-col gap-[7px]",
                // The design divides the four with hairlines, but only between
                // columns that actually sit side by side at this breakpoint.
                index % 2 === 1 && "border-l border-ink/[0.18] pl-10",
                index % 4 !== 0 && "lg:border-l lg:border-ink/[0.18] lg:pl-10"
              )}
              key={stat.label}
            >
              <span className="text-[34px] font-black leading-none tracking-[-0.045em] md:text-[46px]">
                {stat.value}
                {stat.unit && (
                  <span className="text-[20px] md:text-[26px]">&thinsp;{stat.unit}</span>
                )}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-olive">
                {stat.label}
              </span>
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
            So we built the boring parts properly: verified identities, payments held in escrow
            until both sides confirm, staffed pickup points, and a condition grade the seller has to
            commit to. When the transaction is safe, reuse stops being a compromise.
          </p>
          {/* TODO: PLACEHOLDER FIGURE — see AboutData.ts. */}
          <div className="flex items-center gap-3.5 rounded-[4px_12px_12px_4px] border-l-[3px] border-lime bg-white px-5 py-[18px]">
            <span className="text-[16.5px] font-bold leading-[1.4] tracking-[-0.02em]">
              {ABOUT_PULL_QUOTE}
            </span>
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="shell-wide flex flex-col gap-[26px] pt-[72px]">
        <span className={KICKER}>How we got here</span>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ABOUT_MILESTONES.map((milestone, index) => (
            <div className="flex flex-col gap-4" key={milestone.year}>
              <span
                className={cn(
                  "h-1 rounded-full",
                  index === ABOUT_MILESTONES.length - 1 ? "bg-lime" : "bg-ink"
                )}
              />
              <div className="flex flex-col gap-2">
                <span className="font-mono text-[12px] tracking-[0.1em] text-lime-dark">
                  {milestone.year}
                </span>
                <span className="text-[18px] font-extrabold leading-[1.25] tracking-[-0.025em]">
                  {milestone.title}
                </span>
                <span className="text-[14.5px] leading-[1.5] text-ink-muted">
                  {milestone.detail}
                </span>
              </div>
            </div>
          ))}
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

      {/* Team */}
      <section className="shell-wide flex flex-col gap-[26px] pt-[76px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-2.5">
            <span className={KICKER}>Who&rsquo;s behind it</span>
            <h2 className={SECTION_H2}>Fourteen people in Bangkok.</h2>
          </div>
          {/* No careers route exists, so this goes where a prospective hire
              would actually write to. */}
          <Link
            className="flex h-[42px] flex-none items-center gap-2 rounded-full border-[1.5px] border-ink px-5 text-[14.5px] font-bold transition-colors hover:bg-line-soft"
            href="/contact"
          >
            We&rsquo;re hiring
            <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2.4} />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-[18px] lg:grid-cols-4">
          {ABOUT_TEAM.map((member) => (
            <div className="flex flex-col gap-3.5" key={member.name}>
              {/*
               * The design has portrait photographs. There are none, and a stock
               * face would put a real person's likeness behind an invented name —
               * so these are initials tiles in the brand's own idiom instead.
               */}
              <div className="flex aspect-[4/5] items-center justify-center overflow-hidden rounded-[16px] bg-ink">
                <span className="text-[44px] font-black tracking-[-0.04em] text-lime">
                  {initialsOf(member.name)}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[17px] font-extrabold tracking-[-0.025em]">
                  {member.name}
                </span>
                <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-faint">
                  {member.role}
                </span>
              </div>
            </div>
          ))}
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
              Ten seconds to list it. Someone nearby is already looking.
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
