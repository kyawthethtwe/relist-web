"use client";

import Link from "next/link";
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
      <aside className="relative hidden overflow-hidden border-r border-slate-200 bg-gradient-to-br from-slate-950 via-slate-900 to-sky-950 p-10 text-white md:flex md:flex-col">
        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-secondary to-primary text-lg font-black">
              R
            </span>
            <span className="text-2xl font-extrabold tracking-tight">ReVibe</span>
          </Link>

          <div className="mt-16 max-w-md">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-200">
              Sustainable Marketplace
            </p>
            <h2 className="mt-3 text-4xl font-black leading-tight">
              Sell smarter.
              <br />
              Shop cleaner.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-300">
              Join a trusted community that gives quality items a second life through secure and
              transparent transactions.
            </p>
          </div>
        </div>

        <div className="relative z-10 mt-auto rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
          <p className="text-sm text-slate-200">
            &ldquo;ReVibe helped me declutter and earn while reducing waste. The whole flow is
            smooth.&rdquo;
          </p>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.18em] text-sky-200">
            Community Seller
          </p>
        </div>

        <div className="pointer-events-none absolute -left-12 -top-12 h-56 w-56 rounded-full bg-emerald-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-12 bottom-0 h-56 w-56 rounded-full bg-sky-400/25 blur-3xl" />
      </aside>

      <main className="flex items-center justify-center px-5 py-10 md:px-10">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/80 md:p-9">
          <div className="mb-8 text-center">
            <p className="page-kicker mb-2">Account Access</p>
            <h1 className="text-3xl font-black tracking-tight text-slate-900">{title}</h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">{subtitle}</p>
          </div>

          {children}

          {backTo && (
            <div className="mt-8 text-center text-sm">
              <Link
                href={backTo.href}
                className="font-semibold text-primary transition-colors hover:text-primary/80 hover:underline"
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
