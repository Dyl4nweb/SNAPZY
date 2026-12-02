"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import {
  Camera,
  Check,
  Download,
  Edit3,
  Eye,
  Trash2,
  X,
} from "lucide-react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { AppShell } from "@/components/dashboard/app-shell";
import { Badge, Card, Skeleton } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/shared/toast-provider";

const LAYOUT_FILTERS = [
  { id: "all", label: "All Types" },
  { id: "classic-strip-4", label: "4-Strip" },
  { id: "classic-strip-3", label: "3-Strip" },
  { id: "square-grid-4", label: "Grid" },
  { id: "polaroid-frame", label: "Polaroid" },
  { id: "vintage-film-4", label: "Film" },
  { id: "collage-6", label: "Collage" },
  { id: "single", label: "Single" },
];

export default function MyCreationsPage() {
  const { toast } = useToast();
  const [layoutFilter, setLayoutFilter] = useState("all");
  const creations = useQuery(api.creations.listMyCreations, {
    layoutId: layoutFilter,
  });
  const renameCreation = useMutation(api.creations.renameCreation);
  const deleteCreation = useMutation(api.creations.deleteCreation);

  const [previewItem, setPreviewItem] = useState<{
    title: string;
    imageUrl: string;
  } | null>(null);
  const [editingId, setEditingId] = useState<Id<"creations"> | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [deleteTargetId, setDeleteTargetId] = useState<Id<"creations"> | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleDownload = async (imageUrl: string, title: string, format: string) => {
    try {
      const resp = await fetch(imageUrl);
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "snapzy"}.${format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      toast({ title: "Could not download file", tone: "error" });
    }
  };

  const handleRenameSubmit = async (creationId: Id<"creations">) => {
    if (!editingTitle.trim()) return;
    try {
      await renameCreation({ creationId, title: editingTitle.trim() });
      setEditingId(null);
      toast({ title: "Creation renamed", tone: "success" });
    } catch (err) {
      toast({
        title: "Rename failed",
        description: err instanceof Error ? err.message : "Try again",
        tone: "error",
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    setDeleting(true);
    try {
      await deleteCreation({ creationId: deleteTargetId });
      setDeleteTargetId(null);
      toast({ title: "Creation deleted", tone: "info" });
    } catch (err) {
      toast({
        title: "Delete failed",
        description: err instanceof Error ? err.message : "Try again",
        tone: "error",
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-extrabold text-[#222222] sm:text-3xl">
              My Creations
            </h1>
            <p className="mt-1 text-sm text-[#85817D]">
              Your private cloud gallery of explicitly saved SNAPZY photo strips
              and collages.
            </p>
          </div>
          <Link href="/studio">
            <Button>
              <Camera className="h-4 w-4 text-[#E9AFC0]" />
              Create New Strip
            </Button>
          </Link>
        </div>

        {/* Layout Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {LAYOUT_FILTERS.map((flt) => (
            <button
              key={flt.id}
              type="button"
              onClick={() => setLayoutFilter(flt.id)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                layoutFilter === flt.id
                  ? "bg-[#171717] text-[#FAF8F5]"
                  : "border border-[#E5E0D8] bg-[#FFFFFF] text-[#85817D] hover:bg-[#F1EEEA] hover:text-[#222222]"
              }`}
            >
              {flt.label}
            </button>
          ))}
        </div>

        {creations === undefined ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <Skeleton className="h-80 w-full" />
            <Skeleton className="h-80 w-full" />
            <Skeleton className="h-80 w-full" />
          </div>
        ) : creations.length === 0 ? (
          <Card className="p-12 text-center">
            <h2 className="text-lg font-bold text-[#222222]">
              No creations found
            </h2>
            <p className="mt-2 text-sm text-[#85817D]">
              {layoutFilter === "all"
                ? "Capture poses in the studio and click Save to My Creations to store them here."
                : "No creations match this layout filter."}
            </p>
            <Link href="/studio" className="mt-5 inline-block">
              <Button>Open Photo Booth Studio</Button>
            </Link>
          </Card>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {creations.map((item) => (
              <Card
                key={item._id}
                className="flex flex-col justify-between overflow-hidden p-4"
              >
                <div>
                  <div className="relative flex h-64 items-center justify-center overflow-hidden rounded-2xl bg-[#F1EEEA] p-3">
                    {item.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="max-h-full w-auto rounded-lg object-contain shadow-md"
                      />
                    ) : (
                      <span className="text-xs text-[#85817D]">
                        Image unavailable
                      </span>
                    )}
                    {item.imageUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewItem({
                            title: item.title,
                            imageUrl: item.imageUrl!,
                          })
                        }
                        className="absolute right-2.5 top-2.5 cursor-pointer rounded-full bg-[#171717]/75 p-2 text-white backdrop-blur-xs transition hover:bg-[#171717]"
                        title="Preview full size"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="mt-3.5">
                    {editingId === item._id ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          maxLength={80}
                          className="min-w-0 flex-1 rounded-xl border border-[#222222] bg-[#FAF8F5] px-2.5 py-1 text-xs font-semibold focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => void handleRenameSubmit(item._id)}
                          className="cursor-pointer rounded-full bg-[#171717] p-1.5 text-white"
                          title="Save title"
                        >
                          <Check className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="cursor-pointer rounded-full bg-[#F1EEEA] p-1.5 text-[#222222]"
                          title="Cancel"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="truncate text-sm font-bold text-[#222222]">
                          {item.title}
                        </h3>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(item._id);
                            setEditingTitle(item.title);
                          }}
                          className="cursor-pointer rounded-full p-1 text-[#85817D] hover:bg-[#F1EEEA] hover:text-[#222222]"
                          title="Rename creation"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}

                    <div className="mt-1 flex items-center justify-between text-[11px] text-[#85817D]">
                      <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                      <Badge tone="default" className="px-2 py-0.5 text-[10px]">
                        {item.layoutId}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  {item.imageUrl && (
                    <Button
                      variant="secondary"
                      size="sm"
                      className="flex-1"
                      onClick={() =>
                        void handleDownload(
                          item.imageUrl!,
                          item.title,
                          item.format,
                        )
                      }
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDeleteTargetId(item._id)}
                    aria-label={`Delete ${item.title}`}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-rose-600" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Preview Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171717]/80 p-4 backdrop-blur-xs"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-2xl rounded-3xl bg-[#FAF8F5] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-4">
              <p className="font-bold text-[#222222]">{previewItem.title}</p>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="cursor-pointer rounded-full bg-[#F1EEEA] p-1.5 text-[#222222]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewItem.imageUrl}
              alt={previewItem.title}
              className="max-h-[75vh] w-auto rounded-2xl object-contain"
            />
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteTargetId !== null}
        title="Delete creation?"
        description="This permanently removes the saved image from your SNAPZY gallery and Convex storage."
        confirmLabel="Delete Permanently"
        danger
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTargetId(null)}
      />
    </AppShell>
  );
}
