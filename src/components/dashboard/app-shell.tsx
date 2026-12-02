"use client";

import React, { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import {
  Camera,
  CreditCard,
  Frame,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareHeart,
  Settings,
  Shield,
  Sparkles,
  X,
} from "lucide-react";
import { api } from "@convex/_generated/api";
import { useEmailAuth } from "@/hooks/use-email-auth";
import { SnapzyLogo } from "@/components/shared/snapzy-logo";
import { Badge, Skeleton } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const USER_NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/studio", label: "Photo Booth Studio", icon: Camera },
  { href: "/creations", label: "My Creations", icon: Images },
  { href: "/templates", label: "Templates", icon: Frame },
  { href: "/billing", label: "Billing & Plan", icon: CreditCard },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/feedback", label: "Send Feedback", icon: MessageSquareHeart },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { signOut } = useEmailAuth();
  const currentUser = useQuery(api.users.getCurrentUser);
  const syncTrial = useMutation(api.subscriptions.syncMyTrialStatus);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Sync expired trials automatically on backend when user visits authenticated pages
  useEffect(() => {
    if (currentUser?.entitlements?.needsTrialTransition) {
      void syncTrial().catch(() => {});
    }
  }, [currentUser?.entitlements?.needsTrialTransition, syncTrial]);

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
    router.refresh();
  };

  if (currentUser === undefined) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] p-6">
        <div className="mx-auto max-w-6xl space-y-6">
          <Skeleton className="h-16 w-full rounded-3xl" />
          <Skeleton className="h-[480px] w-full rounded-3xl" />
        </div>
      </div>
    );
  }

  if (currentUser === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF8F5] p-6">
        <div className="max-w-md rounded-3xl border border-[#E5E0D8] bg-white p-8 text-center shadow-sm">
          <h2 className="text-xl font-bold text-[#222222]">
            Sign in required
          </h2>
          <p className="mt-2 text-sm text-[#85817D]">
            Please sign in to access your SNAPZY account and creations.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/sign-in">
              <Button>Sign In</Button>
            </Link>
            <Link href="/sign-up">
              <Button variant="secondary">Start Free Trial</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const ent = currentUser.entitlements;

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#222222]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E5E0D8] bg-[#FAF8F5]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E0D8] bg-[#F1EEEA] lg:hidden"
              aria-label="Toggle navigation"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <SnapzyLogo href="/dashboard" />
          </div>

          <div className="flex items-center gap-3">
            {ent.status === "trialing" ? (
              <Link href="/billing" className="hidden sm:inline-flex">
                <Badge tone="pink">
                  <Sparkles className="h-3 w-3" />
                  Pro Trial • {ent.trialDaysRemaining}d left
                </Badge>
              </Link>
            ) : (
              <Link href="/billing" className="hidden sm:inline-flex">
                <Badge tone={ent.isPro ? "lavender" : "default"}>
                  {ent.planName}
                </Badge>
              </Link>
            )}

            <Link href="/studio">
              <Button size="sm" variant="primary">
                <Camera className="h-3.5 w-3.5 text-[#E9AFC0]" />
                Open Booth
              </Button>
            </Link>

            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E5E0D8] bg-[#F1EEEA] text-[#222222] transition hover:bg-[#E7E2DC]"
              title="Sign Out"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Sidebar */}
        <aside
          className={`lg:col-span-3 ${
            mobileOpen ? "block" : "hidden lg:block"
          }`}
        >
          <div className="sticky top-24 space-y-4 rounded-3xl border border-[#E5E0D8] bg-[#FFFFFF] p-4 shadow-xs">
            <div className="flex items-center gap-3 border-b border-[#E5E0D8] pb-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E5E0D8] bg-[#F1EEEA] font-bold text-[#222222]">
                {currentUser.profileImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={currentUser.profileImageUrl}
                    alt={currentUser.name || "Avatar"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  (currentUser.name?.[0] || currentUser.email[0]).toUpperCase()
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#222222]">
                  {currentUser.name || "SNAPZY Creator"}
                </p>
                <p className="truncate text-xs text-[#85817D]">
                  {currentUser.email}
                </p>
              </div>
            </div>

            <nav className="space-y-1">
              {USER_NAV.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  (item.href !== "/dashboard" && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition ${
                      active
                        ? "bg-[#171717] text-[#FAF8F5]"
                        : "text-[#85817D] hover:bg-[#F1EEEA] hover:text-[#222222]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}

              {currentUser.role === "admin" && (
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="mt-2 flex items-center gap-3 rounded-2xl border border-[#B8A8DD]/60 bg-[#F4F0FA] px-3.5 py-2.5 text-sm font-semibold text-[#413264] transition hover:bg-[#EAE3F7]"
                >
                  <Shield className="h-4 w-4" />
                  Admin Console
                </Link>
              )}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="pb-20 lg:col-span-9 lg:pb-0">{children}</main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E5E0D8] bg-[#FAF8F5]/95 px-2 py-1.5 backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
          {[
            { href: "/dashboard", label: "Home", icon: LayoutDashboard },
            { href: "/studio", label: "Studio", icon: Camera },
            { href: "/creations", label: "Gallery", icon: Images },
            { href: "/billing", label: "Billing", icon: CreditCard },
          ].map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-2xl text-[11px] font-semibold transition ${
                  active
                    ? "bg-[#171717] text-[#FAF8F5]"
                    : "text-[#85817D] hover:text-[#222222]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
