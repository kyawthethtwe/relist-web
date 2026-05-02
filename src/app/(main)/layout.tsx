import Footer from "@/components/home/footer";
import Header from "@/components/home/header";
import Providers from "@/services/providers";
import type { Metadata } from "next";
import { Manrope, Sora } from "next/font/google";
import { Suspense } from "react";
import { Toaster } from "sonner";
import "../globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ReVibe Marketplace",
  description:
    "Buy and sell pre-loved items with a cleaner, community-first marketplace experience.",
};

export default function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${manrope.variable} ${sora.variable} antialiased`}>
        <Providers>
          <Suspense fallback={<div className="h-20 border-b border-slate-100 bg-white/90" />}>
            <Header />
          </Suspense>
          {children}
          <Toaster position="top-right" richColors />
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
