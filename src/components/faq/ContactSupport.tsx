"use client";

import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Mail, MessageCircle, PhoneCall, Users } from "lucide-react";
import Link from "next/link";
import MainPadding from "../theme/MainPadding";

const channels = [
  {
    icon: MessageCircle,
    title: "Live chat",
    description: "Chat with support in real-time during business hours.",
    cta: "Start chat",
    href: "/contact",
  },
  {
    icon: Mail,
    title: "Email support",
    description: "Send us details and get a response within 24 hours.",
    cta: "Send email",
    href: "/contact",
  },
  {
    icon: PhoneCall,
    title: "Phone support",
    description: "Available Monday to Friday, 9:00 AM to 5:00 PM.",
    cta: "Call us",
    href: "tel:+18001234567",
  },
];

export default function ContactSupport() {
  return (
    <section className="pt-8">
      <MainPadding>
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          className="page-card overflow-hidden"
          initial={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.25 }}
        >
          <div className="bg-gradient-to-r from-amber-100/60 via-orange-50 to-teal-50 px-5 py-6 md:px-8 md:py-8">
            <p className="page-kicker mb-2">Support</p>
            <h2 className="text-2xl font-black tracking-tight text-slate-900 md:text-3xl">
              Still have questions?
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 md:text-base">
              Our team can help with buying, selling, payments, shipping, and account issues.
            </p>
          </div>

          <div className="grid gap-4 p-5 md:grid-cols-3 md:gap-5 md:p-8">
            {channels.map((channel) => (
              <article
                className="rounded-2xl border border-slate-200 bg-white p-5"
                key={channel.title}
              >
                <div className="mb-4 inline-flex rounded-xl bg-slate-100 p-2.5">
                  <channel.icon className="h-5 w-5 text-slate-700" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">{channel.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{channel.description}</p>
                <Button asChild className="mt-5 h-10 w-full rounded-xl" variant="outline">
                  <Link href={channel.href}>{channel.cta}</Link>
                </Button>
              </article>
            ))}
          </div>

          <div className="border-t border-slate-200 p-5 md:p-8">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 text-center">
              <Users className="mx-auto mb-3 h-8 w-8 text-slate-700" />
              <h3 className="text-lg font-bold text-slate-900">Community forum</h3>
              <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                Join discussions and learn from other buyers and sellers.
              </p>
              <Button asChild className="mt-4 h-10 rounded-xl" variant="secondary">
                <Link href="/contact">Visit forum</Link>
              </Button>
            </div>
          </div>
        </motion.div>
      </MainPadding>
    </section>
  );
}
