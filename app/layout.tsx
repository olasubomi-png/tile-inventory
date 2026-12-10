import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { InventoryProvider } from "@/lib/inventory-context";
import { SampleDataBanner } from "@/components/SampleDataBanner";
import { Sidebar } from "@/components/Sidebar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Tile Inventory",
  description: "Private carton-based tile inventory management",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-slate-50 text-slate-900">
        <InventoryProvider>
          <SampleDataBanner />
          <div className="flex min-h-[calc(100vh-2.5rem)]">
            <Sidebar />
            <main className="flex-1 overflow-x-hidden px-4 py-6 pt-16 lg:px-8 lg:pt-6">
              <div className="mx-auto max-w-6xl">{children}</div>
            </main>
          </div>
        </InventoryProvider>
      </body>
    </html>
  );
}
