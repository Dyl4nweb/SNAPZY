"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import { Check, ShieldCheck, Sparkles } from "lucide-react";
import { api } from "@convex/_generated/api";
import { Badge, Card, Skeleton } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatPlanPrice } from "@/lib/format-currency";

export default function PricingPage() {
  const plans = useQuery(api.plans.listActivePlans);
  const settings = useQuery(api.settings.getPublicSiteSettings);
  const gcashNumber = settings?.gcashNumber ?? "09617415050";

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl text-center">
        <Badge tone="pink">
          <Sparkles className="h-3.5 w-3.5" />
          7 Days of SNAPZY Pro — Free
        </Badge>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[#222222] sm:text-5xl">
          Start creating free. Upgrade only if you want more.
        </h1>
        <p className="mt-4 text-base text-[#85817D] sm:text-lg">
          Every new account starts with an automatic 7-day Pro trial with zero
          card details required. When the trial expires, you smoothly transition
          to the Free plan — never charged automatically.
        </p>
      </div>

      {plans === undefined ? (
        <div className="mt-14 grid gap-6 md:grid-cols-2">
          <Skeleton className="h-[460px] w-full rounded-3xl" />
          <Skeleton className="h-[460px] w-full rounded-3xl" />
        </div>
      ) : (
        <div className="mt-14 grid gap-8 md:grid-cols-2">
          {plans.map((plan) => {
            const isPro = plan.slug === "pro";
            return (
              <Card
                key={plan.slug}
                variant={isPro ? "dark" : "default"}
                className={`flex flex-col justify-between p-8 sm:p-10 ${
                  isPro ? "shadow-2xl" : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-2xl font-bold">{plan.name}</h2>
                    {isPro && (
                      <Badge tone="pink">
                        {plan.trialDays ?? 7}-Day Free Trial
                      </Badge>
                    )}
                  </div>

                  <p
                    className={`mt-2 text-sm leading-relaxed ${
                      isPro ? "text-[#A7A29D]" : "text-[#85817D]"
                    }`}
                  >
                    {plan.description}
                  </p>

                  <div className="mt-6 flex items-baseline gap-2 border-b border-current/10 pb-6">
                    {plan.slug === "free" ? (
                      <span className="text-4xl font-extrabold">Free forever</span>
                    ) : plan.isPriceConfigured ? (
                      <div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-4xl font-extrabold">
                            {formatPlanPrice(plan.price, plan.currency)}
                          </span>
                          <span className="text-sm text-[#A7A29D]">
                            / {plan.billingInterval}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#A7A29D]">
                          7-day free trial included • Avail via GCash ({gcashNumber})
                        </p>
                      </div>
                    ) : (
                      <div>
                        <span className="text-2xl font-extrabold text-[#E9AFC0]">
                          Included Free for {plan.trialDays ?? 7} Days
                        </span>
                        <p className="mt-1 text-xs text-[#A7A29D]">
                          Avail anytime via GCash ({gcashNumber}) inside your
                          Billing page.
                        </p>
                      </div>
                    )}
                  </div>

                  <ul className="mt-6 space-y-3.5">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-3 text-sm">
                        <Check
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            isPro ? "text-[#E9AFC0]" : "text-[#222222]"
                          }`}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <div
                    className={`mt-6 rounded-2xl p-4 text-xs ${
                      isPro ? "bg-white/5 text-[#D6D1CB]" : "bg-[#F1EEEA] text-[#85817D]"
                    }`}
                  >
                    Gallery capacity:{" "}
                    <strong className={isPro ? "text-white" : "text-[#222222]"}>
                      {plan.limits.maxSavedCreations} saved creations
                    </strong>{" "}
                    • High-res 2x export:{" "}
                    <strong className={isPro ? "text-white" : "text-[#222222]"}>
                      {plan.limits.allowHighResExport ? "Included" : "Standard"}
                    </strong>
                  </div>
                </div>

                <div className="mt-8">
                  <Link href={isPro ? "/sign-up" : "/studio"}>
                    <Button
                      variant={isPro ? "accent" : "secondary"}
                      size="lg"
                      className="w-full"
                    >
                      {isPro ? "Start 7-Day Free Trial" : "Open Free Studio"}
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <div className="mt-12 flex items-center justify-center gap-2 text-xs text-[#85817D]">
        <ShieldCheck className="h-4 w-4 text-[#222222]" />
        <span>
          No credit card required to start. Automatic downgrade to Free when trial ends.
        </span>
      </div>
    </div>
  );
}
