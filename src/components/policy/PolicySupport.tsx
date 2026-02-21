"use client";

import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { FileText, HelpCircle, Mail } from "lucide-react";
import Link from "next/link";
import MainPadding from "../theme/MainPadding";

const supportCards = [
  {
    icon: HelpCircle,
    title: "FAQ",
    description: "Find fast answers to account, checkout, and listing questions.",
    href: "/faq",
    cta: "Open FAQ",
  },
  {
    icon: Mail,
    title: "Contact Support",
    description: "Reach our team if you need clarification about policy details.",
    href: "/contact",
    cta: "Contact us",
  },
  {
    icon: FileText,
    title: "Shipping Guide",
    description: "Review delivery speeds, fulfillment windows, and shipping terms.",
    href: "/shipping",
    cta: "View shipping",
  },
];

export default function PolicySupport() {
  return (
    <section className="pt-8">
      <MainPadding>
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          className="page-card overflow-hidden"
          initial={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.24 }}
        >
          <div className="bg-gradient-to-r from-amber-100/60 via-orange-50 to-teal-50 px-5 py-6 md:px-8 md:py-8">
            <p className="page-kicker mb-2">Support</p>
            <h2 className="text-2xl font-black tracking-tight text-slate-900 md:text-3xl">
              Need help understanding a policy?
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 md:text-base">
              If something is unclear, use one of these channels and we will point you to the exact
              policy section that applies.
            </p>
          </div>

          <div className="grid gap-4 p-5 md:grid-cols-3 md:gap-5 md:p-8">
            {supportCards.map((card) => (
              <article
                className="rounded-2xl border border-slate-200 bg-white p-5"
                key={card.title}
              >
                <div className="mb-4 inline-flex rounded-xl bg-slate-100 p-2.5">
                  <card.icon className="h-5 w-5 text-slate-700" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">{card.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{card.description}</p>
                <Button asChild className="mt-5 h-10 rounded-xl px-4" variant="outline">
                  <Link href={card.href}>{card.cta}</Link>
                </Button>
              </article>
            ))}
          </div>
        </motion.div>
      </MainPadding>
    </section>
  );
}
