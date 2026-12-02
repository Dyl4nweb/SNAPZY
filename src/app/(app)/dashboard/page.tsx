"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import {
  ArrowRight,
  Camera,
  CreditCard,
  Frame,
  Images,
  Sparkles,
  Timer,
} from "lucide-react";
import { api } from "@convex/_generated/api";
import { AppShell } from "@/components/dashboard/app-shell";
import { Badge, Card, Skeleton } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const user = useQuery(api.users.getCurrentUser);
  const creations = useQuery(api.creations.listMyCreations, { limit: 6 });
  const sessions = useQuery(api.photoSessions.listMySessions, { limit: 5 });

  return (
    <AppShell>
      {user === undefined ? (
        <Skeleton className="h-[460px] w-full rounded-3xl" />
      ) : !user ? null : (
        <div className="space-y-6">
          {/* Welcome Banner */}
          <Card className="flex flex-col justify-between gap-6 bg-[#FFFFFF] p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={user.entitlements.isPro ? "pink" : "default"}>
                  {user.entitlements.status === "trialing"
                    ? `7-Day Pro Trial • ${user.entitlements.trialDaysRemaining} days left`
                    : user.entitlements.planName}
                </Badge>
                {!user.onboardingCompleted && (
                  <Link href="/onboarding">
                    <Badge tone="lavender">Finish Profile Setup →</Badge>
                  </Link>
                )}
              </div>
              <h1 className="mt-3 text-2xl font-extrabold text-[#222222] sm:text-3xl">
                Welcome back, {user.name || "Creator"}!
              </h1>
              <p className="mt-1 text-sm text-[#85817D]">
                Ready to snap your next strip? Your {user.preferredStyle} studio
                presets await.
              </p>
            </div>
            <Link href="/studio">
              <Button size="lg" variant="primary">
                <Camera className="h-4 w-4 text-[#E9AFC0]" />
                Open Photo Booth
              </Button>
            </Link>
          </Card>

          {/* Free Plan Upgrade CTA */}
          {!user.entitlements.isPro && (
            <Card
              variant="dark"
              className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center"
            >
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E9AFC0]">
                  <Sparkles className="h-3.5 w-3.5" />
                  FREE PLAN
                </p>
                <h2 className="mt-1 text-lg font-bold">
                  Unlock all layouts, studio filters, and 2x HD exports with SNAPZY Pro
                </h2>
                <p className="mt-1 text-xs text-[#A7A29D]">
                  Your trial has ended and your account transitioned cleanly to the Free plan.
                </p>
              </div>
              <Link href="/billing" className="shrink-0">
                <Button variant="accent">
                  View Pro Plans
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </Card>
          )}

          {/* KPI Stats */}
          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="p-5">
              <p className="text-xs font-semibold text-[#85817D] uppercase">
                Current Plan
              </p>
              <p className="mt-2 text-2xl font-extrabold text-[#222222]">
                {user.entitlements.planName}
              </p>
              <p className="mt-1 text-xs text-[#85817D]">
                {user.entitlements.status === "trialing"
                  ? `${user.entitlements.trialDaysRemaining} trial day(s) remaining`
                  : user.entitlements.status === "active"
                    ? "Active subscription"
                    : `Up to ${user.entitlements.limits.maxSavedCreations} saved creations`}
              </p>
            </Card>

            <Card className="p-5">
              <p className="text-xs font-semibold text-[#85817D] uppercase">
                Photo Sessions
              </p>
              <p className="mt-2 text-2xl font-extrabold text-[#222222]">
                {user.stats.totalSessionsCount}
              </p>
              <p className="mt-1 text-xs text-[#85817D]">
                Booth sessions captured
              </p>
            </Card>

            <Card className="p-5">
              <p className="text-xs font-semibold text-[#85817D] uppercase">
                Saved Creations
              </p>
              <p className="mt-2 text-2xl font-extrabold text-[#222222]">
                {user.stats.savedCreationsCount}
                <span className="text-sm font-medium text-[#85817D]">
                  {" "}
                  / {user.entitlements.limits.maxSavedCreations}
                </span>
              </p>
              <p className="mt-1 text-xs text-[#85817D]">
                Stored in your private gallery
              </p>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Link href="/studio">
              <Card className="flex items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:bg-[#F1EEEA]/70">
                <Camera className="h-5 w-5 text-[#222222]" />
                <span className="text-sm font-bold">Open Photo Booth</span>
              </Card>
            </Link>
            <Link href="/templates">
              <Card className="flex items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:bg-[#F1EEEA]/70">
                <Frame className="h-5 w-5 text-[#222222]" />
                <span className="text-sm font-bold">Browse Templates</span>
              </Card>
            </Link>
            <Link href="/creations">
              <Card className="flex items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:bg-[#F1EEEA]/70">
                <Images className="h-5 w-5 text-[#222222]" />
                <span className="text-sm font-bold">View My Creations</span>
              </Card>
            </Link>
            <Link href="/billing">
              <Card className="flex items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:bg-[#F1EEEA]/70">
                <CreditCard className="h-5 w-5 text-[#222222]" />
                <span className="text-sm font-bold">Manage Subscription</span>
              </Card>
            </Link>
          </div>

          {/* Recent Creations */}
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#222222]">
                Recent Creations
              </h2>
              <Link
                href="/creations"
                className="text-xs font-semibold text-[#222222] hover:underline"
              >
                View all →
              </Link>
            </div>

            {creations === undefined ? (
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <Skeleton className="h-44 w-full" />
                <Skeleton className="h-44 w-full" />
                <Skeleton className="h-44 w-full" />
              </div>
            ) : creations.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-[#D8D2C9] bg-[#FAF8F5] p-8 text-center">
                <p className="text-sm font-semibold text-[#222222]">
                  No saved creations yet
                </p>
                <p className="mt-1 text-xs text-[#85817D]">
                  Open the Photo Booth Studio to take your first photo strip and save it here.
                </p>
                <Link href="/studio" className="mt-4 inline-block">
                  <Button size="sm">Launch Studio</Button>
                </Link>
              </div>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                {creations.map((item) => (
                  <Link
                    key={item._id}
                    href="/creations"
                    className="group overflow-hidden rounded-2xl border border-[#E5E0D8] bg-[#FAF8F5] p-3 transition hover:shadow-md"
                  >
                    <div className="flex h-44 items-center justify-center overflow-hidden rounded-xl bg-[#F1EEEA]">
                      {item.imageUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="max-h-full w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                        />
                      )}
                    </div>
                    <p className="mt-2.5 truncate text-xs font-bold text-[#222222]">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-[#85817D]">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </Card>

          {/* Recent Booth Sessions */}
          {sessions && sessions.length > 0 && (
            <Card className="p-6">
              <h2 className="text-lg font-bold text-[#222222]">
                Recent Studio Sessions
              </h2>
              <div className="mt-4 divide-y divide-[#E5E0D8]">
                {sessions.map((sess) => (
                  <div
                    key={sess._id}
                    className="flex items-center justify-between py-2.5 text-xs"
                  >
                    <span className="inline-flex items-center gap-2 font-semibold text-[#222222]">
                      <Timer className="h-3.5 w-3.5 text-[#85817D]" />
                      {sess.captureMode} • {sess.layoutId}
                    </span>
                    <span className="text-[#85817D]">
                      {sess.filter.toUpperCase()} •{" "}
                      {new Date(sess.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}
    </AppShell>
  );
}
