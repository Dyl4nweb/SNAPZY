"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  Camera,
  Crown,
  Download,
  Frame,
  Heart,
  Flower2,
  Palette,
  RefreshCw,
  RotateCcw,
  RotateCw,
  ShieldCheck,
  Sliders,
  Sparkles,
  Star,
  Sticker,
  Trash2,
  Type,
  Undo2,
  Redo2,
  Wand2,
} from "lucide-react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useBoothCamera } from "@/features/camera/use-booth-camera";
import {
  BACKGROUND_PRESETS,
  buildCssFilter,
  CAPTURE_MODES,
  COUNTDOWN_OPTIONS,
  DEFAULT_STUDIO_DESIGN,
  STUDIO_FILTERS,
  STUDIO_LAYOUTS,
  type CaptureModeId,
  type CapturedPhoto,
  type FilterId,
  type LayoutId,
  type StickerItem,
  type StickerType,
  type StudioDesignState,
} from "@/features/photo-editor/studio-config";
import {
  canvasToBlob,
  renderCompositionToCanvas,
} from "@/features/photo-editor/render-composition";
import { CameraBoothStage } from "./camera-booth-stage";
import { LiveCanvasPreview } from "./live-canvas-preview";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/card";
import { useToast } from "@/components/shared/toast-provider";
import { FeedbackModalTrigger } from "@/components/shared/feedback-dialog";

type LeftToolTab = "layouts" | "filters" | "style" | "stickers" | "text";
type MobilePane = "booth" | "customize" | "export";

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function StudioWorkspace({ focusedSession = false }: { focusedSession?: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const templateParam = searchParams.get("template");
  const { toast } = useToast();

  const { isAuthenticated } = useConvexAuth();
  const currentUser = useQuery(
    api.users.getCurrentUser,
    isAuthenticated ? {} : "skip",
  );
  const templates = useQuery(api.templates.listPublishedTemplates, {});

  const createSessionMutation = useMutation(api.photoSessions.createPhotoSession);
  const generateUploadUrl = useMutation(api.creations.generateCreationUploadUrl);
  const saveCreationMutation = useMutation(api.creations.saveCreation);
  const recordUsage = useMutation(api.usage.recordUsageEvent);

  const camera = useBoothCamera();
  const abortSequenceRef = useRef(false);

  const [stageView, setStageView] = useState<"camera" | "preview">("camera");
  const [mobilePane, setMobilePane] = useState<MobilePane>("booth");
  const [leftTab, setLeftTab] = useState<LeftToolTab>("layouts");

  const [captureMode, setCaptureMode] = useState<CaptureModeId>("4-strip");
  const [countdownSeconds, setCountdownSeconds] = useState<number>(3);
  const [photos, setPhotos] = useState<CapturedPhoto[]>([]);

  const [countdownValue, setCountdownValue] = useState<number | null>(null);
  const [flashActive, setFlashActive] = useState(false);
  const [isCapturingSequence, setIsCapturingSequence] = useState(false);
  const [currentShotIndex, setCurrentShotIndex] = useState(0);
  const [retakeTargetIndex, setRetakeTargetIndex] = useState<number | null>(null);

  const [design, setDesign] = useState<StudioDesignState>(DEFAULT_STUDIO_DESIGN);
  const [historyPast, setHistoryPast] = useState<StudioDesignState[]>([]);
  const [historyFuture, setHistoryFuture] = useState<StudioDesignState[]>([]);
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const [customLabelInput, setCustomLabelInput] = useState("BEST DAY");

  const [creationTitle, setCreationTitle] = useState("My SNAPZY Strip");
  const appliedTemplateRef = useRef<string | null>(null);
  const [activeSessionId, setActiveSessionId] = useState<Id<"photoSessions"> | null>(null);
  const [exportingFormat, setExportingFormat] = useState<"png" | "jpg" | null>(null);
  const [savingToCloud, setSavingToCloud] = useState(false);

  // Entitlements: Guests get free-tier preview; authenticated users get server entitlements (7-day Pro trial or Pro/Free)
  const isPro = isAuthenticated ? Boolean(currentUser?.entitlements?.isPro) : false;
  const allowProFilters = isAuthenticated
    ? Boolean(currentUser?.entitlements?.limits.allowProFilters)
    : false;
  const allowProTemplates = isAuthenticated
    ? Boolean(currentUser?.entitlements?.limits.allowProTemplates)
    : false;
  const allowHighRes = isAuthenticated
    ? Boolean(currentUser?.entitlements?.limits.allowHighResExport)
    : false;
  const includeWatermark = isAuthenticated
    ? !currentUser?.entitlements?.limits.allowWatermarkFree
    : true;

  const currentModeMeta =
    CAPTURE_MODES.find((m) => m.id === captureMode) ?? CAPTURE_MODES[2];
  const currentLayoutMeta =
    STUDIO_LAYOUTS.find((l) => l.id === design.layoutId) ?? STUDIO_LAYOUTS[2];

  const updateDesign = useCallback(
    (updater: (prev: StudioDesignState) => StudioDesignState) => {
      setDesign((prev) => {
        const next = updater(prev);
        if (next === prev) return prev;
        setHistoryPast((p) => [...p.slice(-24), prev]);
        setHistoryFuture([]);
        return next;
      });
    },
    [],
  );

  const handleUndo = () => {
    if (historyPast.length === 0) return;
    const previous = historyPast[historyPast.length - 1];
    setHistoryPast((p) => p.slice(0, -1));
    setHistoryFuture((f) => [design, ...f]);
    setDesign(previous);
  };

  const handleRedo = () => {
    if (historyFuture.length === 0) return;
    const next = historyFuture[0];
    setHistoryFuture((f) => f.slice(1));
    setHistoryPast((p) => [...p, design]);
    setDesign(next);
  };

  const handleResetDesign = () => {
    updateDesign(() => ({
      ...DEFAULT_STUDIO_DESIGN,
      layoutId: currentModeMeta.defaultLayout,
    }));
    setSelectedStickerId(null);
    toast({ title: "Design reset to default", tone: "info" });
  };

  // Apply template from ?template= query param once loaded
  useEffect(() => {
    if (
      !templateParam ||
      !templates ||
      appliedTemplateRef.current === templateParam
    ) {
      return;
    }
    const found = templates.find((t) => String(t._id) === templateParam);
    if (!found) return;
    appliedTemplateRef.current = templateParam;

    if (found.accessLevel === "pro" && isAuthenticated && !allowProTemplates) {
      toast({
        title: "Pro template locked",
        description: "Upgrade to SNAPZY Pro to use premium templates.",
        tone: "error",
      });
      return;
    }

    const cfg = found.configuration;
    const matchingMode =
      cfg.photoCount <= 1
        ? "single"
        : cfg.photoCount === 3
          ? "3-strip"
          : cfg.photoCount >= 6
            ? "6-collage"
            : "4-strip";

    Promise.resolve().then(() => {
      setCaptureMode(matchingMode);
      setCreationTitle(found.name);
      setDesign({
        layoutId: (cfg.layoutId as LayoutId) || "classic-strip-4",
        filterId: (cfg.defaultFilter as FilterId) || "original",
        adjustments: DEFAULT_STUDIO_DESIGN.adjustments,
        backgroundColor: cfg.backgroundColor,
        borderColor: cfg.borderColor,
        borderThickness: cfg.borderThickness,
        photoSpacing: cfg.photoSpacing,
        cornerRadius: cfg.cornerRadius,
        aspectRatio:
          cfg.aspectRatio === "1:1" || cfg.aspectRatio === "3:4"
            ? cfg.aspectRatio
            : "4:3",
        captionText: cfg.captionText ?? "",
        captionColor: cfg.captionColor ?? "#222222",
        frameStyle:
          (cfg.frameStyle as StudioDesignState["frameStyle"]) ?? "clean",
        stickers: (cfg.defaultStickers ?? []).map((s, idx) => ({
          id: `tpl-sticker-${idx}`,
          type: (s.type as StickerType) || "sparkle",
          x: s.x,
          y: s.y,
          size: s.size,
          rotation: s.rotation,
          color: s.type === "heart" ? "#D65A7E" : "#7C66B3",
          label: "label" in s ? (s as { label?: string }).label : undefined,
        })),
      });
      toast({
        title: `Template "${found.name}" loaded`,
        description: "Open your camera to snap poses into this layout.",
        tone: "success",
      });
    });
  }, [allowProTemplates, isAuthenticated, templateParam, templates, toast]);

  const liveFilterCss = useMemo(
    () => buildCssFilter(design.filterId, design.adjustments),
    [design.filterId, design.adjustments],
  );

  const runCountdown = async (seconds: number) => {
    if (seconds <= 0) return true;
    for (let s = seconds; s >= 1; s--) {
      if (abortSequenceRef.current) {
        setCountdownValue(null);
        return false;
      }
      setCountdownValue(s);
      await sleep(1000);
    }
    setCountdownValue(null);
    return !abortSequenceRef.current;
  };

  const triggerShutterFlash = () => {
    setFlashActive(true);
    setTimeout(() => setFlashActive(false), 260);
  };

  const handleStartCaptureSequence = async () => {
    if (camera.status !== "active") {
      toast({
        title: "Open camera first",
        description: "Allow camera access before starting the booth timer.",
        tone: "info",
      });
      return;
    }

    abortSequenceRef.current = false;
    setIsCapturingSequence(true);

    try {
      // Single slot retake flow
      if (retakeTargetIndex !== null) {
        setCurrentShotIndex(retakeTargetIndex);
        const completed = await runCountdown(countdownSeconds);
        if (!completed) return;
        const shot = camera.capturePhoto();
        if (shot) {
          triggerShutterFlash();
          setPhotos((prev) =>
            prev.map((item, idx) => (idx === retakeTargetIndex ? shot : item)),
          );
          setRetakeTargetIndex(null);
          setStageView("preview");
          toast({ title: `Pose #${retakeTargetIndex + 1} updated`, tone: "success" });
        }
        return;
      }

      // Full multi-pose capture sequence
      const total = currentLayoutMeta.slots;
      const captured: CapturedPhoto[] = [];

      if (isAuthenticated) {
        createSessionMutation({
          captureMode,
          numberOfPhotos: total,
          layoutId: design.layoutId,
          filter: design.filterId,
        })
          .then((res) => setActiveSessionId(res.sessionId))
          .catch(() => {});
      }

      for (let i = 0; i < total; i++) {
        if (abortSequenceRef.current) break;
        setCurrentShotIndex(i);

        const ok = await runCountdown(countdownSeconds);
        if (!ok || abortSequenceRef.current) break;

        const shot = camera.capturePhoto();
        if (!shot) {
          toast({
            title: "Capture failed",
            description: "Camera frame was not ready yet. Please try again.",
            tone: "error",
          });
          break;
        }

        triggerShutterFlash();
        captured.push(shot);
        setPhotos([...captured]);

        if (i < total - 1) {
          await sleep(900);
        }
      }

      if (captured.length === total && !abortSequenceRef.current) {
        setStageView("preview");
        setMobilePane("customize");
        toast({
          title: `${total} poses captured!`,
          description: "Customize your layout, filters, and stickers, then download or save.",
          tone: "success",
        });
      }
    } finally {
      setCountdownValue(null);
      setIsCapturingSequence(false);
    }
  };

  const handleCancelSequence = () => {
    abortSequenceRef.current = true;
    setCountdownValue(null);
    setIsCapturingSequence(false);
    setRetakeTargetIndex(null);
  };

  const handleRetakeSingle = async (index: number) => {
    setRetakeTargetIndex(index);
    setStageView("camera");
    setMobilePane("booth");
    if (camera.status !== "active") {
      await camera.startCamera();
    }
  };

  const handleRetakeAll = async () => {
    setPhotos([]);
    setRetakeTargetIndex(null);
    setStageView("camera");
    setMobilePane("booth");
    if (camera.status !== "active") {
      await camera.startCamera();
    }
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleUploadGalleryPhotos = useCallback(
    async (fileList: FileList) => {
      const files = Array.from(fileList).filter((f) =>
        ["image/png", "image/jpeg", "image/jpg", "image/webp"].includes(
          f.type.toLowerCase(),
        ),
      );
      if (files.length === 0) {
        toast({
          title: "Unsupported image format",
          description: "Please pick PNG, JPG, or WebP photos from your device.",
          tone: "error",
        });
        return;
      }

      const maxNeeded =
        retakeTargetIndex !== null ? 1 : currentLayoutMeta.slots;
      const selected = files.slice(0, maxNeeded);

      const loadAsCaptured = (file: File, index: number) =>
        new Promise<CapturedPhoto>((resolve, reject) => {
          const objectUrl = URL.createObjectURL(file);
          const img = new Image();
          img.onload = () => {
            try {
              const maxDim = 1200;
              const ratio = Math.min(
                1,
                maxDim / Math.max(img.width || 1, img.height || 1),
              );
              const w = Math.max(1, Math.round(img.width * ratio));
              const h = Math.max(1, Math.round(img.height * ratio));
              const canvas = document.createElement("canvas");
              canvas.width = w;
              canvas.height = h;
              const ctx = canvas.getContext("2d");
              if (!ctx) {
                reject(new Error("Canvas unavailable"));
                return;
              }
              ctx.drawImage(img, 0, 0, w, h);
              const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
              resolve({
                id: `upload-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
                dataUrl,
                width: w,
                height: h,
                capturedAt: Date.now(),
              });
            } finally {
              URL.revokeObjectURL(objectUrl);
            }
          };
          img.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            reject(new Error("Failed to read selected photo"));
          };
          img.src = objectUrl;
        });

      try {
        const uploadedShots = await Promise.all(
          selected.map((file, idx) => loadAsCaptured(file, idx)),
        );

        if (retakeTargetIndex !== null && uploadedShots[0]) {
          setPhotos((prev) =>
            prev.map((item, idx) =>
              idx === retakeTargetIndex ? uploadedShots[0] : item,
            ),
          );
          toast({
            title: `Pose #${retakeTargetIndex + 1} updated`,
            tone: "success",
          });
          setRetakeTargetIndex(null);
          setStageView("preview");
          setMobilePane("customize");
          return;
        }

        setPhotos((prev) => {
          const base = prev.length >= currentLayoutMeta.slots ? [] : prev;
          return [...base, ...uploadedShots].slice(0, currentLayoutMeta.slots);
        });
        setStageView("preview");
        setMobilePane("customize");
        toast({
          title:
            uploadedShots.length === 1
              ? "Photo added to strip"
              : `${uploadedShots.length} photos loaded into booth`,
          description: "Customize layout, filters, and stickers, then export!",
          tone: "success",
        });
      } catch {
        toast({
          title: "Could not load photo",
          description: "Please try another PNG, JPG, or WebP image.",
          tone: "error",
        });
      }
    },
    [currentLayoutMeta.slots, retakeTargetIndex, toast],
  );

  const handleMovePhoto = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= photos.length) return;
    setPhotos((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return next;
    });
  };

  const handleModeChange = (modeId: CaptureModeId) => {
    const mode = CAPTURE_MODES.find((m) => m.id === modeId);
    if (!mode) return;
    setCaptureMode(modeId);
    const targetLayout = STUDIO_LAYOUTS.find((l) => l.id === mode.defaultLayout);
    if (targetLayout && (!targetLayout.proOnly || isPro || !isAuthenticated)) {
      updateDesign((prev) => ({
        ...prev,
        layoutId: targetLayout.id,
        frameStyle: targetLayout.frameStyle,
      }));
    }
  };

  const handleSelectLayout = (layoutId: LayoutId) => {
    const meta = STUDIO_LAYOUTS.find((l) => l.id === layoutId);
    if (!meta) return;
    if (meta.proOnly && isAuthenticated && !isPro) {
      toast({
        title: "SNAPZY Pro layout",
        description: "Upgrade in Billing to unlock premium layouts.",
        tone: "info",
      });
      return;
    }
    updateDesign((prev) => ({
      ...prev,
      layoutId,
      frameStyle: meta.frameStyle,
    }));
  };

  const handleSelectFilter = (filterId: FilterId) => {
    const meta = STUDIO_FILTERS.find((f) => f.id === filterId);
    if (!meta) return;
    if (meta.proOnly && isAuthenticated && !allowProFilters) {
      toast({
        title: "SNAPZY Pro filter",
        description: "Upgrade in Billing to use studio pro filters.",
        tone: "info",
      });
      return;
    }
    updateDesign((prev) => ({ ...prev, filterId }));
  };

  const addSticker = (type: StickerType, label?: string) => {
    const id = `stk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const color =
      type === "heart"
        ? "#D65A7E"
        : type === "star"
          ? "#C7922E"
          : type === "label" || type === "ribbon"
            ? "#171717"
            : "#7C66B3";
    const newItem: StickerItem = {
      id,
      type,
      x: 0.5,
      y: 0.14,
      size: 36,
      rotation: 0,
      color,
      label,
    };
    updateDesign((prev) => ({
      ...prev,
      stickers: [...prev.stickers, newItem],
    }));
    setSelectedStickerId(id);
    if (photos.length > 0) setStageView("preview");
  };

  const selectedSticker =
    design.stickers.find((s) => s.id === selectedStickerId) ?? null;

  const handleDownload = async (format: "png" | "jpg") => {
    if (photos.length === 0) {
      toast({
        title: "Take a photo first",
        description: "Capture at least one pose before downloading.",
        tone: "info",
      });
      return;
    }
    setExportingFormat(format);
    try {
      const canvas = await renderCompositionToCanvas({
        photos,
        design,
        scale: allowHighRes ? 2 : 1,
        includeWatermark,
      });
      const blob = await canvasToBlob(canvas, format);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      const safeName =
        creationTitle.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-") ||
        "snapzy-strip";
      anchor.href = url;
      anchor.download = `${safeName}.${format}`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);

      if (isAuthenticated) {
        recordUsage({ eventType: "photo_downloaded" }).catch(() => {});
      }

      toast({
        title: `Downloaded ${format.toUpperCase()}`,
        description: allowHighRes
          ? "Exported in 2x Pro studio resolution."
          : "Saved directly to your device.",
        tone: "success",
      });
    } catch (err) {
      toast({
        title: "Export failed",
        description:
          err instanceof Error ? err.message : "Could not render image.",
        tone: "error",
      });
    } finally {
      setExportingFormat(null);
    }
  };

  const handleSaveToCreations = async () => {
    if (photos.length === 0) {
      toast({
        title: "No photos yet",
        description: "Capture your photo strip before saving to My Creations.",
        tone: "info",
      });
      return;
    }

    if (!isAuthenticated) {
      toast({
        title: "Sign in to save to My Creations",
        description:
          "Create a free account to get a 7-day Pro trial and cloud gallery storage.",
        tone: "info",
      });
      router.push("/sign-up?redirect=/studio");
      return;
    }

    setSavingToCloud(true);
    try {
      const canvas = await renderCompositionToCanvas({
        photos,
        design,
        scale: allowHighRes ? 1.5 : 1,
        includeWatermark,
      });
      const blob = await canvasToBlob(canvas, "jpg", 0.85);
      const uploadUrl = await generateUploadUrl();

      const uploadResp = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": "image/jpeg" },
        body: blob,
      });
      if (!uploadResp.ok) {
        throw new Error("Failed to upload image to Convex storage.");
      }
      const { storageId } = (await uploadResp.json()) as {
        storageId: Id<"_storage">;
      };

      const isValidConvexId =
        templateParam && !templateParam.startsWith("starter-");

      await saveCreationMutation({
        title: creationTitle.trim() || "My SNAPZY Strip",
        imageStorageId: storageId,
        templateId: isValidConvexId
          ? (templateParam as Id<"templates">)
          : undefined,
        sessionId: activeSessionId ?? undefined,
        layoutId: design.layoutId,
        format: "jpg",
      });

      toast({
        title: "Saved to My Creations!",
        description: "Your finished photo strip is now in your personal gallery.",
        tone: "success",
      });
    } catch (err) {
      toast({
        title: "Could not save creation",
        description:
          err instanceof Error ? err.message : "Please try again shortly.",
        tone: "error",
      });
    } finally {
      setSavingToCloud(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-3 pb-24 pt-4 sm:px-6 lg:px-8 lg:py-5">
      {/* Studio Top Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#E5E0D8] bg-[#FFFFFF] px-4 py-3 shadow-xs sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href={isAuthenticated ? "/dashboard" : "/"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E0D8] bg-[#F1EEEA] text-[#222222] transition hover:bg-[#E7E2DC]"
            title="Exit Studio"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-extrabold text-[#222222] sm:text-lg">
                SNAPZY Photo Booth Studio
              </h1>
              {isAuthenticated ? (
                <Badge tone={isPro ? "pink" : "default"}>
                  {isPro
                    ? currentUser?.entitlements.status === "trialing"
                      ? `Pro Trial • ${currentUser.entitlements.trialDaysRemaining}d left`
                      : "Pro"
                    : "Free Plan"}
                </Badge>
              ) : (
                <Badge tone="lavender">Guest Preview</Badge>
              )}
            </div>
            <p className="text-xs text-[#85817D]">
              {focusedSession
                ? "Focused capture session • Snap your poses and customize."
                : "Snap poses with your camera, style your strip, and download or save."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Booth / Preview Switcher */}
          <div className="flex rounded-full border border-[#E5E0D8] bg-[#F1EEEA] p-1">
            <button
              type="button"
              onClick={() => setStageView("camera")}
              className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                stageView === "camera"
                  ? "bg-[#171717] text-[#FAF8F5]"
                  : "text-[#85817D] hover:text-[#222222]"
              }`}
            >
              Camera Booth
            </button>
            <button
              type="button"
              onClick={() => {
                camera.stopCamera();
                setStageView("preview");
              }}
              className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                stageView === "preview"
                  ? "bg-[#171717] text-[#FAF8F5]"
                  : "text-[#85817D] hover:text-[#222222]"
              }`}
            >
              Final Preview ({photos.length}/{currentLayoutMeta.slots})
            </button>
          </div>

          {!isAuthenticated && (
            <Link href="/sign-up">
              <Button variant="accent" size="sm">
                <Sparkles className="h-3.5 w-3.5" />
                Save & Unlock 7-Day Trial
              </Button>
            </Link>
          )}
          <FeedbackModalTrigger label="Feedback" variant="outline" />
        </div>
      </div>

      {/* Mobile Sticky Bottom Pane Switcher */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E5E0D8] bg-[#FAF8F5]/95 px-3 py-2 backdrop-blur-md lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-3 gap-2">
          {(
            [
              { id: "booth", label: "Booth" },
              { id: "customize", label: "Customize" },
              { id: "export", label: "Export & Save" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setMobilePane(tab.id);
                if (tab.id !== "booth" && photos.length > 0) {
                  camera.stopCamera();
                  setStageView("preview");
                }
              }}
              className={`min-h-[42px] cursor-pointer rounded-2xl text-xs font-bold transition ${
                mobilePane === tab.id
                  ? "bg-[#171717] text-[#FAF8F5] shadow-xs"
                  : "border border-[#E5E0D8] bg-[#FFFFFF] text-[#85817D]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Live Strip Preview while Customizing or Exporting */}
      {mobilePane !== "booth" && (
        <div className="mb-4 lg:hidden">
          <LiveCanvasPreview
            photos={photos}
            design={design}
            includeWatermark={includeWatermark}
            selectedStickerId={selectedStickerId}
            onSelectSticker={setSelectedStickerId}
            onMoveSticker={(id, x, y) =>
              setDesign((prev) => ({
                ...prev,
                stickers: prev.stickers.map((s) =>
                  s.id === id ? { ...s, x, y } : s,
                ),
              }))
            }
          />
        </div>
      )}

      {/* Main 3-Column Studio Workspace */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* LEFT SIDEBAR: Layouts, Filters, Backgrounds, Stickers, Text */}
        <aside
          className={`lg:col-span-3 ${
            mobilePane === "customize" ? "block" : "hidden lg:block"
          }`}
        >
          <Card className="p-4">
            {/* Tool Tabs */}
            <div className="grid grid-cols-5 gap-1 rounded-2xl bg-[#F1EEEA] p-1">
              {(
                [
                  { id: "layouts", icon: Frame, label: "Layout" },
                  { id: "filters", icon: Wand2, label: "Filter" },
                  { id: "style", icon: Palette, label: "Frame" },
                  { id: "stickers", icon: Sticker, label: "Stickers" },
                  { id: "text", icon: Type, label: "Text" },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = leftTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setLeftTab(tab.id)}
                    className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl py-2 text-[10px] font-semibold transition ${
                      active
                        ? "bg-[#FFFFFF] text-[#222222] shadow-xs"
                        : "text-[#85817D] hover:text-[#222222]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 max-h-[560px] space-y-4 overflow-y-auto pr-1">
              {leftTab === "layouts" && (
                <div className="space-y-2.5">
                  <p className="text-xs font-bold text-[#85817D] uppercase">
                    Photo Layouts
                  </p>
                  <div className="grid grid-cols-1 gap-2">
                    {STUDIO_LAYOUTS.map((layout) => {
                      const active = design.layoutId === layout.id;
                      const locked = layout.proOnly && isAuthenticated && !isPro;
                      return (
                        <button
                          key={layout.id}
                          type="button"
                          onClick={() => handleSelectLayout(layout.id)}
                          className={`flex cursor-pointer items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left transition ${
                            active
                              ? "border-[#171717] bg-[#171717] text-[#FAF8F5]"
                              : "border-[#E5E0D8] bg-[#FAF8F5] text-[#222222] hover:bg-[#F1EEEA]"
                          }`}
                        >
                          <div>
                            <p className="text-xs font-bold">{layout.name}</p>
                            <p
                              className={`text-[11px] ${
                                active ? "text-[#A7A29D]" : "text-[#85817D]"
                              }`}
                            >
                              {layout.slots} {layout.slots === 1 ? "photo" : "photos"} •{" "}
                              {layout.cols === 2 ? "2-column" : "vertical"}
                            </p>
                          </div>
                          {layout.proOnly && (
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                locked
                                  ? "bg-[#E9AFC0]/30 text-[#6D2E42]"
                                  : "bg-[#B8A8DD]/30 text-[#413264]"
                              }`}
                            >
                              <Crown className="h-2.5 w-2.5" />
                              Pro
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {leftTab === "filters" && (
                <div className="space-y-2.5">
                  <p className="text-xs font-bold text-[#85817D] uppercase">
                    Camera & Strip Filters
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {STUDIO_FILTERS.map((flt) => {
                      const active = design.filterId === flt.id;
                      const locked =
                        flt.proOnly && isAuthenticated && !allowProFilters;
                      return (
                        <button
                          key={flt.id}
                          type="button"
                          onClick={() => handleSelectFilter(flt.id)}
                          className={`flex cursor-pointer flex-col items-start gap-2 rounded-2xl border p-2.5 text-left transition ${
                            active
                              ? "border-[#171717] bg-[#171717] text-[#FAF8F5]"
                              : "border-[#E5E0D8] bg-[#FAF8F5] text-[#222222] hover:bg-[#F1EEEA]"
                          }`}
                        >
                          <div className="flex w-full items-center justify-between">
                            <span
                              className="h-5 w-5 rounded-full border border-black/10"
                              style={{ backgroundColor: flt.swatch }}
                            />
                            {flt.proOnly && (
                              <Crown
                                className={`h-3 w-3 ${
                                  locked ? "text-[#E9AFC0]" : "text-[#B8A8DD]"
                                }`}
                              />
                            )}
                          </div>
                          <span className="text-xs font-semibold">
                            {flt.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {leftTab === "style" && (
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-bold text-[#85817D] uppercase">
                      Background Presets
                    </p>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {BACKGROUND_PRESETS.map((preset) => (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() =>
                            updateDesign((prev) => ({
                              ...prev,
                              backgroundColor: preset.bg,
                              borderColor: preset.border,
                              captionColor: preset.caption,
                            }))
                          }
                          className="cursor-pointer rounded-2xl border border-[#E5E0D8] p-2 text-center transition hover:scale-[1.02]"
                          style={{ backgroundColor: preset.bg }}
                        >
                          <span
                            className="block h-3 w-full rounded-full"
                            style={{ backgroundColor: preset.border }}
                          />
                          <span
                            className="mt-1.5 block text-[10px] font-bold"
                            style={{ color: preset.caption }}
                          >
                            {preset.name}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs font-semibold text-[#222222]">
                      Background
                      <input
                        type="color"
                        value={design.backgroundColor}
                        onChange={(e) =>
                          updateDesign((prev) => ({
                            ...prev,
                            backgroundColor: e.target.value,
                          }))
                        }
                        className="mt-1 h-9 w-full cursor-pointer rounded-xl border border-[#D8D2C9] bg-white p-1"
                      />
                    </label>
                    <label className="text-xs font-semibold text-[#222222]">
                      Border Color
                      <input
                        type="color"
                        value={design.borderColor}
                        onChange={(e) =>
                          updateDesign((prev) => ({
                            ...prev,
                            borderColor: e.target.value,
                          }))
                        }
                        className="mt-1 h-9 w-full cursor-pointer rounded-xl border border-[#D8D2C9] bg-white p-1"
                      />
                    </label>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold">
                      <span>Border Thickness</span>
                      <span className="font-mono text-[#85817D]">
                        {design.borderThickness}px
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={44}
                      value={design.borderThickness}
                      onChange={(e) =>
                        updateDesign((prev) => ({
                          ...prev,
                          borderThickness: Number(e.target.value),
                        }))
                      }
                      className="mt-1 w-full accent-[#171717]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold">
                      <span>Photo Spacing</span>
                      <span className="font-mono text-[#85817D]">
                        {design.photoSpacing}px
                      </span>
                    </div>
                    <input
                      type="range"
                      min={4}
                      max={32}
                      value={design.photoSpacing}
                      onChange={(e) =>
                        updateDesign((prev) => ({
                          ...prev,
                          photoSpacing: Number(e.target.value),
                        }))
                      }
                      className="mt-1 w-full accent-[#171717]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold">
                      <span>Corner Roundness</span>
                      <span className="font-mono text-[#85817D]">
                        {design.cornerRadius}px
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={28}
                      value={design.cornerRadius}
                      onChange={(e) =>
                        updateDesign((prev) => ({
                          ...prev,
                          cornerRadius: Number(e.target.value),
                        }))
                      }
                      className="mt-1 w-full accent-[#171717]"
                    />
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-[#222222]">
                      Photo Aspect Ratio
                    </p>
                    <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                      {(["4:3", "1:1", "3:4"] as const).map((ratio) => (
                        <button
                          key={ratio}
                          type="button"
                          onClick={() =>
                            updateDesign((prev) => ({
                              ...prev,
                              aspectRatio: ratio,
                            }))
                          }
                          className={`cursor-pointer rounded-xl py-1.5 font-mono text-xs font-semibold transition ${
                            design.aspectRatio === ratio
                              ? "bg-[#171717] text-[#FAF8F5]"
                              : "border border-[#E5E0D8] bg-[#FAF8F5] text-[#222222]"
                          }`}
                        >
                          {ratio}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {leftTab === "stickers" && (
                <div className="space-y-4">
                  <p className="text-xs font-bold text-[#85817D] uppercase">
                    Add Decorative Stickers
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => addSticker("heart")}
                    >
                      <Heart className="h-3.5 w-3.5 text-[#D65A7E]" />
                      Heart
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => addSticker("star")}
                    >
                      <Star className="h-3.5 w-3.5 text-[#C7922E]" />
                      Star
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => addSticker("flower")}
                    >
                      <Flower2 className="h-3.5 w-3.5 text-[#7C66B3]" />
                      Flower
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => addSticker("sparkle")}
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#7C66B3]" />
                      Sparkle
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => addSticker("ribbon", "CUTE!")}
                      className="col-span-2"
                    >
                      Cute Ribbon Badge
                    </Button>
                  </div>

                  <div className="rounded-2xl border border-[#E5E0D8] bg-[#FAF8F5] p-3">
                    <label className="text-xs font-semibold text-[#222222]">
                      Add Text Sticker
                      <div className="mt-1.5 flex gap-1.5">
                        <input
                          type="text"
                          value={customLabelInput}
                          onChange={(e) => setCustomLabelInput(e.target.value)}
                          maxLength={22}
                          className="min-w-0 flex-1 rounded-xl border border-[#D8D2C9] bg-white px-2.5 py-1.5 text-xs focus:outline-none"
                        />
                        <Button
                          size="sm"
                          onClick={() =>
                            addSticker("label", customLabelInput.trim() || "SNAPZY")
                          }
                        >
                          Add
                        </Button>
                      </div>
                    </label>
                  </div>

                  {selectedSticker && (
                    <div className="space-y-3 rounded-2xl border border-[#B8A8DD] bg-[#F4F0FA] p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold capitalize text-[#413264]">
                          Selected: {selectedSticker.type}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            updateDesign((prev) => ({
                              ...prev,
                              stickers: prev.stickers.filter(
                                (s) => s.id !== selectedSticker.id,
                              ),
                            }));
                            setSelectedStickerId(null);
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700"
                        >
                          <Trash2 className="h-3 w-3" />
                          Remove
                        </button>
                      </div>

                      <label className="block text-[11px] font-semibold text-[#413264]">
                        Size ({selectedSticker.size}px)
                        <input
                          type="range"
                          min={20}
                          max={76}
                          value={selectedSticker.size}
                          onChange={(e) =>
                            updateDesign((prev) => ({
                              ...prev,
                              stickers: prev.stickers.map((s) =>
                                s.id === selectedSticker.id
                                  ? { ...s, size: Number(e.target.value) }
                                  : s,
                              ),
                            }))
                          }
                          className="mt-1 w-full accent-[#413264]"
                        />
                      </label>

                      <label className="block text-[11px] font-semibold text-[#413264]">
                        Rotation ({selectedSticker.rotation}°)
                        <input
                          type="range"
                          min={-45}
                          max={45}
                          value={selectedSticker.rotation}
                          onChange={(e) =>
                            updateDesign((prev) => ({
                              ...prev,
                              stickers: prev.stickers.map((s) =>
                                s.id === selectedSticker.id
                                  ? { ...s, rotation: Number(e.target.value) }
                                  : s,
                              ),
                            }))
                          }
                          className="mt-1 w-full accent-[#413264]"
                        />
                      </label>

                      <label className="flex items-center justify-between text-[11px] font-semibold text-[#413264]">
                        <span>Color</span>
                        <input
                          type="color"
                          value={selectedSticker.color}
                          onChange={(e) =>
                            updateDesign((prev) => ({
                              ...prev,
                              stickers: prev.stickers.map((s) =>
                                s.id === selectedSticker.id
                                  ? { ...s, color: e.target.value }
                                  : s,
                              ),
                            }))
                          }
                          className="h-7 w-12 cursor-pointer rounded border border-[#D8D2C9] bg-white"
                        />
                      </label>
                    </div>
                  )}

                  {design.stickers.length > 0 && (
                    <p className="text-[11px] text-[#85817D]">
                      Tip: Drag stickers directly on the Final Preview canvas to reposition them.
                    </p>
                  )}
                </div>
              )}

              {leftTab === "text" && (
                <div className="space-y-4">
                  <p className="text-xs font-bold text-[#85817D] uppercase">
                    Strip Caption & Frame
                  </p>
                  <label className="block text-xs font-semibold text-[#222222]">
                    Footer Caption
                    <input
                      type="text"
                      maxLength={40}
                      value={design.captionText}
                      onChange={(e) =>
                        updateDesign((prev) => ({
                          ...prev,
                          captionText: e.target.value,
                        }))
                      }
                      placeholder="SNAPZY • MOMENT"
                      className="mt-1.5 w-full rounded-xl border border-[#D8D2C9] bg-[#FAF8F5] px-3 py-2 text-xs focus:border-[#222222] focus:outline-none"
                    />
                  </label>

                  <label className="block text-xs font-semibold text-[#222222]">
                    Caption Color
                    <input
                      type="color"
                      value={design.captionColor}
                      onChange={(e) =>
                        updateDesign((prev) => ({
                          ...prev,
                          captionColor: e.target.value,
                        }))
                      }
                      className="mt-1.5 h-9 w-full cursor-pointer rounded-xl border border-[#D8D2C9] bg-white p-1"
                    />
                  </label>

                  <div>
                    <p className="text-xs font-semibold text-[#222222]">
                      Frame Style
                    </p>
                    <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                      {(
                        ["clean", "soft", "editorial", "film", "polaroid", "retro"] as const
                      ).map((style) => (
                        <button
                          key={style}
                          type="button"
                          onClick={() =>
                            updateDesign((prev) => ({
                              ...prev,
                              frameStyle: style,
                            }))
                          }
                          className={`cursor-pointer rounded-xl py-1.5 text-xs font-semibold capitalize transition ${
                            design.frameStyle === style
                              ? "bg-[#171717] text-[#FAF8F5]"
                              : "border border-[#E5E0D8] bg-[#FAF8F5] text-[#222222]"
                          }`}
                        >
                          {style}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </aside>

        {/* CENTER STAGE: Camera Booth OR Live Canvas Preview + Shot Strip */}
        <section
          className={`space-y-4 lg:col-span-6 ${
            mobilePane === "booth" ? "block" : "hidden lg:block"
          }`}
        >
          {/* Capture Mode & Timer Pill Bar */}
          <Card className="flex flex-wrap items-center justify-between gap-3 p-3.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {CAPTURE_MODES.map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  disabled={isCapturingSequence}
                  onClick={() => handleModeChange(mode.id)}
                  className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    captureMode === mode.id
                      ? "bg-[#171717] text-[#FAF8F5]"
                      : "bg-[#F1EEEA] text-[#222222] hover:bg-[#E7E2DC]"
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 rounded-full bg-[#F1EEEA] p-1">
              {COUNTDOWN_OPTIONS.map((opt) => (
                <button
                  key={opt.seconds}
                  type="button"
                  disabled={isCapturingSequence}
                  onClick={() => setCountdownSeconds(opt.seconds)}
                  className={`cursor-pointer rounded-full px-2.5 py-1 font-mono text-xs font-semibold transition ${
                    countdownSeconds === opt.seconds
                      ? "bg-[#FFFFFF] text-[#222222] shadow-xs"
                      : "text-[#85817D] hover:text-[#222222]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </Card>

          {stageView === "camera" ? (
            <CameraBoothStage
              attachVideoElement={camera.attachVideoElement}
              status={camera.status}
              errorMessage={camera.errorMessage}
              devices={camera.devices}
              selectedDeviceId={camera.selectedDeviceId}
              mirrored={camera.mirrored}
              onToggleMirrored={() => camera.setMirrored((m) => !m)}
              onStartCamera={() => void camera.startCamera()}
              onStopCamera={camera.stopCamera}
              onSwitchDevice={(id) => void camera.switchCameraDevice(id)}
              onToggleFacing={() => void camera.toggleFacingMode()}
              liveFilterCss={liveFilterCss}
              countdownValue={countdownValue}
              flashActive={flashActive}
              isCapturingSequence={isCapturingSequence}
              currentShotIndex={currentShotIndex}
              targetShotCount={currentLayoutMeta.slots}
              retakeTargetIndex={retakeTargetIndex}
              onTriggerCapture={() => void handleStartCaptureSequence()}
              onCancelSequence={handleCancelSequence}
              onUploadPhotos={(files) => void handleUploadGalleryPhotos(files)}
            />
          ) : (
            <div className="space-y-3">
              <LiveCanvasPreview
                photos={photos}
                design={design}
                includeWatermark={includeWatermark}
                selectedStickerId={selectedStickerId}
                onSelectSticker={setSelectedStickerId}
                onMoveSticker={(id, x, y) =>
                  setDesign((prev) => ({
                    ...prev,
                    stickers: prev.stickers.map((s) =>
                      s.id === id ? { ...s, x, y } : s,
                    ),
                  }))
                }
              />
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setStageView("camera");
                    if (camera.status !== "active") {
                      void camera.startCamera();
                    }
                  }}
                >
                  <Camera className="h-3.5 w-3.5" />
                  Back to Camera
                </Button>
                <Button variant="outline" size="sm" onClick={() => void handleRetakeAll()}>
                  <RefreshCw className="h-3.5 w-3.5" />
                  Retake Session
                </Button>
              </div>
            </div>
          )}

          {/* Captured Shots Tray */}
          <Card className="p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#222222] uppercase">
                Captured Poses ({photos.length} / {currentLayoutMeta.slots})
              </p>
              {photos.length > 0 && (
                <button
                  type="button"
                  onClick={() => void handleRetakeAll()}
                  className="cursor-pointer text-xs font-semibold text-rose-600 hover:underline"
                >
                  Clear & Retake All
                </button>
              )}
            </div>

            {photos.length === 0 ? (
              <p className="mt-3 text-xs text-[#85817D]">
                Your captured shots will appear here. You can retake, reorder, or remove individual poses before exporting.
              </p>
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {photos.map((shot, idx) => (
                  <div
                    key={shot.id}
                    className="group relative overflow-hidden rounded-2xl border border-[#E5E0D8] bg-[#FAF8F5]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={shot.dataUrl}
                      alt={`Captured pose ${idx + 1}`}
                      className="aspect-[4/3] w-full object-cover"
                      style={{
                        filter: liveFilterCss === "none" ? undefined : liveFilterCss,
                      }}
                    />
                    <div className="flex items-center justify-between gap-1 px-2 py-1.5">
                      <span className="font-mono text-[10px] font-bold text-[#85817D]">
                        #{idx + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMovePhoto(idx, -1)}
                          className="cursor-pointer rounded p-0.5 text-[#222222] hover:bg-[#F1EEEA] disabled:opacity-30"
                          title="Move left"
                        >
                          <ArrowLeft className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === photos.length - 1}
                          onClick={() => handleMovePhoto(idx, 1)}
                          className="cursor-pointer rounded p-0.5 text-[#222222] hover:bg-[#F1EEEA] disabled:opacity-30"
                          title="Move right"
                        >
                          <ArrowRight className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleRetakeSingle(idx)}
                          className="cursor-pointer rounded p-0.5 text-[#222222] hover:bg-[#E9AFC0]/30"
                          title="Retake this shot"
                        >
                          <RotateCw className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(idx)}
                          className="cursor-pointer rounded p-0.5 text-rose-600 hover:bg-rose-50"
                          title="Remove shot"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </section>

        {/* RIGHT SIDEBAR: Adjustments, History, Export & Save */}
        <aside
          className={`space-y-4 lg:col-span-3 ${
            mobilePane === "export" ? "block" : "hidden lg:block"
          }`}
        >
          <Card className="space-y-4 p-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#222222] uppercase">
                <Sliders className="h-3.5 w-3.5" />
                Adjustments
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={historyPast.length === 0}
                  onClick={handleUndo}
                  className="cursor-pointer rounded-full p-1.5 text-[#222222] hover:bg-[#F1EEEA] disabled:opacity-30"
                  title="Undo"
                >
                  <Undo2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={historyFuture.length === 0}
                  onClick={handleRedo}
                  className="cursor-pointer rounded-full p-1.5 text-[#222222] hover:bg-[#F1EEEA] disabled:opacity-30"
                  title="Redo"
                >
                  <Redo2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleResetDesign}
                  className="cursor-pointer rounded-full p-1.5 text-[#85817D] hover:bg-[#F1EEEA] hover:text-[#222222]"
                  title="Reset Design"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {(
              [
                { key: "brightness", label: "Brightness", min: 65, max: 135, unit: "%" },
                { key: "contrast", label: "Contrast", min: 65, max: 135, unit: "%" },
                { key: "saturation", label: "Saturation", min: 0, max: 170, unit: "%" },
                { key: "blur", label: "Soft Blur", min: 0, max: 6, unit: "px" },
              ] as const
            ).map((adj) => (
              <div key={adj.key}>
                <div className="flex justify-between text-xs font-semibold">
                  <span>{adj.label}</span>
                  <span className="font-mono text-[#85817D]">
                    {design.adjustments[adj.key]}
                    {adj.unit}
                  </span>
                </div>
                <input
                  type="range"
                  min={adj.min}
                  max={adj.max}
                  step={adj.key === "blur" ? 0.5 : 1}
                  value={design.adjustments[adj.key]}
                  onChange={(e) =>
                    updateDesign((prev) => ({
                      ...prev,
                      adjustments: {
                        ...prev.adjustments,
                        [adj.key]: Number(e.target.value),
                      },
                    }))
                  }
                  className="mt-1 w-full accent-[#171717]"
                />
              </div>
            ))}
          </Card>

          {/* Final Export & Save Panel */}
          <Card className="space-y-4 p-4">
            <h2 className="text-xs font-bold text-[#222222] uppercase">
              Export & Save
            </h2>

            <label className="block text-xs font-semibold text-[#222222]">
              Creation Title
              <input
                type="text"
                maxLength={80}
                value={creationTitle}
                onChange={(e) => setCreationTitle(e.target.value)}
                placeholder="Friday Night Booth"
                className="mt-1.5 w-full rounded-xl border border-[#D8D2C9] bg-[#FAF8F5] px-3 py-2 text-xs focus:border-[#222222] focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="secondary"
                size="sm"
                loading={exportingFormat === "png"}
                onClick={() => void handleDownload("png")}
              >
                <Download className="h-3.5 w-3.5" />
                PNG
              </Button>
              <Button
                variant="secondary"
                size="sm"
                loading={exportingFormat === "jpg"}
                onClick={() => void handleDownload("jpg")}
              >
                <Download className="h-3.5 w-3.5" />
                JPG
              </Button>
            </div>

            <Button
              variant="primary"
              size="md"
              loading={savingToCloud}
              onClick={() => void handleSaveToCreations()}
              className="w-full"
            >
              <BookmarkCheck className="h-4 w-4 text-[#E9AFC0]" />
              Save to My Creations
            </Button>

            {includeWatermark && (
              <div className="rounded-2xl border border-[#E9AFC0] bg-[#FDF2F5] p-3 text-[11px] leading-relaxed text-[#222222]">
                <p className="font-bold text-[#6D2E42]">
                  Free Mode Watermark Active
                </p>
                <p className="mt-0.5 text-[#85817D]">
                  Exports include a SNAPZY watermark. Upgrade to Pro (₱299/mo) or
                  start your 7-day free trial to remove it.
                </p>
                <Link
                  href={isAuthenticated ? "/billing" : "/sign-up"}
                  className="mt-2 inline-flex items-center gap-1 font-bold text-[#222222] underline underline-offset-4"
                >
                  <Crown className="h-3 w-3 text-[#D65A7E]" />
                  {isAuthenticated ? "Remove Watermark (₱299 Pro)" : "Start 7-Day Free Trial"}
                </Link>
              </div>
            )}

            <div className="rounded-2xl bg-[#F1EEEA] p-3 text-[11px] leading-relaxed text-[#85817D]">
              <p className="inline-flex items-center gap-1.5 font-semibold text-[#222222]">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Private by design
              </p>
              <p className="mt-1">
                Raw camera captures stay locally in your browser. Nothing uploads
                to Convex File Storage unless you click Save.
              </p>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
