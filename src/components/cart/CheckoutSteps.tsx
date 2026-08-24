"use client";

import { cn } from "@/lib/utils";
import Link from "next/link";

type Step = "cart" | "checkout" | "confirmation";

const ORDER: Step[] = ["cart", "checkout", "confirmation"];

const LABELS: Record<Step, string> = {
  cart: "Cart",
  checkout: "Checkout",
  confirmation: "Confirmation",
};

const HREFS: Partial<Record<Step, string>> = {
  cart: "/cart",
  checkout: "/checkout",
};

/** The design's 1 — 2 — 3 rail above the cart and checkout columns. */
const CheckoutSteps = ({ current }: { current: Step }) => {
  const currentIndex = ORDER.indexOf(current);

  return (
    <nav aria-label="Checkout progress" className="flex flex-wrap items-center gap-3.5 pt-[30px]">
      {ORDER.map((step, index) => {
        const isCurrent = index === currentIndex;
        const isDone = index < currentIndex;
        const href = HREFS[step];

        const content = (
          <span className="flex items-center gap-2.5">
            <span
              className={cn(
                "flex h-6 w-6 items-center justify-center rounded-full font-mono text-[11px]",
                isCurrent && "bg-ink text-lime",
                isDone && "bg-lime text-ink",
                !isCurrent && !isDone && "bg-line-track text-paper-faint"
              )}
            >
              {index + 1}
            </span>
            <span
              className={cn(
                "text-[14.5px]",
                isCurrent || isDone ? "font-bold text-ink" : "font-semibold text-paper-faint"
              )}
            >
              {LABELS[step]}
            </span>
          </span>
        );

        return (
          <div className="flex items-center gap-3.5" key={step}>
            {index > 0 && <span className="h-[1.5px] w-11 bg-line-strong" />}
            {/* Only steps already reached are navigable. */}
            {href && isDone ? (
              <Link className="transition-opacity hover:opacity-70" href={href}>
                {content}
              </Link>
            ) : (
              content
            )}
          </div>
        );
      })}
    </nav>
  );
};

export default CheckoutSteps;
