"use client";

import React, { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Mail, MessageSquare, Send, CheckCircle2 } from "lucide-react";
import { api } from "@convex/_generated/api";
import { Badge, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/shared/toast-provider";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter at least 2 characters."),
  email: z.string().trim().email("Please enter a valid email address."),
  subject: z.string().trim().min(3, "Please enter a brief subject."),
  message: z
    .string()
    .trim()
    .min(10, "Please share a bit more detail (at least 10 characters)."),
});

type ContactValues = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const settings = useQuery(api.settings.getPublicSiteSettings);
  const submitMessage = useMutation(api.settings.submitContactMessage);
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (values: ContactValues) => {
    try {
      await submitMessage(values);
      setSubmitted(true);
      reset();
      toast({
        title: "Message sent",
        description: "Thanks for reaching out! We will reply soon.",
        tone: "success",
      });
    } catch (err) {
      toast({
        title: "Could not send message",
        description:
          err instanceof Error ? err.message : "Please try again in a moment.",
        tone: "error",
      });
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-5">
          <Badge tone="lavender">Contact SNAPZY</Badge>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[#222222]">
            Questions, feedback, or studio ideas?
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#85817D]">
            Send us a note about SNAPZY templates, camera compatibility,
            subscriptions, or creator partnerships.
          </p>

          <Card className="mt-8 space-y-4 p-6">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 text-[#222222]" />
              <div>
                <p className="text-xs font-semibold text-[#85817D] uppercase">
                  Support Email
                </p>
                <a
                  href={`mailto:${settings?.contactEmail ?? "hello@snapzy.app"}`}
                  className="text-sm font-semibold text-[#222222] hover:underline"
                >
                  {settings?.contactEmail ?? "hello@snapzy.app"}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MessageSquare className="mt-0.5 h-5 w-5 text-[#222222]" />
              <div>
                <p className="text-xs font-semibold text-[#85817D] uppercase">
                  Response Window
                </p>
                <p className="text-sm text-[#222222]">
                  Typically within 1 business day
                </p>
              </div>
            </div>
          </Card>
        </div>

        <div className="md:col-span-7">
          <Card className="p-6 sm:p-8">
            {submitted ? (
              <div className="py-10 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
                <h2 className="mt-4 text-2xl font-bold text-[#222222]">
                  We got your message!
                </h2>
                <p className="mt-2 text-sm text-[#85817D]">
                  Our team has logged your note and will reply to your email.
                </p>
                <Button
                  variant="secondary"
                  className="mt-6"
                  onClick={() => setSubmitted(false)}
                >
                  Send another message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-sm font-semibold text-[#222222]"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    {...register("name")}
                    placeholder="Alex Rivera"
                    className="mt-1.5 w-full rounded-2xl border border-[#D8D2C9] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#222222] focus:outline-none"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-rose-600">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-sm font-semibold text-[#222222]"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    {...register("email")}
                    placeholder="alex@example.com"
                    className="mt-1.5 w-full rounded-2xl border border-[#D8D2C9] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#222222] focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-rose-600">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-sm font-semibold text-[#222222]"
                  >
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    {...register("subject")}
                    placeholder="Question about SNAPZY Pro"
                    className="mt-1.5 w-full rounded-2xl border border-[#D8D2C9] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#222222] focus:outline-none"
                  />
                  {errors.subject && (
                    <p className="mt-1 text-xs text-rose-600">
                      {errors.subject.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-semibold text-[#222222]"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    {...register("message")}
                    placeholder="Tell us how we can help..."
                    className="mt-1.5 w-full rounded-2xl border border-[#D8D2C9] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#222222] focus:outline-none"
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs text-rose-600">
                      {errors.message.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  size="lg"
                  loading={isSubmitting}
                  className="w-full"
                >
                  <Send className="h-4 w-4" />
                  Send Message
                </Button>
              </form>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
