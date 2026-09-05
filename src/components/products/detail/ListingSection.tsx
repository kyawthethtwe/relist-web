import { cn } from "@/lib/utils";
import React from "react";

/** Mono kicker above a card — the design repeats this four times down the page. */
const ListingSection = ({
  title,
  action,
  className,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) => (
  <section className={cn("flex flex-col gap-4", className)}>
    <div className="flex items-baseline justify-between gap-5">
      <h2 className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink-faint">
        {title}
      </h2>
      {action}
    </div>
    {children}
  </section>
);

export default ListingSection;
