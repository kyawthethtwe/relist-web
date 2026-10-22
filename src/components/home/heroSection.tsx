"use client";
import { CURRENCY_SYMBOL, formatMoney } from "@/lib/money";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";

const AVATARS = [
  { initials: "EM", className: "bg-ink text-lime" },
  { initials: "MC", className: "bg-lime text-ink" },
  { initials: "SJ", className: "bg-ink-soft text-paper" },
];

const HeroSection = () => {
  return (
    <section className="shell grid items-center gap-12 pb-16 pt-14 lg:grid-cols-[1.02fr_1fr] lg:gap-16">
      <div className="flex flex-col items-start gap-6 lg:gap-[26px]">
        <div className="flex items-center gap-2 rounded-full border border-line-strong bg-white py-[7px] pl-[11px] pr-[14px]">
          <span className="h-[7px] w-[7px] rounded-full bg-lime-deep" />
          <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink-muted">
            The sustainable choice
          </span>
        </div>

        <h1 className="text-balance text-5xl leading-[0.88] tracking-[-0.05em] md:text-7xl lg:text-[82px]">
          Turn clutter into {/* Lime is a field behind ink type — never a text fill. */}
          <span className="bg-lime box-decoration-clone px-1.5 pb-[3px] [margin-inline:-2px]">
            cash.
          </span>{" "}
          Find hidden gems.
        </h1>

        <p className="max-w-[470px] text-pretty text-[17.5px] leading-[1.55] text-ink-muted">
          Buy and sell pre-loved things with people near you. Verified sellers, protected payments,
          no awkward meetups in car parks.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-0.5">
          <Link
            href="/dashboard/listings/create"
            className="flex h-[54px] items-center gap-[9px] rounded-full bg-ink px-7 text-[16.5px] font-bold text-paper transition-colors hover:bg-black"
          >
            Start selling
            <ArrowRight className="h-[17px] w-[17px] text-lime" strokeWidth={2.4} />
          </Link>
          <Link
            href="/products"
            className="flex h-[54px] items-center rounded-full border-[1.5px] border-ink px-[26px] text-[16.5px] font-bold text-ink transition-colors hover:bg-line-soft"
          >
            Browse pre-loved
          </Link>
        </div>

        <div className="flex items-center gap-3.5 pt-1.5">
          <div className="flex">
            {AVATARS.map((a, i) => (
              <div
                key={a.initials}
                className={`flex h-[30px] w-[30px] items-center justify-center rounded-full border-2 border-paper text-[11.5px] font-extrabold ${a.className} ${i > 0 ? "-ml-2.5" : ""}`}
              >
                {a.initials}
              </div>
            ))}
          </div>
          <div className="font-mono text-[11.5px] uppercase tracking-[0.1em] text-ink-muted">
            600 new sellers joined today
          </div>
        </div>
      </div>

      {/* Collage: one tall well beside two stacked squares. */}
      <div className="relative">
        <div className="grid grid-cols-[1.35fr_1fr] grid-rows-[172px_172px] gap-3.5">
          <div className="relative row-span-2 overflow-hidden rounded-[20px] bg-mist">
            <Image
              src="/brand/home/hero-main.webp"
              alt="Photographing an item to list"
              fill
              priority
              sizes="(max-width: 1024px) 60vw, 380px"
              className="object-cover"
            />
          </div>
          <div className="relative overflow-hidden rounded-[20px] bg-mist">
            <Image
              src="/brand/home/hero-sneakers.webp"
              alt="Pre-loved sneakers"
              fill
              sizes="(max-width: 1024px) 40vw, 260px"
              className="object-cover"
            />
          </div>
          <div className="relative overflow-hidden rounded-[20px] bg-mist">
            <Image
              src="/brand/home/hero-camera.webp"
              alt="Film camera"
              fill
              sizes="(max-width: 1024px) 40vw, 260px"
              className="object-cover"
            />
          </div>
        </div>

        <div className="absolute right-2 top-[18px] flex items-center gap-[9px] rounded-full bg-white px-[15px] py-2.5 shadow-[0_8px_26px_rgba(27,28,33,0.13)] lg:-right-5">
          <ShieldCheck className="h-[17px] w-[17px] text-lime-deep" strokeWidth={2.2} />
          <span className="text-[13px] font-bold">Verified seller</span>
        </div>

        <div className="absolute -bottom-[18px] left-2 flex items-center gap-3 rounded-[16px] bg-ink py-3 pl-3 pr-[18px] shadow-[0_10px_30px_rgba(27,28,33,0.22)] lg:-left-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-lime text-[17px] font-black text-ink">
            {CURRENCY_SYMBOL}
          </div>
          <div className="flex flex-col gap-px">
            <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-paper-faint">
              Sold in 2 hours
            </span>
            <span className="text-[17px] font-extrabold tracking-[-0.02em] text-paper">
              +{formatMoney(125)}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
