"use client";

import React, { useState } from "react";
import { useAction, useMutation, useQuery } from "convex/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Check,
  Copy,
  CreditCard,
  Download,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { AppShell } from "@/components/dashboard/app-shell";
import { Badge, Card, Skeleton } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/shared/toast-provider";
import { formatPlanPrice } from "@/lib/format-currency";
import { compressImageFile } from "@/lib/compress-image";

const gcashSchema = z.object({
  senderName: z.string().trim().min(2, "Enter the sender name on GCash."),
  senderGcashNumber: z
    .string()
    .trim()
    .regex(
      /^(\+?63|0)?9\d{9}$/,
      "Enter a valid Philippine mobile number (e.g. 09XXXXXXXXX).",
    ),
  referenceNumber: z
    .string()
    .trim()
    .min(6, "Enter the GCash reference number (at least 6 characters).")
    .max(24, "Reference number is too long."),
  amountPaid: z.string().optional(),
});

type GcashValues = z.infer<typeof gcashSchema>;

export default function BillingPage() {
  const { toast } = useToast();
  const billing = useQuery(api.subscriptions.getMyBillingState);
  const siteSettings = useQuery(api.settings.getPublicSiteSettings);
  const myPaymentRequests = useQuery(api.payments.listMyPaymentRequests);

  const startCheckout = useAction(api.subscriptions.createUpgradeCheckoutSession);
  const generateReceiptUpload = useMutation(
    api.payments.generateGcashReceiptUploadUrl,
  );
  const submitGcashPayment = useMutation(api.payments.submitGcashPayment);

  const [checkingOut, setCheckingOut] = useState(false);
  const [copied, setCopied] = useState(false);
  const [receiptStorageId, setReceiptStorageId] = useState<
    Id<"_storage"> | undefined
  >();
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [qrZoomOpen, setQrZoomOpen] = useState(false);

  const gcashNumber = siteSettings?.gcashNumber ?? "09617415050";
  const gcashAccountName = siteSettings?.gcashAccountName ?? "SNAPZY";
  const gcashQrUrl = siteSettings?.gcashQrUrl ?? null;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<GcashValues>({
    resolver: zodResolver(gcashSchema),
  });

  const handleCopyGcash = async () => {
    try {
      await navigator.clipboard.writeText(gcashNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({ title: `Copied GCash number ${gcashNumber}`, tone: "success" });
    } catch {
      toast({ title: `GCash Number: ${gcashNumber}`, tone: "info" });
    }
  };

  const handleReceiptUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid receipt file",
        description: "Please upload an image screenshot.",
        tone: "error",
      });
      return;
    }

    setUploadingReceipt(true);
    try {
      const compressed = await compressImageFile(file, {
        maxDimension: 1200,
        quality: 0.8,
      });
      const uploadUrl = await generateReceiptUpload();
      const resp = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": "image/jpeg" },
        body: compressed,
      });
      if (!resp.ok) throw new Error("Upload failed");
      const { storageId } = (await resp.json()) as {
        storageId: Id<"_storage">;
      };
      setReceiptStorageId(storageId);
      toast({ title: "Receipt screenshot attached", tone: "success" });
    } catch (err) {
      toast({
        title: "Receipt upload failed",
        description: err instanceof Error ? err.message : "Try again shortly.",
        tone: "error",
      });
    } finally {
      setUploadingReceipt(false);
    }
  };

  const onSubmitGcash = async (values: GcashValues) => {
    try {
      const parsedAmount = values.amountPaid
        ? Number(values.amountPaid)
        : undefined;
      await submitGcashPayment({
        senderName: values.senderName,
        senderGcashNumber: values.senderGcashNumber,
        referenceNumber: values.referenceNumber,
        amountPaid:
          parsedAmount && !Number.isNaN(parsedAmount)
            ? parsedAmount
            : undefined,
        receiptStorageId,
      });
      reset();
      setReceiptStorageId(undefined);
      toast({
        title: "GCash payment submitted for verification",
        description:
          "Your Pro access will activate once an admin verifies your reference number.",
        tone: "success",
      });
    } catch (err) {
      toast({
        title: "Could not submit GCash payment",
        description: err instanceof Error ? err.message : "Please try again.",
        tone: "error",
      });
    }
  };

  const handleUpgrade = async () => {
    setCheckingOut(true);
    try {
      const result = await startCheckout({ returnPath: "/billing" });
      if (result.configured && result.checkoutUrl) {
        window.location.href = result.checkoutUrl;
        return;
      }
      toast({
        title: "Use GCash below to avail SNAPZY Pro",
        description: `Send payment to GCash ${gcashNumber} and submit your reference number below.`,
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
              View your current plan, 7-day trial status, and avail SNAPZY Pro
              via GCash.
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

                {billing.entitlements.subscriptionEndsAt && (
                  <p className="mt-1 text-xs text-[#85817D]">
                    Pro active until:{" "}
                    {new Date(
                      billing.entitlements.subscriptionEndsAt,
                    ).toLocaleDateString()}
                  </p>
                )}
              </div>

              {billing.billingConfigured &&
                billing.entitlements.status !== "active" && (
                  <Button
                    variant="primary"
                    loading={checkingOut}
                    onClick={() => void handleUpgrade()}
                  >
                    <CreditCard className="h-4 w-4 text-[#E9AFC0]" />
                    Pay by Card (Stripe)
                  </Button>
                )}
            </div>

            <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#E5E0D8] bg-[#F1EEEA] p-4 text-xs text-[#222222]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <div>
                <p className="font-semibold">
                  Zero automatic charges during or after your 7-day trial
                </p>
                <p className="mt-0.5 text-[#85817D]">
                  When your 7-day Pro trial expires, you move automatically to
                  the Free plan. To avail Pro anytime, send via GCash below and
                  submit your reference number for verification.
                </p>
              </div>
            </div>
          </Card>

          {/* GCash Avail Pro Card */}
          <Card className="p-6 sm:p-8">
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-5">
                <Badge tone="pink">
                  <Smartphone className="h-3.5 w-3.5" />
                  Avail Pro via GCash
                </Badge>
                <h2 className="text-xl font-extrabold text-[#222222]">
                  Send payment to our official GCash
                </h2>
                <p className="text-xs leading-relaxed text-[#85817D]">
                  Transfer your Pro subscription payment to the GCash number
                  below, then submit your GCash reference number so our admin
                  can verify and activate your SNAPZY Pro plan.
                </p>

                <div className="rounded-2xl border border-[#171717] bg-[#171717] p-5 text-[#FAF8F5]">
                  <p className="text-[11px] font-semibold tracking-wider text-[#E9AFC0] uppercase">
                    GCash Account ({gcashAccountName})
                  </p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                    <span className="font-mono text-xl font-extrabold tracking-wide sm:text-2xl">
                      {gcashNumber}
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="accent"
                      onClick={() => void handleCopyGcash()}
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                <ol className="space-y-2 text-xs text-[#85817D]">
                  <li>
                    1. Open GCash &rarr;{" "}
                    {gcashQrUrl ? "Scan QR or Express Send" : "Send Money \u2192 Express Send"}.
                  </li>
                  <li>
                    2. Enter <strong className="text-[#222222]">{gcashNumber}</strong>{" "}
                    (Amount: <strong className="text-[#222222]">₱299</strong>).
                  </li>
                  <li>3. Save your Reference No. and submit the form here.</li>
                </ol>

                {gcashQrUrl ? (
                  <div className="rounded-2xl border border-[#E5E0D8] bg-[#FAF8F5] p-4 text-center">
                    <button
                      type="button"
                      onClick={() => setQrZoomOpen(true)}
                      className="mx-auto block cursor-pointer overflow-hidden rounded-2xl border border-[#E5E0D8] bg-white p-2 shadow-xs transition hover:scale-[1.02]"
                      title="Click to enlarge GCash QR"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={gcashQrUrl}
                        alt="SNAPZY GCash QR Code"
                        className="mx-auto h-44 w-44 object-contain"
                      />
                    </button>
                    <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => setQrZoomOpen(true)}
                      >
                        <QrCode className="h-3.5 w-3.5" />
                        Enlarge QR
                      </Button>
                      <a
                        href={gcashQrUrl}
                        download="snapzy-gcash-qr.jpg"
                        className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#D8D2C9] bg-white px-3 text-xs font-semibold text-[#222222] hover:bg-[#F1EEEA]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Save QR
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 rounded-2xl border border-dashed border-[#D8D2C9] bg-[#FAF8F5] p-3.5 text-xs text-[#85817D]">
                    <QrCode className="h-6 w-6 shrink-0 text-[#85817D]" />
                    <span>
                      Pay easily via Express Send to{" "}
                      <strong className="text-[#222222]">{gcashNumber}</strong>{" "}
                      ({gcashAccountName}).
                    </span>
                  </div>
                )}
              </div>

              <form
                onSubmit={handleSubmit(onSubmitGcash)}
                className="space-y-4 lg:col-span-7"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#222222]">
                      Sender GCash Name
                    </label>
                    <input
                      type="text"
                      {...register("senderName")}
                      placeholder="Juan Dela Cruz"
                      className="mt-1.5 w-full rounded-2xl border border-[#D8D2C9] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#222222] focus:outline-none"
                    />
                    {errors.senderName && (
                      <p className="mt-1 text-xs text-rose-600">
                        {errors.senderName.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#222222]">
                      Sender GCash Number
                    </label>
                    <input
                      type="tel"
                      {...register("senderGcashNumber")}
                      placeholder="09XXXXXXXXX"
                      className="mt-1.5 w-full rounded-2xl border border-[#D8D2C9] bg-[#FAF8F5] px-4 py-2.5 font-mono text-sm focus:border-[#222222] focus:outline-none"
                    />
                    {errors.senderGcashNumber && (
                      <p className="mt-1 text-xs text-rose-600">
                        {errors.senderGcashNumber.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#222222]">
                      GCash Reference Number
                    </label>
                    <input
                      type="text"
                      {...register("referenceNumber")}
                      placeholder="e.g. 901234567890"
                      className="mt-1.5 w-full rounded-2xl border border-[#D8D2C9] bg-[#FAF8F5] px-4 py-2.5 font-mono text-sm uppercase focus:border-[#222222] focus:outline-none"
                    />
                    {errors.referenceNumber && (
                      <p className="mt-1 text-xs text-rose-600">
                        {errors.referenceNumber.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#222222]">
                      Amount Sent (PHP, optional)
                    </label>
                    <input
                      type="number"
                      min={1}
                      step="0.01"
                      {...register("amountPaid")}
                      placeholder="299"
                      className="mt-1.5 w-full rounded-2xl border border-[#D8D2C9] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#222222] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-[#D8D2C9] bg-[#FAF8F5] p-3.5">
                  <div>
                    <p className="text-xs font-semibold text-[#222222]">
                      {receiptStorageId
                        ? "Receipt screenshot attached"
                        : "Optional: Attach GCash Receipt Screenshot"}
                    </p>
                    <p className="text-[11px] text-[#85817D]">
                      PNG or JPG up to 3 MB for faster verification
                    </p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#D8D2C9] bg-white px-3.5 py-2 text-xs font-semibold text-[#222222] hover:bg-[#F1EEEA]">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingReceipt ? "Uploading..." : "Upload Receipt"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleReceiptUpload}
                      className="sr-only"
                    />
                  </label>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  loading={isSubmitting}
                  className="w-full"
                >
                  Submit GCash Payment for Verification
                </Button>
              </form>
            </div>

            {myPaymentRequests && myPaymentRequests.length > 0 && (
              <div className="mt-8 border-t border-[#E5E0D8] pt-6">
                <h3 className="text-sm font-bold text-[#222222]">
                  Your GCash Submissions
                </h3>
                <div className="mt-3 space-y-2.5">
                  {myPaymentRequests.map((req) => (
                    <div
                      key={req._id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5E0D8] bg-[#FAF8F5] px-4 py-3 text-xs"
                    >
                      <div>
                        <p className="font-mono font-bold text-[#222222]">
                          Ref: {req.referenceNumber}
                        </p>
                        <p className="text-[#85817D]">
                          Sent to {req.recipientGcashNumber} •{" "}
                          {new Date(req.createdAt).toLocaleDateString()}
                          {req.amountPaid ? ` • PHP ${req.amountPaid}` : ""}
                        </p>
                        {req.adminNote && (
                          <p className="mt-1 text-[#222222]">
                            Note: {req.adminNote}
                          </p>
                        )}
                      </div>
                      <Badge
                        tone={
                          req.status === "approved"
                            ? "success"
                            : req.status === "rejected"
                              ? "warning"
                              : "lavender"
                        }
                      >
                        {req.status === "pending"
                          ? "Pending Verification"
                          : req.status === "approved"
                            ? "Approved"
                            : "Rejected"}
                      </Badge>
                    </div>
                  ))}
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
                          ? `${formatPlanPrice(plan.price, plan.currency)} / ${plan.billingInterval}`
                          : `GCash: ${gcashNumber}`}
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
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {qrZoomOpen && gcashQrUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          onClick={() => setQrZoomOpen(false)}
        >
          <div
            className="relative max-w-sm rounded-3xl bg-white p-5 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setQrZoomOpen(false)}
              className="absolute right-3 top-3 cursor-pointer rounded-full bg-[#F1EEEA] p-1.5 text-[#222222]"
            >
              <X className="h-4 w-4" />
            </button>
            <p className="text-xs font-bold uppercase tracking-wider text-[#85817D]">
              Scan to Pay via GCash
            </p>
            <p className="mt-0.5 text-sm font-bold text-[#222222]">
              {gcashAccountName} • {gcashNumber}
            </p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={gcashQrUrl}
              alt="SNAPZY GCash QR Code"
              className="mx-auto mt-3 max-h-[65vh] w-full rounded-2xl object-contain"
            />
          </div>
        </div>
      )}
    </AppShell>
  );
}
