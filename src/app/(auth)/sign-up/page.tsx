"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { useEmailAuth } from "@/hooks/use-email-auth";
import { Badge, Card, Skeleton } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/shared/toast-provider";

const signUpSchema = z.object({
  name: z.string().trim().min(2, "Display name must be at least 2 characters."),
  email: z.string().trim().email("Please enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(100, "Password must be 100 characters or fewer.")
    .refine(
      (val) => !/^\s|\s$/u.test(val),
      "Password cannot start or end with spaces.",
    ),
});

type SignUpValues = z.infer<typeof signUpSchema>;

function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectAfter = searchParams.get("redirect");
  const { signUp, pending } = useEmailAuth();
  const { toast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
  });

  const onSubmit = async (values: SignUpValues) => {
    setServerError(null);
    const result = await signUp(values);
    if (!result.ok) {
      setServerError(result.message);
      return;
    }
    toast({
      title: "7-Day SNAPZY Pro Trial Activated!",
      description: "Welcome to SNAPZY — personalize your studio profile.",
      tone: "success",
    });
    router.push(
      redirectAfter
        ? `/onboarding?redirect=${encodeURIComponent(redirectAfter)}`
        : "/onboarding",
    );
    router.refresh();
  };

  return (
    <Card className="p-7 shadow-xl sm:p-8">
      <Badge tone="pink">
        <Sparkles className="h-3.5 w-3.5" />
        7 Days of SNAPZY Pro — Free
      </Badge>
      <h1 className="mt-3 text-2xl font-extrabold text-[#222222]">
        Create your SNAPZY account
      </h1>
      <p className="mt-1.5 text-sm text-[#85817D]">
        Your 7-day Pro trial starts automatically. No card required.
      </p>

      {serverError && (
        <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="signup-name"
            className="block text-xs font-semibold text-[#222222]"
          >
            Display Name
          </label>
          <input
            id="signup-name"
            type="text"
            autoComplete="name"
            {...register("name")}
            placeholder="Maya Lin"
            className="mt-1.5 w-full rounded-2xl border border-[#D8D2C9] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#222222] focus:outline-none"
          />
          {errors.name && (
            <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="signup-email"
            className="block text-xs font-semibold text-[#222222]"
          >
            Email
          </label>
          <input
            id="signup-email"
            type="email"
            autoComplete="email"
            {...register("email")}
            placeholder="maya@example.com"
            className="mt-1.5 w-full rounded-2xl border border-[#D8D2C9] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#222222] focus:outline-none"
          />
          {errors.email && (
            <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="signup-password"
            className="block text-xs font-semibold text-[#222222]"
          >
            Password (8+ characters)
          </label>
          <input
            id="signup-password"
            type="password"
            autoComplete="new-password"
            {...register("password")}
            placeholder="Create a strong password"
            className="mt-1.5 w-full rounded-2xl border border-[#D8D2C9] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#222222] focus:outline-none"
          />
          {errors.password && (
            <p className="mt-1 text-xs text-rose-600">
              {errors.password.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          size="lg"
          variant="primary"
          loading={pending}
          className="mt-2 w-full"
        >
          Start 7-Day Free Trial
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-[#85817D]">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
        No automatic charges after your 7-day trial expires.
      </div>

      <p className="mt-5 text-center text-xs text-[#85817D]">
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="font-bold text-[#222222] underline underline-offset-4"
        >
          Sign in
        </Link>
      </p>
    </Card>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[460px] w-full rounded-3xl" />}>
      <SignUpForm />
    </Suspense>
  );
}
