"use client";

import Link from "next/link";
import { RelistLogo } from "@/components/brand/RelistLogo";
import type React from "react";

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  backTo?: {
    label: string;
    href: string;
  };
}

export default function AuthLayout({ children, title, subtitle, backTo }: AuthLayoutProps) {
  return (
    <div className="grid min-h-screen bg-[hsl(var(--background))] md:grid-cols-2">
      <aside className="panel-ink relative hidden overflow-hidden p-10 md:flex md:flex-col">
        <div className="relative z-10">
          <Link aria-label="Relist home" className="inline-flex items-center" href="/">
            <RelistLogo size={36} tagline tone="on-dark" />
          </Link>

          <div className="mt-16 max-w-md">
            <p className="relist-meta !text-lime">Sustainable Marketplace</p>
            <h2 className="mt-3 text-4xl font-black leading-tight">
              Sell smarter.
              <br />
              Shop cleaner.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-paper/70">
              Join a trusted community that gives quality items a second life through secure and
              transparent transactions.
            </p>
          </div>
        </div>

        <div className="relative z-10 mt-auto rounded-2xl border border-paper/15 bg-paper/5 p-5 backdrop-blur">
          <p className="text-sm text-paper/80">
            &ldquo;Relist helped me declutter and earn while reducing waste. The whole flow is
            smooth.&rdquo;
          </p>
          <p className="relist-meta mt-2 !text-lime">Community Seller</p>
        </div>
      </aside>

      <main className="flex items-center justify-center px-5 py-10 md:px-10">
        <div className="w-full max-w-md rounded-xl border border-line bg-white p-7 shadow-sm md:p-9">
          <div className="mb-8 text-center">
            <p className="page-kicker mb-2">Account Access</p>
            <h1 className="text-4xl font-black leading-[0.95] tracking-[-0.04em] text-ink">
              {title}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-ink-soft">{subtitle}</p>
          </div>

          {children}

          {backTo && (
            <div className="mt-8 text-center text-sm">
              <Link
                href={backTo.href}
                className="font-bold text-lime-deep transition-colors hover:underline"
              >
                {backTo.label}
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
