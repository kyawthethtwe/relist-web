"use client";

import Link from "next/link";
import MainPadding from "../theme/MainPadding";
import PageIntro from "../theme/PageIntro";

export default function PolicyHero() {
  return (
    <section className="pt-2">
      <MainPadding>
        <PageIntro
          kicker="Policy Center"
          title="Rules that keep ReVibe fair and safe."
          description="Review terms, privacy, refunds, and shipping standards. These policies help buyers and sellers transact with confidence."
          actions={
            <div className="flex flex-wrap gap-2">
              <Link
                className="inline-flex h-9 items-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50"
                href="/policy?tab=terms"
              >
                Terms
              </Link>
              <Link
                className="inline-flex h-9 items-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50"
                href="/policy?tab=privacy"
              >
                Privacy
              </Link>
              <Link
                className="inline-flex h-9 items-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50"
                href="/policy?tab=refunds"
              >
                Refunds
              </Link>
              <Link
                className="inline-flex h-9 items-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50"
                href="/policy?tab=shipping"
              >
                Shipping
              </Link>
            </div>
          }
        />
      </MainPadding>
    </section>
  );
}
