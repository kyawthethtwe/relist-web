"use client";

import { useRouter } from "next/navigation";
import Providers from "@/services/providers";
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  return (
    <Providers>
      <div className="min-h-screen bg-gray-50">
        {/* Admin Header/Sidebar could go here */}
        <div className="border-b bg-white px-6 py-3 flex items-center justify-between">
          <h1 className="font-bold text-lg">Admin Dashboard</h1>
          <button
            onClick={() => router.push("/")}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Exit Admin
          </button>
        </div>
        {children}
      </div>
    </Providers>
  );
}
