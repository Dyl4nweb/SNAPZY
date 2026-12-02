import React, { Suspense, type ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import {
  Instrument_Serif,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { ConvexAuthNextjsServerProvider } from "@/lib/auth-server";
import { ToastProvider } from "@/components/shared/toast-provider";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ??
      process.env.SITE_URL ??
      "http://localhost:3000",
  ),
  applicationName: "SNAPZY",
  title: {
    default: "SNAPZY — Online Photo Booth Platform",
    template: "%s | SNAPZY",
  },
  description:
    "Snap it. Style it. Save it. Create unforgettable photo strips and collages right from your browser camera.",
  openGraph: {
    type: "website",
    siteName: "SNAPZY",
    title: "SNAPZY — Online Photo Booth Platform",
    description:
      "Snap it. Style it. Save it. Create photo strips, studio filters, and collages right from your browser.",
  },
  twitter: {
    card: "summary_large_image",
    title: "SNAPZY — Online Photo Booth Platform",
    description:
      "Snap it. Style it. Save it. Create unforgettable photo strips right from your browser camera.",
  },
  appleWebApp: {
    capable: true,
    title: "SNAPZY",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

function AppProvidersFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAF8F5] text-sm font-medium text-[#85817D]">
      Loading SNAPZY...
    </div>
  );
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${plusJakarta.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#FAF8F5] text-[#222222]">
        <Suspense fallback={<AppProvidersFallback />}>
          <ConvexAuthNextjsServerProvider>
            <ToastProvider>{children}</ToastProvider>
          </ConvexAuthNextjsServerProvider>
        </Suspense>
      </body>
    </html>
  );
}
