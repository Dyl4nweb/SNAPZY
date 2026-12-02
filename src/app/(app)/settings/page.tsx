"use client";

import React, { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Camera, KeyRound, Save, Upload } from "lucide-react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { AppShell } from "@/components/dashboard/app-shell";
import { Card, Skeleton } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/shared/toast-provider";
import { compressImageFile } from "@/lib/compress-image";

const passwordSchema = z.object({
  currentPassword: z.string().min(8, "Enter your current password."),
  newPassword: z.string().min(8, "New password must be at least 8 characters."),
});

export default function SettingsPage() {
  const { toast } = useToast();
  const user = useQuery(api.users.getCurrentUser);
  const updateProfile = useMutation(api.users.updateProfile);
  const generateAvatarUploadUrl = useMutation(api.users.generateAvatarUploadUrl);
  const changePassword = useMutation(api.auth.changePassword);

  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [styleDraft, setStyleDraft] = useState<string | null>(null);
  const [avatarStorageId, setAvatarStorageId] = useState<Id<"_storage"> | undefined>();
  const [savingProfile, setSavingProfile] = useState(false);

  const name = nameDraft ?? user?.name ?? "";
  const preferredStyle = styleDraft ?? user?.preferredStyle ?? "Classic";

  const passwordForm = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
  });

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid avatar",
        description: "Please pick a valid image file.",
        tone: "error",
      });
      return;
    }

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
      toast({ title: "Picture ready — click Save Profile", tone: "info" });
    } catch {
      toast({ title: "Upload failed", tone: "error" });
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile({
        name,
        preferredStyle,
        profileImageStorageId: avatarStorageId,
      });
      toast({ title: "Profile updated", tone: "success" });
    } catch (err) {
      toast({
        title: "Could not save profile",
        description: err instanceof Error ? err.message : "Try again",
        tone: "error",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const onChangePassword = async (values: z.infer<typeof passwordSchema>) => {
    try {
      const res = await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
        signOutOtherSessions: true,
      });
      if (!res.success) {
        toast({
          title: "Password change failed",
          description: res.error.replaceAll("_", " "),
          tone: "error",
        });
        return;
      }
      passwordForm.reset();
      toast({
        title: "Password updated",
        description: "Other active sessions were signed out for safety.",
        tone: "success",
      });
    } catch (err) {
      toast({
        title: "Error updating password",
        description: err instanceof Error ? err.message : "Try again",
        tone: "error",
      });
    }
  };

  return (
    <AppShell>
      {user === undefined ? (
        <Skeleton className="h-[460px] w-full rounded-3xl" />
      ) : !user ? null : (
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-extrabold text-[#222222] sm:text-3xl">
              Account Settings
            </h1>
            <p className="mt-1 text-sm text-[#85817D]">
              Manage your SNAPZY creator profile and security credentials.
            </p>
          </div>

          <Card className="p-6 sm:p-8">
            <h2 className="text-lg font-bold text-[#222222]">Profile</h2>
            <form onSubmit={handleSaveProfile} className="mt-5 space-y-5">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-[#E5E0D8] bg-[#F1EEEA]">
                  {user.profileImageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.profileImageUrl}
                      alt={user.name || "Avatar"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Camera className="h-6 w-6 text-[#85817D]" />
                  )}
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#D8D2C9] bg-[#FAF8F5] px-4 py-2 text-xs font-semibold hover:bg-[#F1EEEA]">
                  <Upload className="h-3.5 w-3.5" />
                  Upload New Picture
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#222222]">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setNameDraft(e.target.value)}
                    className="mt-1.5 w-full rounded-2xl border border-[#D8D2C9] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#222222] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#222222]">
                    Preferred Photo Booth Style
                  </label>
                  <select
                    value={preferredStyle}
                    onChange={(e) => setStyleDraft(e.target.value)}
                    className="mt-1.5 w-full rounded-2xl border border-[#D8D2C9] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#222222] focus:outline-none"
                  >
                    {[
                      "Classic",
                      "Vintage",
                      "Minimalist",
                      "Cute",
                      "Romantic",
                      "Retro",
                      "Polaroid",
                      "Party",
                    ].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <Button type="submit" loading={savingProfile}>
                <Save className="h-4 w-4" />
                Save Profile
              </Button>
            </form>
          </Card>

          <Card className="p-6 sm:p-8">
            <h2 className="text-lg font-bold text-[#222222]">
              Change Password
            </h2>
            <form
              onSubmit={passwordForm.handleSubmit(onChangePassword)}
              className="mt-5 max-w-md space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-[#222222]">
                  Current Password
                </label>
                <input
                  type="password"
                  {...passwordForm.register("currentPassword")}
                  className="mt-1.5 w-full rounded-2xl border border-[#D8D2C9] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#222222] focus:outline-none"
                />
                {passwordForm.formState.errors.currentPassword && (
                  <p className="mt-1 text-xs text-rose-600">
                    {passwordForm.formState.errors.currentPassword.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#222222]">
                  New Password
                </label>
                <input
                  type="password"
                  {...passwordForm.register("newPassword")}
                  className="mt-1.5 w-full rounded-2xl border border-[#D8D2C9] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#222222] focus:outline-none"
                />
                {passwordForm.formState.errors.newPassword && (
                  <p className="mt-1 text-xs text-rose-600">
                    {passwordForm.formState.errors.newPassword.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                variant="secondary"
                loading={passwordForm.formState.isSubmitting}
              >
                <KeyRound className="h-4 w-4" />
                Update Password
              </Button>
            </form>
          </Card>
        </div>
      )}
    </AppShell>
  );
}
