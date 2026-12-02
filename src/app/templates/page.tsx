"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useConvexAuth, useQuery } from "convex/react";
import { ArrowRight, Crown, Lock, Sparkles } from "lucide-react";
import { api } from "@convex/_generated/api";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { TemplateStripArtwork } from "@/components/shared/photo-strip-preview";
import { Badge, Card, Skeleton } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const CATEGORIES = [
  "All",
  "Classic",
  "Vintage",
  "Minimalist",
  "Cute",
  "Romantic",
  "Retro",
  "Polaroid",
  "Party",
] as const;

export default function TemplatesGalleryPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [accessFilter, setAccessFilter] = useState<"all" | "free" | "pro">("all");
  const { isAuthenticated } = useConvexAuth();
  const currentUser = useQuery(
    api.users.getCurrentUser,
    isAuthenticated ? {} : "skip",
  );
  const templates = useQuery(api.templates.listPublishedTemplates, {
    category: selectedCategory,
  });

  const filtered = useMemo(() => {
    if (!templates) return [];
    if (accessFilter === "all") return templates;
    return templates.filter((t) => t.accessLevel === accessFilter);
  }, [templates, accessFilter]);

  const userHasPro = Boolean(currentUser?.entitlements?.isPro);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#222222]">
      <SiteHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <Badge tone="lavender">
              <Sparkles className="h-3.5 w-3.5" />
              Templates Library
            </Badge>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[#222222] sm:text-5xl">
              Pick a layout, open the booth, start snapping.
            </h1>
            <p className="mt-3 text-base text-[#85817D]">
              Choose from classic vertical strips, Polaroid frames, 35mm film,
              and party collages. Select any template to load it straight into
              the SNAPZY Studio.
            </p>
          </div>
          <Link href="/studio">
            <Button size="lg">
              Open Blank Studio
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {/* Category + Access Filters */}
        <div className="mt-10 flex flex-col gap-4 border-b border-[#E5E0D8] pb-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  selectedCategory === category
                    ? "bg-[#171717] text-[#FAF8F5]"
                    : "border border-[#E5E0D8] bg-[#FFFFFF] text-[#85817D] hover:bg-[#F1EEEA] hover:text-[#222222]"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 self-start rounded-full border border-[#E5E0D8] bg-[#F1EEEA] p-1">
            {(["all", "free", "pro"] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setAccessFilter(tier)}
                className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-semibold capitalize transition ${
                  accessFilter === tier
                    ? "bg-[#FFFFFF] text-[#222222] shadow-xs"
                    : "text-[#85817D] hover:text-[#222222]"
                }`}
              >
                {tier}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {templates === undefined ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-96 w-full rounded-3xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <Card className="mt-10 p-12 text-center">
            <p className="text-lg font-bold text-[#222222]">
              No templates match this filter yet.
            </p>
            <p className="mt-2 text-sm text-[#85817D]">
              Try switching categories or viewing all access tiers.
            </p>
            <Button
              variant="secondary"
              className="mt-5"
              onClick={() => {
                setSelectedCategory("All");
                setAccessFilter("all");
              }}
            >
              Reset Filters
            </Button>
          </Card>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((tpl) => {
              const locked = tpl.accessLevel === "pro" && isAuthenticated && !userHasPro;
              return (
                <Card
                  key={tpl._id}
                  className="group flex flex-col justify-between p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#85817D]">
                        {tpl.category}
                      </span>
                      <Badge
                        tone={tpl.accessLevel === "pro" ? "lavender" : "default"}
                      >
                        {tpl.accessLevel === "pro" ? (
                          <>
                            <Crown className="h-3 w-3" /> Pro
                          </>
                        ) : (
                          "Free"
                        )}
                      </Badge>
                    </div>

                    <div className="my-5 flex min-h-[220px] items-center justify-center rounded-2xl bg-[#F1EEEA] p-4">
                      {tpl.previewUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={tpl.previewUrl}
                          alt={tpl.name}
                          className="max-h-52 rounded-xl object-contain shadow-md"
                        />
                      ) : (
                        <div className="transition-transform duration-300 group-hover:scale-[1.03]">
                          <TemplateStripArtwork
                            compact
                            config={tpl.configuration}
                          />
                        </div>
                      )}
                    </div>

                    <h2 className="text-base font-bold text-[#222222]">
                      {tpl.name}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#85817D]">
                      {tpl.description}
                    </p>
                    <p className="mt-3 font-mono text-[11px] text-[#85817D]">
                      {tpl.configuration.photoCount} poses •{" "}
                      {tpl.configuration.defaultFilter.toUpperCase()} filter
                    </p>
                  </div>

                  <div className="mt-5">
                    {locked ? (
                      <Link href="/billing">
                        <Button variant="secondary" size="sm" className="w-full">
                          <Lock className="h-3.5 w-3.5" />
                          Upgrade to Pro
                        </Button>
                      </Link>
                    ) : (
                      <Link href={`/studio?template=${tpl._id}`}>
                        <Button variant="primary" size="sm" className="w-full">
                          Open in Studio
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
