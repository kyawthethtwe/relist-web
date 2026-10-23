import AdminShell from "@/components/admin/AdminShell";
import Providers from "@/services/providers";
import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import { Toaster } from "sonner";
import "../globals.css";

// There is no src/app/layout.tsx, so this is a root layout like (main) and
// (auth): it has to render <html>/<body> and load the stylesheet and fonts
// itself, or /admin renders unstyled.
const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Relist Admin",
  description: "Manage Relist transactions.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#1B1C21",
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${archivo.variable} ${plexMono.variable} antialiased`}>
        <Providers>
          <AdminShell>{children}</AdminShell>
          <Toaster position="top-right" richColors />
        </Providers>
      </body>
    </html>
  );
}
