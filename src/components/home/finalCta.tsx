import Link from "next/link";
import { ArrowRight } from "lucide-react";

const FinalCta = () => {
  return (
    <section className="shell pb-20 lg:pb-[84px]">
      <div className="flex flex-col gap-10 rounded-[24px] bg-ink px-8 py-14 lg:flex-row lg:items-center lg:justify-between lg:gap-12 lg:px-14 lg:py-[68px]">
        <div className="flex flex-col gap-3.5">
          <h2 className="max-w-[520px] text-4xl leading-[0.92] tracking-[-0.045em] text-paper lg:text-[52px]">
            What are you not using?
          </h2>
          <p className="text-[17px] text-paper-dim">
            List it in a few minutes and let someone else put it to use.
          </p>
        </div>
        <div className="flex flex-none flex-wrap items-center gap-3">
          <Link
            href="/dashboard/listings/create"
            className="flex h-14 items-center gap-[9px] rounded-full bg-lime px-[30px] text-[17px] font-bold text-ink transition-colors hover:bg-lime-hover"
          >
            List your first item
            <ArrowRight className="h-[17px] w-[17px]" strokeWidth={2.4} />
          </Link>
          <Link
            href="/products"
            className="flex h-14 items-center rounded-full border-[1.5px] border-ink-muted px-7 text-[17px] font-bold text-paper transition-colors hover:border-paper"
          >
            Browse first
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FinalCta;
