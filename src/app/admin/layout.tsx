"use client";

import MainPadding from "@/components/theme/MainPadding";
import { Button } from "@/components/ui/button";
import Providers from "@/services/providers";
import { ShieldCheck, TableProperties } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type React from "react";

const adminLinks = [
  {
    href: "/admin/transactions",
    label: "Transactions",
    icon: TableProperties,
  },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <Providers>
      <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(254,243,199,0.45),_transparent_45%),radial-gradient(circle_at_top_right,_rgba(204,251,241,0.45),_transparent_40%),#f8fafc]">
        <header className="border-b border-slate-200/80 bg-white/90 backdrop-blur">
          <MainPadding className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 to-sky-800 text-white">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                  Admin
                </p>
                <h1 className="text-lg font-black tracking-tight text-slate-900">
                  ReVibe Control Center
                </h1>
              </div>
            </div>

            <Button
              asChild
              className="h-10 rounded-xl border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
              variant="outline"
            >
              <Link href="/">Exit admin</Link>
            </Button>
          </MainPadding>
        </header>

        <MainPadding className="pb-12 pt-6">
          <div className="mb-5 flex flex-wrap gap-2">
            {adminLinks.map((link) => {
              const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "border-sky-200 bg-sky-50 text-sky-700"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                  href={link.href}
                  key={link.href}
                >
                  <link.icon className="h-4 w-4" />
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="page-card p-4 md:p-6">{children}</div>
        </MainPadding>
      </div>
    </Providers>
  );
}
