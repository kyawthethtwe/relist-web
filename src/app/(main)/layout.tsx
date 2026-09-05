import Footer from "@/components/home/footer";
import Header from "@/components/home/header";
import Providers from "@/services/providers";
import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import { Suspense } from "react";
import { Toaster } from "sonner";
import "../globals.css";

// Archivo carries the whole brand — 900 for the wordmark and headlines.
const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
});

// Mono is reserved for labels, meta and prices.
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Relist — sell what you're not using",
  description:
    "Buy and sell pre-loved items with a cleaner, community-first marketplace experience. Buy · sell · repeat.",
};

export const viewport: Viewport = {
  themeColor: "#1B1C21",
};

export default function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${archivo.variable} ${plexMono.variable} antialiased`}>
        <Providers>
          <Suspense fallback={<div className="h-20 border-b border-line bg-white/90" />}>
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
