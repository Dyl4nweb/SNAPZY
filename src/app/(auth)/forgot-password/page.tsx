"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation } from "convex/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { KeyRound, MailCheck } from "lucide-react";
import { api } from "@convex/_generated/api";
import { useEmailAuth } from "@/hooks/use-email-auth";
import { Badge, Card, Skeleton } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/shared/toast-provider";

const requestSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
});

const resetSchema = z.object({
  resetCode: z.string().trim().min(8, "Please enter your recovery code."),
  newPassword: z.string().min(8, "New password must be at least 8 characters."),
});

function ForgotPasswordInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCode = searchParams.get("code") || "";

  const startRecovery = useMutation(api.auth.startPasswordRecovery);
  const { completeRecovery, pending } = useEmailAuth();
  const { toast } = useToast();

  const [step, setStep] = useState<"request" | "complete">(
    initialCode ? "complete" : "request",
  );
  const [emailConfigured, setEmailConfigured] = useState<boolean>(true);
  const [serverError, setServerError] = useState<string | null>(null);

  const requestForm = useForm<z.infer<typeof requestSchema>>({
    resolver: zodResolver(requestSchema),
  });

  const resetForm = useForm<z.infer<typeof resetSchema>>({
    resolver: zodResolver(resetSchema),
    defaultValues: {
      resetCode: initialCode,
      newPassword: "",
    },
  });

  const onRequestSubmit = async (values: z.infer<typeof requestSchema>) => {
    setServerError(null);
    try {
      const res = await startRecovery({ email: values.email });
      setEmailConfigured(res.emailConfigured);
      setStep("complete");
      toast({
        title: "Recovery request processed",
        description: res.emailConfigured
          ? "Check your inbox for a 10-minute reset link."
          : "Email delivery is not configured yet on this server.",
        tone: "info",
      });
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Could not start recovery.",
      );
    }
  };

  const onResetSubmit = async (values: z.infer<typeof resetSchema>) => {
    setServerError(null);
    const res = await completeRecovery(values);
    if (!res.ok) {
      setServerError(res.message);
      return;
    }
    toast({ title: "Password updated and signed in", tone: "success" });
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <Card className="p-7 shadow-xl sm:p-8">
      <Badge tone="default">Account Recovery</Badge>
      <h1 className="mt-3 text-2xl font-extrabold text-[#222222]">
        Reset your password
      </h1>
      <p className="mt-1.5 text-sm text-[#85817D]">
        {step === "request"
          ? "Enter your account email and we will prepare a 10-minute recovery code."
          : "Enter your recovery code and choose a new password."}
      </p>

      {serverError && (
        <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {serverError}
        </div>
      )}

      {step === "request" ? (
        <form
          onSubmit={requestForm.handleSubmit(onRequestSubmit)}
          className="mt-6 space-y-4"
        >
          <div>
            <label
              htmlFor="recovery-email"
              className="block text-xs font-semibold text-[#222222]"
            >
              Account Email
            </label>
            <input
              id="recovery-email"
              type="email"
              {...requestForm.register("email")}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-2xl border border-[#D8D2C9] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#222222] focus:outline-none"
            />
            {requestForm.formState.errors.email && (
              <p className="mt-1 text-xs text-rose-600">
                {requestForm.formState.errors.email.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            size="lg"
            loading={requestForm.formState.isSubmitting}
            className="w-full"
          >
            <MailCheck className="h-4 w-4" />
            Send Recovery Instructions
          </Button>
        </form>
      ) : (
        <div className="mt-5 space-y-4">
          {!emailConfigured && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              Resend email delivery (<code>RESEND_API_KEY</code>) is not configured
              yet on this deployment. Once configured, recovery emails arrive
              automatically.
            </div>
          )}

          <form
            onSubmit={resetForm.handleSubmit(onResetSubmit)}
            className="space-y-4"
          >
            <div>
              <label
                htmlFor="reset-code"
                className="block text-xs font-semibold text-[#222222]"
              >
                Recovery Code
              </label>
              <input
                id="reset-code"
                type="text"
                {...resetForm.register("resetCode")}
                placeholder="Paste your 32-character code"
                className="mt-1.5 w-full rounded-2xl border border-[#D8D2C9] bg-[#FAF8F5] px-4 py-2.5 font-mono text-xs focus:border-[#222222] focus:outline-none"
              />
              {resetForm.formState.errors.resetCode && (
                <p className="mt-1 text-xs text-rose-600">
                  {resetForm.formState.errors.resetCode.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="new-password"
                className="block text-xs font-semibold text-[#222222]"
              >
                New Password
              </label>
              <input
                id="new-password"
                type="password"
                {...resetForm.register("newPassword")}
                placeholder="At least 8 characters"
                className="mt-1.5 w-full rounded-2xl border border-[#D8D2C9] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#222222] focus:outline-none"
              />
              {resetForm.formState.errors.newPassword && (
                <p className="mt-1 text-xs text-rose-600">
                  {resetForm.formState.errors.newPassword.message}
                </p>
              )}
            </div>

            <Button type="submit" size="lg" loading={pending} className="w-full">
              <KeyRound className="h-4 w-4" />
              Update Password
            </Button>
          </form>
        </div>
      )}

      <p className="mt-6 text-center text-xs text-[#85817D]">
        Remembered your password?{" "}
        <Link
          href="/sign-in"
          className="font-bold text-[#222222] underline underline-offset-4"
        >
          Back to Sign In
        </Link>
      </p>
    </Card>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-3xl" />}>
      <ForgotPasswordInner />
    </Suspense>
  );
}
