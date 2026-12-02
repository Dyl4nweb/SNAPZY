"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useConvexAuth, useQuery } from "convex/react";
import { Camera, Menu, Sparkles, X } from "lucide-react";
import { api } from "@convex/_generated/api";
import { SnapzyLogo } from "@/components/shared/snapzy-logo";
import { Button } from "@/components/ui/button";

const NAV_LINKS = [
  { href: "/features", label: "Features" },
  { href: "/templates", label: "Templates" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, isLoading } = useConvexAuth();
  const settings = useQuery(api.settings.getPublicSiteSettings);
  const currentUser = useQuery(
    api.users.getCurrentUser,
    isAuthenticated ? {} : "skip",
  );

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E0D8]/80 bg-[#FAF8F5]/90 backdrop-blur-md">
      {settings?.announcement?.enabled && settings.announcement.text && (
        <div className="bg-[#171717] px-4 py-2 text-center text-xs text-[#FAF8F5]">
          <span className="inline-flex flex-wrap items-center justify-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-[#E9AFC0]" />
            <span>{settings.announcement.text}</span>
            {settings.announcement.linkHref && (
              <Link
                href={settings.announcement.linkHref}
                className="font-semibold text-[#E9AFC0] underline underline-offset-4 hover:text-[#FAF8F5]"
              >
                {settings.announcement.linkText || "Learn more"}
              </Link>
            )}
          </span>
        </div>
      )}

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <SnapzyLogo />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3.5 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-[#F1EEEA] text-[#222222]"
                    : "text-[#85817D] hover:bg-[#F1EEEA]/70 hover:text-[#222222]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <Link href="/studio">
            <Button variant="secondary" size="sm">
              <Camera className="h-3.5 w-3.5" />
              Open Studio
            </Button>
          </Link>
          {!isLoading && isAuthenticated ? (
            <>
              {currentUser?.role === "admin" && (
                <Link href="/admin">
                  <Button variant="outline" size="sm">
                    Admin
                  </Button>
                </Link>
              )}
              <Link href="/dashboard">
                <Button variant="primary" size="sm">
                  Dashboard
                </Button>
              </Link>
            </>
          ) : (
            <>
              <Link href="/sign-in">
                <Button variant="ghost" size="sm">
                  Sign in
                </Button>
              </Link>
              <Link href="/sign-up">
                <Button variant="primary" size="sm">
                  Start Free Trial
                </Button>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E0D8] bg-[#F1EEEA] text-[#222222] md:hidden"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#E5E0D8] bg-[#FAF8F5] px-4 pb-6 pt-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-2xl px-4 py-2.5 text-sm font-medium ${
                  pathname === link.href
                    ? "bg-[#F1EEEA] text-[#222222]"
                    : "text-[#85817D]"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2">
            <Link href="/studio" onClick={() => setMobileOpen(false)}>
              <Button variant="secondary" className="w-full">
                <Camera className="h-4 w-4" />
                Open Photo Booth Studio
              </Button>
            </Link>
            {isAuthenticated ? (
              <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
                <Button variant="primary" className="w-full">
                  Go to Dashboard
                </Button>
              </Link>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/sign-in" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Sign in
                  </Button>
                </Link>
                <Link href="/sign-up" onClick={() => setMobileOpen(false)}>
                  <Button variant="primary" className="w-full">
                    Free Trial
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
