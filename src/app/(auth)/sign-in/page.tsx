"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight, Lock } from "lucide-react";
import { useEmailAuth } from "@/hooks/use-email-auth";
import { Badge, Card, Skeleton } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/shared/toast-provider";

const signInSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

type SignInValues = z.infer<typeof signInSchema>;

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect") || "/dashboard";
  const { signIn, pending } = useEmailAuth();
  const { toast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
  });

  const onSubmit = async (values: SignInValues) => {
    setServerError(null);
    const result = await signIn(values);
    if (!result.ok) {
      setServerError(result.message);
      return;
    }
    toast({ title: "Welcome back to SNAPZY", tone: "success" });
    router.push(redirectTarget);
    router.refresh();
  };

  return (
    <Card className="p-7 shadow-xl sm:p-8">
      <Badge tone="lavender">Welcome Back</Badge>
      <h1 className="mt-3 text-2xl font-extrabold text-[#222222]">
        Sign in to SNAPZY
      </h1>
      <p className="mt-1.5 text-sm text-[#85817D]">
        Access your Photo Booth Studio, saved creations, and trial status.
      </p>

      {serverError && (
        <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="signin-email"
            className="block text-xs font-semibold text-[#222222]"
          >
            Email
          </label>
          <input
            id="signin-email"
            type="email"
            autoComplete="email"
            {...register("email")}
            placeholder="you@example.com"
            className="mt-1.5 w-full rounded-2xl border border-[#D8D2C9] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#222222] focus:outline-none"
          />
          {errors.email && (
            <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="signin-password"
              className="block text-xs font-semibold text-[#222222]"
            >
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-[#85817D] hover:text-[#222222] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <input
            id="signin-password"
            type="password"
            autoComplete="current-password"
            {...register("password")}
            placeholder="••••••••"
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
          loading={pending}
          className="mt-2 w-full"
        >
          <Lock className="h-4 w-4" />
          Sign In
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      <p className="mt-6 text-center text-xs text-[#85817D]">
        New to SNAPZY?{" "}
        <Link
          href="/sign-up"
          className="font-bold text-[#222222] underline underline-offset-4"
        >
          Start your 7-day free trial
        </Link>
      </p>
    </Card>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-3xl" />}>
      <SignInForm />
    </Suspense>
  );
}
