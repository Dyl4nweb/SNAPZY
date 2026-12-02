"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Camera,
  Check,
  Download,
  Frame,
  Images,
  Palette,
  ShieldCheck,
  Sliders,
  Sparkles,
  Sticker,
  Timer,
} from "lucide-react";
import { api } from "@convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/card";
import { TemplateStripArtwork } from "@/components/shared/photo-strip-preview";
import { formatPlanPrice } from "@/lib/format-currency";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Open Your Camera",
    description:
      "Grant instant camera access from any laptop webcam or mobile front/rear camera. Nothing records automatically.",
    icon: Camera,
    accent: "bg-[#E9AFC0]/25 text-[#6D2E42]",
  },
  {
    step: "02",
    title: "Capture Your Moments",
    description:
      "Pick a 3s, 5s, or 10s countdown timer and snap single shots, 3-pose strips, 4-pose strips, or 6-frame collages.",
    icon: Timer,
    accent: "bg-[#B8A8DD]/25 text-[#413264]",
  },
  {
    step: "03",
    title: "Customize and Download",
    description:
      "Style frames, filters, stickers, and captions in our live editor, then export crisp PNG/JPG files or save to your gallery.",
    icon: Download,
    accent: "bg-[#F1EEEA] text-[#222222]",
  },
];

const FEATURE_HIGHLIGHTS = [
  {
    title: "Instant Camera Access",
    description: "Switch seamlessly between desktop webcams and mobile front or rear lenses.",
    icon: Camera,
  },
  {
    title: "Countdown Timer",
    description: "3s, 5s, 10s, or instant shutter with crisp animated booth cues.",
    icon: Timer,
  },
  {
    title: "Multiple Photo Captures",
    description: "Capture 1, 3, 4, or 6 poses in sequence and retake any single shot.",
    icon: Images,
  },
  {
    title: "Creative Photo Strip Layouts",
    description: "Classic vertical strips, Polaroid frames, film negatives, and square grids.",
    icon: Frame,
  },
  {
    title: "Beautiful Filters",
    description: "Original, B&W, Vintage, Warm, Cool, Soft, Retro, Sepia, plus fine sliders.",
    icon: Sliders,
  },
  {
    title: "Custom Backgrounds",
    description: "Tune frame colors, border thickness, photo spacing, and corner roundness.",
    icon: Palette,
  },
  {
    title: "Stickers and Decorations",
    description: "Add hearts, stars, flowers, sparkles, and custom photo strip captions.",
    icon: Sticker,
  },
  {
    title: "High-Quality Downloads",
    description: "Client-side Canvas rendering exports sharp PNG and JPG keepsakes instantly.",
    icon: Download,
  },
];

export default function LandingPage() {
  const settings = useQuery(api.settings.getPublicSiteSettings);
  const templates = useQuery(api.templates.listPublishedTemplates, {});
  const plans = useQuery(api.plans.listActivePlans);

  const heroTitle =
    settings?.heroTitle ?? "Your camera. Your creativity. Your SNAPZY moment.";
  const heroDescription =
    settings?.heroDescription ??
    "Turn ordinary moments into unforgettable photo strips. Take pictures, explore creative layouts, and create your own photo booth experience right from your browser.";

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#E5E0D8] studio-grid-bg">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-12 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6"
          >
            <Badge tone="pink" className="mb-5">
              <Sparkles className="h-3.5 w-3.5" />
              7 Days of SNAPZY Pro — Free Trial
            </Badge>
            <h1 className="text-4xl font-extrabold tracking-tight text-[#222222] sm:text-5xl lg:text-6xl lg:leading-[1.06]">
              {heroTitle}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#85817D] sm:text-lg">
              {heroDescription}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link href="/sign-up">
                <Button size="lg" variant="primary">
                  Start Free Trial
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/templates">
                <Button size="lg" variant="secondary">
                  Explore Templates
                </Button>
              </Link>
              <Link href="/studio">
                <Button size="lg" variant="outline">
                  <Camera className="h-4 w-4" />
                  Try Studio Now
                </Button>
              </Link>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-5 text-xs font-medium text-[#85817D]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#222222]" />
                No payment method needed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Camera className="h-4 w-4 text-[#222222]" />
                Runs directly in your browser
              </span>
            </div>
          </motion.div>

          {/* Interactive Photo Booth Studio & Strip Composition Preview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="relative lg:col-span-6"
          >
            <div className="relative rounded-[2rem] border border-[#E5E0D8] bg-[#FFFFFF] p-5 shadow-xl sm:p-6">
              <div className="flex items-center justify-between border-b border-[#E5E0D8] pb-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E9AFC0]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#B8A8DD]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#D8D2C9]" />
                  <span className="ml-2 font-mono text-xs font-medium text-[#85817D]">
                    SNAPZY STUDIO • LIVE BOOTH
                  </span>
                </div>
                <Badge tone="lavender">4-Pose Strip</Badge>
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-12">
                {/* Simulated Live Viewfinder Card */}
                <div className="flex flex-col justify-between rounded-2xl border border-[#E5E0D8] bg-[#171717] p-4 text-[#FAF8F5] sm:col-span-7">
                  <div className="flex items-center justify-between text-[11px] text-[#A7A29D]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-[#E9AFC0]" />
                      Camera Ready
                    </span>
                    <span className="font-mono">3s TIMER</span>
                  </div>

                  <div className="my-4 flex aspect-[4/3] items-center justify-center rounded-xl border border-white/10 bg-[#252322] p-4">
                    <div className="text-center">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E9AFC0]/20 text-[#E9AFC0]">
                        <Camera className="h-7 w-7" />
                      </div>
                      <p className="mt-3 font-serif text-xl italic text-[#FAF8F5]">
                        Smile on 3...
                      </p>
                      <p className="mt-1 text-xs text-[#A7A29D]">
                        Pose 2 of 4 • Soft Filter
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex gap-1.5">
                      <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px]">
                        Warm
                      </span>
                      <span className="rounded-full bg-[#E9AFC0] px-2.5 py-1 text-[11px] font-semibold text-[#171717]">
                        Soft
                      </span>
                      <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px]">
                        B&W
                      </span>
                    </div>
                    <Link href="/studio">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF8F5] px-3 py-1 text-[11px] font-semibold text-[#171717] transition hover:bg-[#E9AFC0]">
                        Launch
                        <ArrowRight className="h-3 w-3" />
                      </span>
                    </Link>
                  </div>
                </div>

                {/* Output Photo Strip Composition */}
                <div className="flex items-center justify-center rounded-2xl bg-[#F1EEEA] p-4 sm:col-span-5">
                  <div className="-rotate-2 transition-transform duration-300 hover:rotate-0">
                    <TemplateStripArtwork
                      compact
                      config={{
                        layoutId: "classic-strip-4",
                        photoCount: 4,
                        backgroundColor: "#FAF8F5",
                        borderColor: "#E9AFC0",
                        borderThickness: 18,
                        photoSpacing: 12,
                        cornerRadius: 10,
                        aspectRatio: "4:3",
                        defaultFilter: "soft",
                        captionText: "SNAPZY • 2026",
                        captionColor: "#222222",
                        defaultStickers: [
                          { type: "heart", x: 0.14, y: 0.06, size: 22, rotation: -12 },
                          { type: "sparkle", x: 0.88, y: 0.93, size: 22, rotation: 10 },
                        ],
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <Badge tone="default">How It Works</Badge>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#222222] sm:text-4xl">
            From browser camera to keepsake strip in three easy steps.
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.step}
                className="p-7 transition-transform duration-200 hover:-translate-y-1"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${item.accent}`}
                  >
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="font-mono text-sm font-bold text-[#85817D]">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-6 text-xl font-bold text-[#222222]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#85817D]">
                  {item.description}
                </p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Features Section */}
      <section className="border-y border-[#E5E0D8] bg-[#F1EEEA]/70 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge tone="lavender">Studio Capabilities</Badge>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#222222] sm:text-4xl">
                Built like a real creative photo booth.
              </h2>
            </div>
            <Link href="/features">
              <Button variant="outline">
                See all features
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURE_HIGHLIGHTS.map((feat) => {
              const Icon = feat.icon;
              return (
                <Card key={feat.title} className="p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FAF8F5] border border-[#E5E0D8] text-[#222222]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#222222]">
                    {feat.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#85817D]">
                    {feat.description}
                  </p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Template Showcase */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge tone="pink">Template Showcase</Badge>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#222222] sm:text-4xl">
              Curated strips, film frames, and Polaroid layouts.
            </h2>
          </div>
          <Link href="/templates">
            <Button variant="secondary">
              Browse Template Gallery
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {(templates ?? []).slice(0, 4).map((tpl) => (
            <Card
              key={tpl._id}
              className="group flex flex-col justify-between overflow-hidden p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#85817D]">
                    {tpl.category}
                  </span>
                  <Badge tone={tpl.accessLevel === "pro" ? "lavender" : "default"}>
                    {tpl.accessLevel === "pro" ? "Pro" : "Free"}
                  </Badge>
                </div>
                <div className="my-5 flex items-center justify-center rounded-2xl bg-[#F1EEEA] py-5">
                  <div className="transition-transform duration-300 group-hover:scale-[1.03]">
                    <TemplateStripArtwork compact config={tpl.configuration} />
                  </div>
                </div>
                <h3 className="text-base font-bold text-[#222222]">{tpl.name}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#85817D]">
                  {tpl.description}
                </p>
              </div>
              <Link href={`/studio?template=${tpl._id}`} className="mt-5 block">
                <Button variant="outline" size="sm" className="w-full">
                  Use in Studio
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="border-t border-[#E5E0D8] bg-[#F1EEEA]/60 py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <Badge tone="pink">Simple Freemium Plans</Badge>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#222222] sm:text-4xl">
              Start with 7 days of SNAPZY Pro — completely free.
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-[#85817D] sm:text-base">
              No card required to start your trial. When the 7-day Pro trial ends,
              your account automatically transitions to the Free plan with zero charges.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {(plans ?? []).map((plan) => {
              const isPro = plan.slug === "pro";
              return (
                <Card
                  key={plan.slug}
                  variant={isPro ? "dark" : "default"}
                  className={`flex flex-col justify-between p-8 ${
                    isPro ? "shadow-xl" : ""
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-bold">{plan.name}</h3>
                      {isPro && <Badge tone="pink">7-Day Free Trial</Badge>}
                    </div>
                    <p
                      className={`mt-2 text-sm ${
                        isPro ? "text-[#A7A29D]" : "text-[#85817D]"
                      }`}
                    >
                      {plan.description}
                    </p>
                    <div className="mt-6 flex items-baseline gap-2">
                      {plan.slug === "free" ? (
                        <span className="text-3xl font-extrabold">Free</span>
                      ) : plan.isPriceConfigured ? (
                        <>
                          <span className="text-3xl font-extrabold">
                            {formatPlanPrice(plan.price, plan.currency)}
                          </span>
                          <span className="text-sm text-[#A7A29D]">
                            / {plan.billingInterval}
                          </span>
                        </>
                      ) : (
                        <span className="text-2xl font-extrabold text-[#E9AFC0]">
                          7 Days Free Trial • Flexible Pro
                        </span>
                      )}
                    </div>

                    <ul className="mt-6 space-y-3">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5 text-sm">
                          <Check
                            className={`mt-0.5 h-4 w-4 shrink-0 ${
                              isPro ? "text-[#E9AFC0]" : "text-[#222222]"
                            }`}
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8">
                    <Link href={isPro ? "/sign-up" : "/studio"}>
                      <Button
                        variant={isPro ? "accent" : "secondary"}
                        size="lg"
                        className="w-full"
                      >
                        {isPro ? "Start 7-Day Pro Trial" : "Try Free Studio"}
                      </Button>
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-[#171717] px-6 py-16 text-center text-[#FAF8F5] sm:px-12">
          <div className="mx-auto max-w-2xl">
            <p className="font-serif text-2xl italic text-[#E9AFC0]">
              Snap it. Style it. Save it.
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-5xl">
              Your memories deserve a SNAPZY.
            </h2>
            <p className="mt-4 text-sm text-[#A7A29D] sm:text-base">
              Open your camera right in the browser, snap your favorite poses,
              and build custom strips in seconds.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/sign-up">
                <Button size="lg" variant="accent">
                  Start Creating for Free
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/studio">
                <Button size="lg" variant="secondary">
                  Open Photo Booth
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
