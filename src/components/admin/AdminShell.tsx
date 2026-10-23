"use client";

import MainPadding from "@/components/theme/MainPadding";
import { Button } from "@/components/ui/button";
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

// Header and section nav for /admin. A client component because the active
// tab comes from usePathname; the root layout around it stays a server
// component so it can own <html>, the stylesheet and the fonts.
export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-line bg-white/90 backdrop-blur">
        <MainPadding className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-ink text-lime">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="relist-meta">Admin</p>
              <h1 className="text-2xl font-black tracking-[-0.04em] text-ink">
                Relist Control Center
              </h1>
            </div>
          </div>

          <Button asChild className="h-10" variant="outline">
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
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold transition-colors ${
                  isActive
                    ? "border-ink bg-ink text-paper"
                    : "border-line bg-white text-ink-soft hover:bg-accent"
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
  );
}
