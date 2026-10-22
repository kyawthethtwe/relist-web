"use client";

import {
  DASHBOARD_SECTIONS,
  SECTION_META,
  type DashboardSection,
} from "@/components/dashboard/sections";
import { cn, initialsOf } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";

const DashboardSidebar = ({
  section,
  counts,
  user,
}: {
  section: DashboardSection;
  counts: Partial<Record<DashboardSection, number | undefined>>;
  user: { name?: string | null; email?: string | null; avatarUrl?: string | null };
}) => (
  <aside className="flex flex-col gap-3 lg:sticky lg:top-[92px]">
    <div className="overflow-hidden rounded-[16px] border border-line bg-white">
      <div className="flex items-center gap-3 border-b border-line-soft p-5">
        <span className="flex h-[42px] w-[42px] flex-none items-center justify-center overflow-hidden rounded-full bg-ink text-[15px] font-extrabold text-lime">
          {user.avatarUrl ? (
            <Image
              alt={user.name ?? "You"}
              className="h-full w-full object-cover"
              height={42}
              src={user.avatarUrl}
              width={42}
            />
          ) : (
            initialsOf(user.name)
          )}
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-[15.5px] font-extrabold tracking-[-0.02em]">
            {user.name || "Relist user"}
          </span>
          <span className="truncate font-mono text-[10.5px] text-ink-faint">
            {user.email || "Manage your account"}
          </span>
        </div>
      </div>

      <nav className="p-2">
        {DASHBOARD_SECTIONS.map((key) => {
          const meta = SECTION_META[key];
          const isActive = key === section;
          const count = counts[key];

          return (
            <Link
              className={cn(
                "flex items-center gap-[11px] rounded-[10px] px-3 py-[11px] transition-colors",
                isActive ? "bg-ink" : "hover:bg-wash"
              )}
              href={meta.href}
              key={key}
            >
              <meta.icon
                className={cn(
                  "h-[18px] w-[18px] flex-none",
                  isActive ? "text-lime" : "text-ink-meta"
                )}
                strokeWidth={1.8}
              />
              <span
                className={cn(
                  "flex-1 text-[14.5px] font-bold tracking-[-0.01em]",
                  isActive ? "text-paper" : "text-ink-soft"
                )}
              >
                {meta.label}
              </span>
              {typeof count === "number" && (
                <span
                  className={cn(
                    "font-mono text-[11px]",
                    isActive ? "text-lime-dim" : "text-paper-faint"
                  )}
                >
                  {count}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  </aside>
);

export default DashboardSidebar;
