"use client";

import MainPadding from "@/components/theme/MainPadding";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { useUserStore } from "@/services/stores/user";
import { Heart, Package, Settings, ShoppingCart, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type React from "react";

const tabs = [
  {
    value: "listings",
    label: "Listings",
    href: "/dashboard/listings",
    icon: Package,
    description: "Create, edit, and manage your active products.",
  },
  {
    value: "purchases",
    label: "Purchases",
    href: "/dashboard/purchases",
    icon: ShoppingCart,
    description: "Track your orders and payment status.",
  },
  {
    value: "sales",
    label: "Sales",
    href: "/dashboard/sales",
    icon: ShoppingCart,
    description: "Manage sold items and shipping updates.",
  },
  {
    value: "wishlist",
    label: "Wishlist",
    href: "/dashboard/wishlist",
    icon: Heart,
    description: "Items you saved for later.",
  },
  {
    value: "settings",
    label: "Profile",
    href: "/dashboard/settings",
    icon: Settings,
    description: "Update account and address information.",
  },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user } = useUserStore();

  return (
    <MainPadding className="pb-16">
      <section className="page-shell">
        <div className="page-card overflow-hidden">
          <div className="bg-gradient-to-r from-amber-100/60 via-orange-50 to-teal-50 px-5 py-6 md:px-8 md:py-8">
            <p className="page-kicker mb-2">Dashboard</p>
            <h1 className="text-3xl font-black tracking-tight text-slate-900 md:text-4xl">
              Manage your ReVibe workspace
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 md:text-base">
              Keep listings updated, follow purchases and sales, and maintain your account settings
              from one place.
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[310px_1fr]">
        <aside className="page-card h-fit overflow-hidden">
          <div className="border-b border-slate-200 bg-slate-50/70 p-5">
            <div className="flex items-center gap-3">
              <Avatar className="h-14 w-14 border-2 border-white shadow-sm">
                <AvatarImage src={user?.avatar || "/profile.jpg"} />
                <AvatarFallback>
                  <User className="h-5 w-5 text-slate-500" />
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900">
                  {user?.name || "ReVibe User"}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {user?.email || "Manage your account"}
                </p>
              </div>
            </div>
          </div>

          <nav className="p-3">
            {tabs.map((tab) => {
              const isActive = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
              return (
                <Link
                  className={cn(
                    "mb-1 block rounded-xl border p-3 transition-colors",
                    isActive
                      ? "border-sky-200 bg-sky-50"
                      : "border-transparent hover:border-slate-200 hover:bg-slate-50"
                  )}
                  href={tab.href}
                  key={tab.value}
                >
                  <div className="flex items-center gap-2">
                    <tab.icon
                      className={cn("h-4 w-4", isActive ? "text-sky-700" : "text-slate-500")}
                    />
                    <p
                      className={cn(
                        "text-sm font-semibold",
                        isActive ? "text-slate-900" : "text-slate-700"
                      )}
                    >
                      {tab.label}
                    </p>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{tab.description}</p>
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="page-card p-4 md:p-6">{children}</main>
      </div>
    </MainPadding>
  );
}
