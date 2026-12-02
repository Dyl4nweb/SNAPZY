"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, MessageSquareHeart, Send, Star, X } from "lucide-react";
import { api } from "@convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/shared/toast-provider";

const feedbackSchema = z.object({
  name: z.string().trim().min(2, "Please enter at least 2 characters."),
  email: z.string().trim().email("Please enter a valid email address."),
  category: z.enum(["praise", "feature", "bug", "general"]),
  message: z
    .string()
    .trim()
    .min(5, "Please share a short note (at least 5 characters).")
    .max(2000, "Message is too long."),
});

type FeedbackValues = z.infer<typeof feedbackSchema>;

const CATEGORIES = [
  { id: "praise" as const, label: "Love it" },
  { id: "feature" as const, label: "Feature Idea" },
  { id: "bug" as const, label: "Bug Report" },
  { id: "general" as const, label: "General" },
];

export function FeedbackForm({ onSuccess }: { onSuccess?: () => void }) {
  const pathname = usePathname();
  const { toast } = useToast();
  const { isAuthenticated } = useConvexAuth();
  const currentUser = useQuery(
    api.users.getCurrentUser,
    isAuthenticated ? {} : "skip",
  );
  const submitFeedback = useMutation(api.feedback.submitFeedback);

  const [rating, setRating] = useState(5);
  const [selectedCategory, setSelectedCategory] =
    useState<FeedbackValues["category"]>("praise");
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FeedbackValues>({
    resolver: zodResolver(feedbackSchema),
    values: {
      name: currentUser?.name || "",
      email: currentUser?.email || "",
      category: selectedCategory,
      message: "",
    },
  });

  const onSubmit = async (values: FeedbackValues) => {
    try {
      await submitFeedback({
        ...values,
        category: selectedCategory,
        rating,
        pagePath: pathname,
      });
      setSubmitted(true);
      reset();
      toast({
        title: "Thank you for your feedback!",
        description: "Your feedback has been emailed to the SNAPZY team.",
        tone: "success",
      });
      onSuccess?.();
    } catch (err) {
      toast({
        title: "Could not send feedback",
        description: err instanceof Error ? err.message : "Try again shortly.",
        tone: "error",
      });
    }
  };

  if (submitted) {
    return (
      <div className="py-8 text-center">
        <CheckCircle2 className="mx-auto h-11 w-11 text-emerald-600" />
        <h3 className="mt-3 text-xl font-bold text-[#222222]">
          Salamat! Feedback received.
        </h3>
        <p className="mt-1.5 text-sm text-[#85817D]">
          We sent your feedback straight to our inbox so we can keep improving
          SNAPZY.
        </p>
        <Button
          variant="secondary"
          size="sm"
          className="mt-5"
          onClick={() => setSubmitted(false)}
        >
          Send another note
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <p className="text-xs font-semibold text-[#222222]">
          How was your SNAPZY experience?
        </p>
        <div className="mt-2 flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              className="cursor-pointer rounded-full p-1 transition hover:scale-110"
              aria-label={`Rate ${star} stars`}
            >
              <Star
                className={`h-6 w-6 ${
                  star <= rating
                    ? "fill-[#E9AFC0] text-[#D65A7E]"
                    : "text-[#D8D2C9]"
                }`}
              />
            </button>
          ))}
          <span className="ml-2 font-mono text-xs font-semibold text-[#85817D]">
            {rating}/5
          </span>
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold text-[#222222]">Category</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                selectedCategory === cat.id
                  ? "bg-[#171717] text-[#FAF8F5]"
                  : "border border-[#E5E0D8] bg-[#FAF8F5] text-[#85817D] hover:text-[#222222]"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-[#222222]">
            Name
          </label>
          <input
            type="text"
            {...register("name")}
            placeholder="Your name"
            className="mt-1 w-full rounded-2xl border border-[#D8D2C9] bg-[#FAF8F5] px-3.5 py-2 text-sm focus:border-[#222222] focus:outline-none"
          />
          {errors.name && (
            <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>
          )}
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#222222]">
            Email
          </label>
          <input
            type="email"
            {...register("email")}
            placeholder="you@example.com"
            className="mt-1 w-full rounded-2xl border border-[#D8D2C9] bg-[#FAF8F5] px-3.5 py-2 text-sm focus:border-[#222222] focus:outline-none"
          />
          {errors.email && (
            <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#222222]">
          Your Feedback
        </label>
        <textarea
          rows={4}
          {...register("message")}
          placeholder="Tell us what you love, ideas for templates, or any bug you noticed..."
          className="mt-1 w-full rounded-2xl border border-[#D8D2C9] bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:border-[#222222] focus:outline-none"
        />
        {errors.message && (
          <p className="mt-1 text-xs text-rose-600">{errors.message.message}</p>
        )}
      </div>

      <Button type="submit" size="lg" loading={isSubmitting} className="w-full">
        <Send className="h-4 w-4" />
        Send Feedback
      </Button>
    </form>
  );
}

export function FeedbackModalTrigger({
  className = "",
  variant = "secondary",
  label = "Send Feedback",
}: {
  className?: string;
  variant?: "primary" | "secondary" | "accent" | "outline" | "ghost";
  label?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size="sm"
        onClick={() => setOpen(true)}
        className={className}
      >
        <MessageSquareHeart className="h-3.5 w-3.5 text-[#D65A7E]" />
        {label}
      </Button>

      <AnimatePresence>
        {open && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-[#171717]/50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              className="relative z-10 w-full max-w-lg"
            >
              <Card className="rounded-b-none p-6 shadow-2xl sm:rounded-3xl sm:p-7">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-extrabold text-[#222222]">
                      Share SNAPZY Feedback
                    </h2>
                    <p className="text-xs text-[#85817D]">
                      Delivered straight to our team via Resend.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="cursor-pointer rounded-full bg-[#F1EEEA] p-1.5 text-[#222222]"
                    aria-label="Close feedback modal"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <FeedbackForm onSuccess={() => setTimeout(() => setOpen(false), 1200)} />
              </Card>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
