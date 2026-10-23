"use client";

import EmailVerificationBanner from "@/components/auth/EmailVerificationBanner";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import DashboardStats from "@/components/dashboard/DashboardStats";
import { SECTION_META, resolveSection } from "@/components/dashboard/sections";
import { useDashboardData } from "@/components/dashboard/useDashboardStats";
import { useUserStore } from "@/services/stores/user";
import { Plus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type React from "react";
import { toast } from "sonner";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user } = useUserStore();
  const { section, isRoot } = resolveSection(pathname);
  const meta = SECTION_META[section];
  const { cards, counts } = useDashboardData(section, isRoot);

  return (
    <div className="bg-paper">
      <div className="shell-wide grid items-start gap-7 pb-[90px] pt-[26px] lg:grid-cols-[254px_minmax(0,1fr)]">
        <DashboardSidebar
          counts={counts}
          section={section}
          user={{
            name: user?.name,
            email: user?.email,
            avatarUrl: user?.avatarUrl || user?.avatar,
          }}
        />

        <div className="flex min-w-0 flex-col gap-[22px]">
          <EmailVerificationBanner />

          {/* Sub-routes (create, edit, order detail) own their own heading. */}
          {isRoot && (
            <>
              <div className="flex flex-wrap items-end justify-between gap-5">
                <div className="flex flex-col gap-[7px]">
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink-faint">
                    {meta.eyebrow}
                  </span>
                  <h1 className="m-0 text-[28px] font-black leading-none tracking-[-0.045em] md:text-[34px]">
                    {meta.title}
                  </h1>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    className="h-[42px] rounded-full border-[1.5px] border-line-strong px-[18px] text-[14.5px] font-bold text-ink transition-colors hover:border-ink"
                    /* TODO: STATIC — none of the five secondary actions (Bulk edit,
                       Get help, Tax summary, Price alerts, Security log) has a
                       backend or a route behind it yet. */
                    onClick={() => toast.info(`${meta.secondaryAction} isn't live yet.`)}
                    type="button"
                  >
                    {meta.secondaryAction}
                  </button>
                  <Link
                    className="flex h-[42px] items-center gap-2 rounded-full bg-lime px-5 text-[14.5px] font-bold text-ink transition-colors hover:bg-lime-hover"
                    href="/dashboard/listings/create"
                  >
                    <Plus className="h-[15px] w-[15px]" strokeWidth={2.4} />
                    Create listing
                  </Link>
                </div>
              </div>

              <DashboardStats cards={cards} />
            </>
          )}

          {children}
        </div>
      </div>
    </div>
  );
}
