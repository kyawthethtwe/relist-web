import MainPadding from "@/components/theme/MainPadding";
import PageIntro from "@/components/theme/PageIntro";
import { Button } from "@/components/ui/button";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Leaf, ShieldCheck, Sparkles, Users } from "lucide-react";

export const metadata: Metadata = {
  title: "About ReVibe",
  description:
    "Learn how ReVibe helps buyers and sellers extend product life through a safer circular marketplace.",
};

const highlights = [
  {
    label: "Verified Community Members",
    value: "10,000+",
  },
  {
    label: "Products Reused Through ReVibe",
    value: "120K+",
  },
  {
    label: "Average Buyer Savings",
    value: "45%",
  },
];

const principles = [
  {
    icon: Leaf,
    title: "Sustainability by Default",
    description:
      "Every listing extends product lifespan and reduces the need for new manufacturing.",
  },
  {
    icon: ShieldCheck,
    title: "Trust Through Transparency",
    description:
      "Clear listing details, secured payments, and support-first dispute handling build confidence.",
  },
  {
    icon: Users,
    title: "Community-Led Growth",
    description:
      "We design for both buyers and sellers so local circular commerce can scale responsibly.",
  },
];

const milestones = [
  {
    year: "2022",
    detail: "ReVibe launched as a local exchange network for pre-loved essentials.",
  },
  {
    year: "2024",
    detail: "Expanded into multi-category listings with safer checkout and account verification.",
  },
  {
    year: "2026",
    detail:
      "Focused on quality discovery, smarter filtering, and design consistency across the platform.",
  },
];

export default function AboutPage() {
  return (
    <div className="pb-16">
      <MainPadding>
        <PageIntro
          kicker="About ReVibe"
          title="A better marketplace for second-life products."
          description="ReVibe connects conscious buyers and practical sellers in one modern, secure marketplace that makes reuse simple."
        />
      </MainPadding>

      <MainPadding className="grid gap-4 md:grid-cols-3">
        {highlights.map((highlight) => (
          <article key={highlight.label} className="page-card p-6">
            <p className="page-kicker mb-2">{highlight.label}</p>
            <p className="text-3xl font-black tracking-tight text-slate-900">{highlight.value}</p>
          </article>
        ))}
      </MainPadding>

      <MainPadding className="mt-8 grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        <section className="page-card p-6 md:p-8">
          <p className="page-kicker mb-2">Our Story</p>
          <h2 className="text-2xl font-black tracking-tight text-slate-900 md:text-3xl">
            Built to make circular commerce feel effortless.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-600 md:text-base">
            We started ReVibe to solve two problems at once: quality goods being underused and
            buyers overpaying for new items. Our platform focuses on discovery, trust, and smooth
            transactions so reuse feels premium instead of second-best.
          </p>

          <div className="mt-6 space-y-3 border-l-2 border-amber-200 pl-4">
            {milestones.map((milestone) => (
              <div key={milestone.year}>
                <p className="text-sm font-bold tracking-wide text-amber-700">{milestone.year}</p>
                <p className="text-sm leading-relaxed text-slate-600 md:text-base">
                  {milestone.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="page-card p-6 md:p-8">
          <p className="page-kicker mb-2">Core Principles</p>
          <h2 className="text-2xl font-black tracking-tight text-slate-900 md:text-3xl">
            How we build every feature.
          </h2>

          <div className="mt-6 space-y-4">
            {principles.map((principle) => (
              <article
                key={principle.title}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div className="mb-3 inline-flex rounded-xl bg-white p-2 shadow-sm">
                  <principle.icon className="h-5 w-5 text-sky-600" />
                </div>
                <h3 className="text-base font-bold text-slate-900 md:text-lg">{principle.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  {principle.description}
                </p>
              </article>
            ))}
          </div>
        </section>
      </MainPadding>

      <MainPadding className="mt-8">
        <section className="page-card overflow-hidden">
          <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-sky-900 px-6 py-8 text-white md:px-8 md:py-10">
            <p className="page-kicker !text-sky-200">Join the Movement</p>
            <h2 className="mt-2 text-2xl font-black tracking-tight md:text-3xl">
              Buy better. Sell smarter. Waste less.
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-200 md:text-base">
              Whether you are clearing your space or searching for quality finds, ReVibe helps you
              make circular choices without extra friction.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button
                asChild
                className="h-11 rounded-xl bg-amber-500 px-6 text-slate-900 hover:bg-amber-400"
              >
                <Link href="/products">
                  Explore products
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                className="h-11 rounded-xl border-slate-300 bg-white/10 px-6 text-white hover:bg-white/20"
                variant="outline"
              >
                <Link href="/auth/register">
                  <Sparkles className="mr-2 h-4 w-4" />
                  Create account
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </MainPadding>
    </div>
  );
}
