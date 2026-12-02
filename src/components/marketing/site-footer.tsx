"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { SnapzyLogo } from "@/components/shared/snapzy-logo";

export function SiteFooter() {
  const settings = useQuery(api.settings.getPublicSiteSettings);

  return (
    <footer className="border-t border-[#E5E0D8] bg-[#171717] text-[#FAF8F5]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <SnapzyLogo dark showTagline />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#A7A29D]">
              Browser-based online photo booth studio. Capture poses, customize
              strips, apply studio filters, and save your keepsakes.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-[#E9AFC0] uppercase">
              Product
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#D6D1CB]">
              <li>
                <Link href="/studio" className="hover:text-white">
                  Photo Booth Studio
                </Link>
              </li>
              <li>
                <Link href="/features" className="hover:text-white">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/templates" className="hover:text-white">
                  Templates Library
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-white">
                  Pricing & 7-Day Trial
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-[#B8A8DD] uppercase">
              Company
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#D6D1CB]">
              <li>
                <Link href="/about" className="hover:text-white">
                  About SNAPZY
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/feedback" className="hover:text-white">
                  Send Feedback
                </Link>
              </li>
              <li>
                <Link href="/sign-up" className="hover:text-white">
                  Start Free Trial
                </Link>
              </li>
              <li>
                <Link href="/sign-in" className="hover:text-white">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-[#FAF8F5] uppercase">
              Legal & Connect
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#D6D1CB]">
              <li>
                <Link href="/privacy" className="hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white">
                  Terms of Service
                </Link>
              </li>
              <li>
                <a
                  href={`mailto:${settings?.contactEmail ?? "hello@snapzy.app"}`}
                  className="hover:text-white"
                >
                  {settings?.contactEmail ?? "hello@snapzy.app"}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#A7A29D] sm:flex-row">
          <p>© {new Date().getFullYear()} {settings?.siteName ?? "SNAPZY"}. All rights reserved.</p>
          <p>Camera processing stays local in your browser unless you save to My Creations.</p>
        </div>
      </div>
    </footer>
  );
}
