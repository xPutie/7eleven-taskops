import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Roboto } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-heading",
});

const roboto = Roboto({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "700"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "7-Eleven TaskOps — Quản lý Công việc & Hiệu suất Cửa hàng",
  description:
    "Hệ thống quản lý checklist ca, giao việc, nhắc deadline và báo cáo ảnh cho cửa hàng 7-Eleven.",
  manifest: "/manifest.json",
  icons: {
    icon: "/brand-logo.png",
    apple: "/brand-logo.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#008060",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${plusJakarta.variable} ${roboto.variable}`}>
      <body className="min-h-screen bg-surface-bg text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
