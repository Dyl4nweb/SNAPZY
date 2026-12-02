"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { Camera, Check, Sparkles, Upload } from "lucide-react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { SnapzyLogo } from "@/components/shared/snapzy-logo";
import { Badge, Card, Skeleton } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/shared/toast-provider";
import { compressImageFile } from "@/lib/compress-image";

const STYLE_CHOICES = [
  { id: "Classic", label: "Classic Strip", desc: "Clean cream & soft blush" },
  { id: "Vintage", label: "Vintage Film", desc: "35mm sprockets & monochrome" },
  { id: "Minimalist", label: "Minimalist", desc: "Crisp gallery grids" },
  { id: "Cute", label: "Cute & Pastel", desc: "Lavender frames & stickers" },
  { id: "Polaroid", label: "Polaroid", desc: "Keepsake captioned frames" },
  { id: "Party", label: "Party Collage", desc: "6-pose group booth energy" },
];

function OnboardingInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect") || "/dashboard";
  const { toast } = useToast();

  const currentUser = useQuery(api.users.getCurrentUser);
  const completeOnboarding = useMutation(api.users.completeOnboarding);
  const generateAvatarUploadUrl = useMutation(api.users.generateAvatarUploadUrl);

  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [styleDraft, setStyleDraft] = useState<string | null>(null);
  const [avatarStorageId, setAvatarStorageId] = useState<Id<"_storage"> | undefined>();
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [saving, setSaving] = useState(false);

  const name = nameDraft ?? currentUser?.name ?? "";
  const preferredStyle = styleDraft ?? currentUser?.preferredStyle ?? "Classic";

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast({ title: "Please choose an image file", tone: "error" });
      return;
    }

    setUploadingAvatar(true);
    try {
      const compressed = await compressImageFile(file, {
        maxDimension: 512,
        quality: 0.82,
      });
      const uploadUrl = await generateAvatarUploadUrl();
      const resp = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": "image/jpeg" },
        body: compressed,
      });
      if (!resp.ok) throw new Error("Upload failed");
      const { storageId } = (await resp.json()) as { storageId: Id<"_storage"> };
      setAvatarStorageId(storageId);
      setAvatarPreviewUrl(URL.createObjectURL(compressed));
      toast({ title: "Profile picture uploaded", tone: "success" });
    } catch {
      toast({ title: "Could not upload image", tone: "error" });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleFinish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast({
        title: "Enter a display name",
        description: "Please use at least 2 characters.",
        tone: "error",
      });
      return;
    }
    setSaving(true);
    try {
      await completeOnboarding({
        name: name.trim(),
        preferredStyle,
        profileImageStorageId: avatarStorageId,
      });
      toast({
        title: "You're all set!",
        description: "Your 7-day SNAPZY Pro trial is active.",
        tone: "success",
      });
      router.push(redirectTarget);
    } catch (err) {
      toast({
        title: "Could not save onboarding",
        description: err instanceof Error ? err.message : "Try again",
        tone: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  if (currentUser === undefined) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <Skeleton className="h-[520px] w-full rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] px-4 py-10 studio-grid-bg">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 flex items-center justify-between">
          <SnapzyLogo />
          <Badge tone="pink">
            <Sparkles className="h-3.5 w-3.5" />
            7-Day Pro Trial Active
          </Badge>
        </div>

        <Card className="p-7 shadow-xl sm:p-10">
          <h1 className="text-3xl font-extrabold text-[#222222]">
            Welcome to your photo booth studio
          </h1>
          <p className="mt-2 text-sm text-[#85817D]">
            Personalize your SNAPZY profile in 20 seconds. Your 7-day Pro trial
            includes all layouts, studio filters, and cloud gallery saves.
          </p>

          <form onSubmit={handleFinish} className="mt-7 space-y-6">
            {/* Optional Avatar */}
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#D8D2C9] bg-[#F1EEEA]">
                {avatarPreviewUrl || currentUser?.profileImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarPreviewUrl || currentUser?.profileImageUrl || ""}
                    alt="Profile preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Camera className="h-6 w-6 text-[#85817D]" />
                )}
              </div>
              <div>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#D8D2C9] bg-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#222222] transition hover:bg-[#F1EEEA]">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingAvatar ? "Uploading..." : "Optional Profile Picture"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="sr-only"
                  />
                </label>
                <p className="mt-1 text-[11px] text-[#85817D]">
                  PNG or JPG up to 3 MB
                </p>
              </div>
            </div>

            {/* Display Name */}
            <div>
              <label
                htmlFor="onboarding-name"
                className="block text-xs font-semibold text-[#222222]"
              >
                Display Name
              </label>
              <input
                id="onboarding-name"
                type="text"
                value={name}
                onChange={(e) => setNameDraft(e.target.value)}
                placeholder="How should we greet you?"
                className="mt-1.5 w-full rounded-2xl border border-[#D8D2C9] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#222222] focus:outline-none"
              />
            </div>

            {/* Preferred Photo Booth Style */}
            <div>
              <p className="text-xs font-semibold text-[#222222]">
                Preferred Photo Booth Style
              </p>
              <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                {STYLE_CHOICES.map((style) => {
                  const selected = preferredStyle === style.id;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => setStyleDraft(style.id)}
                      className={`flex cursor-pointer items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
                        selected
                          ? "border-[#171717] bg-[#171717] text-[#FAF8F5]"
                          : "border-[#E5E0D8] bg-[#FAF8F5] text-[#222222] hover:bg-[#F1EEEA]"
                      }`}
                    >
                      <div>
                        <p className="text-sm font-bold">{style.label}</p>
                        <p
                          className={`text-xs ${
                            selected ? "text-[#A7A29D]" : "text-[#85817D]"
                          }`}
                        >
                          {style.desc}
                        </p>
                      </div>
                      {selected && <Check className="h-4 w-4 text-[#E9AFC0]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => router.push("/studio")}
              >
                Skip straight to Studio
              </Button>
              <Button type="submit" size="lg" loading={saving}>
                Continue to SNAPZY
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={<Skeleton className="mx-auto my-16 h-96 max-w-xl rounded-3xl" />}>
      <OnboardingInner />
    </Suspense>
  );
}
