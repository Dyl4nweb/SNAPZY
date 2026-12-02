"use client";

import React, { useState } from "react";
import { useAction, useQuery } from "convex/react";
import { Check, CreditCard, ShieldCheck, Sparkles } from "lucide-react";
import { api } from "@convex/_generated/api";
import { AppShell } from "@/components/dashboard/app-shell";
import { Badge, Card, Skeleton } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/shared/toast-provider";

export default function BillingPage() {
  const { toast } = useToast();
  const billing = useQuery(api.subscriptions.getMyBillingState);
  const startCheckout = useAction(api.subscriptions.createUpgradeCheckoutSession);
  const [checkingOut, setCheckingOut] = useState(false);

  const handleUpgrade = async () => {
    setCheckingOut(true);
    try {
      const result = await startCheckout({ returnPath: "/billing" });
      if (result.configured && result.checkoutUrl) {
        window.location.href = result.checkoutUrl;
        return;
      }
      toast({
        title: "Payment Provider Pending Configuration",
        description: result.message,
        tone: "info",
      });
    } catch (err) {
      toast({
        title: "Checkout unavailable",
        description: err instanceof Error ? err.message : "Try again later.",
        tone: "error",
      });
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <AppShell>
      {billing === undefined ? (
        <Skeleton className="h-[460px] w-full rounded-3xl" />
      ) : !billing ? null : (
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-extrabold text-[#222222] sm:text-3xl">
              Billing & Subscription
            </h1>
            <p className="mt-1 text-sm text-[#85817D]">
              View your current plan, 7-day trial status, and upgrade options.
            </p>
          </div>

          {/* Current Subscription Card */}
          <Card className="p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold text-[#222222]">
                    {billing.entitlements.planName}
                  </h2>
                  <Badge
                    tone={
                      billing.entitlements.status === "trialing"
                        ? "pink"
                        : billing.entitlements.status === "active"
                          ? "success"
                          : "default"
                    }
                  >
                    {billing.entitlements.status === "trialing"
                      ? `Trialing • ${billing.entitlements.trialDaysRemaining}d left`
                      : billing.entitlements.status === "active"
                        ? "Active Pro"
                        : "Free Plan"}
                  </Badge>
                </div>

                {billing.entitlements.trialStartedAt && (
                  <p className="mt-2 text-xs text-[#85817D]">
                    Trial started:{" "}
                    {new Date(
                      billing.entitlements.trialStartedAt,
                    ).toLocaleDateString()}{" "}
                    •{" "}
                    {billing.entitlements.trialEndsAt &&
                      `Trial ends: ${new Date(
                        billing.entitlements.trialEndsAt,
                      ).toLocaleDateString()}`}
                  </p>
                )}
              </div>

              {billing.entitlements.status !== "active" && (
                <Button
                  variant="primary"
                  loading={checkingOut}
                  onClick={() => void handleUpgrade()}
                >
                  <CreditCard className="h-4 w-4 text-[#E9AFC0]" />
                  Upgrade to SNAPZY Pro
                </Button>
              )}
            </div>

            {!billing.billingConfigured && (
              <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#E5E0D8] bg-[#F1EEEA] p-4 text-xs text-[#222222]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <div>
                  <p className="font-semibold">
                    Zero automatic billing during or after your trial
                  </p>
                  <p className="mt-0.5 text-[#85817D]">
                    Payment checkout activates once Stripe credentials are
                    configured by the platform administrator. Your 7-day Pro
                    trial transitions cleanly to the Free plan upon expiration.
                  </p>
                </div>
              </div>
            )}
          </Card>

          {/* Plan Comparison */}
          <div className="grid gap-6 md:grid-cols-2">
            {billing.plans.map((plan) => {
              const isPro = plan.slug === "pro";
              return (
                <Card
                  key={plan._id}
                  variant={isPro ? "dark" : "default"}
                  className="flex flex-col justify-between p-7"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-bold">{plan.name}</h3>
                      {isPro && (
                        <Badge tone="pink">
                          <Sparkles className="h-3 w-3" />
                          Pro
                        </Badge>
                      )}
                    </div>
                    <p
                      className={`mt-2 text-xs ${
                        isPro ? "text-[#A7A29D]" : "text-[#85817D]"
                      }`}
                    >
                      {plan.description}
                    </p>
                    <p className="mt-5 text-2xl font-extrabold">
                      {plan.slug === "free"
                        ? "Free"
                        : plan.isPriceConfigured
                          ? `$${(plan.price / 100).toFixed(2)} / ${plan.billingInterval}`
                          : "Configured by Admin"}
                    </p>
                    <ul className="mt-5 space-y-2.5 text-sm">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2.5">
                          <Check
                            className={`mt-0.5 h-4 w-4 shrink-0 ${
                              isPro ? "text-[#E9AFC0]" : "text-[#222222]"
                            }`}
                          />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {isPro && billing.entitlements.status !== "active" && (
                    <Button
                      variant="accent"
                      className="mt-6 w-full"
                      loading={checkingOut}
                      onClick={() => void handleUpgrade()}
                    >
                      Upgrade to {plan.name}
                    </Button>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </AppShell>
  );
}
