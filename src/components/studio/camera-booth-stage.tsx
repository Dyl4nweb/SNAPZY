"use client";

import React, { useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Camera,
  CameraOff,
  FlipHorizontal2,
  ImagePlus,
  Loader2,
  RefreshCw,
  ShieldCheck,
  SwitchCamera,
  VideoOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CameraStatus, VideoDeviceOption } from "@/features/camera/use-booth-camera";

export function CameraBoothStage({
  attachVideoElement,
  status,
  errorMessage,
  devices,
  selectedDeviceId,
  mirrored,
  onToggleMirrored,
  onStartCamera,
  onStopCamera,
  onSwitchDevice,
  onToggleFacing,
  liveFilterCss,
  countdownValue,
  flashActive,
  isCapturingSequence,
  currentShotIndex,
  targetShotCount,
  retakeTargetIndex,
  onTriggerCapture,
  onCancelSequence,
  onUploadPhotos,
}: {
  attachVideoElement: (el: HTMLVideoElement | null) => void;
  status: CameraStatus;
  errorMessage: string | null;
  devices: VideoDeviceOption[];
  selectedDeviceId: string;
  mirrored: boolean;
  onToggleMirrored: () => void;
  onStartCamera: () => void;
  onStopCamera: () => void;
  onSwitchDevice: (deviceId: string) => void;
  onToggleFacing: () => void;
  liveFilterCss: string;
  countdownValue: number | null;
  flashActive: boolean;
  isCapturingSequence: boolean;
  currentShotIndex: number;
  targetShotCount: number;
  retakeTargetIndex: number | null;
  onTriggerCapture: () => void;
  onCancelSequence: () => void;
  onUploadPhotos?: (files: FileList) => void;
}) {
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const triggerGalleryUpload = () => {
    galleryInputRef.current?.click();
  };
  return (
    <div className="flex flex-col gap-4">
      {/* Camera Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E5E0D8] bg-[#FFFFFF] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              status === "active"
                ? "bg-emerald-500"
                : status === "loading"
                  ? "bg-amber-400 animate-pulse"
                  : "bg-[#D8D2C9]"
            }`}
          />
          <span className="text-xs font-semibold text-[#222222]">
            {status === "active"
              ? "Live Camera Ready"
              : status === "loading"
                ? "Starting Camera..."
                : "Camera Standby"}
          </span>
          {retakeTargetIndex !== null && (
            <span className="rounded-full bg-[#E9AFC0]/30 px-2.5 py-0.5 text-[11px] font-semibold text-[#6D2E42]">
              Retaking Pose #{retakeTargetIndex + 1}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {devices.length > 1 && status === "active" && (
            <select
              aria-label="Select camera"
              value={selectedDeviceId}
              onChange={(e) => onSwitchDevice(e.target.value)}
              className="h-8 rounded-full border border-[#D8D2C9] bg-[#FAF8F5] px-3 text-xs font-medium text-[#222222] focus:outline-none"
            >
              {devices.map((d) => (
                <option key={d.deviceId} value={d.deviceId}>
                  {d.label}
                </option>
              ))}
            </select>
          )}

          {status === "active" && (
            <>
              <button
                type="button"
                onClick={onToggleFacing}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[#E5E0D8] bg-[#F1EEEA] px-3 text-xs font-medium text-[#222222] transition hover:bg-[#E7E2DC]"
                title="Switch front/rear camera"
              >
                <SwitchCamera className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Flip Lens</span>
              </button>
              <button
                type="button"
                onClick={onToggleMirrored}
                className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition ${
                  mirrored
                    ? "border-[#222222] bg-[#171717] text-[#FAF8F5]"
                    : "border-[#E5E0D8] bg-[#F1EEEA] text-[#222222]"
                }`}
                title="Mirror preview"
              >
                <FlipHorizontal2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Mirror</span>
              </button>
              <button
                type="button"
                onClick={onStopCamera}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 text-xs font-medium text-rose-700 transition hover:bg-rose-100"
              >
                <CameraOff className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Stop</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Viewfinder */}
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[2rem] border border-[#E5E0D8] bg-[#171717] shadow-lg sm:aspect-[4/3]">
        {/* Live video element */}
        <video
          ref={attachVideoElement}
          playsInline
          muted
          autoPlay
          className={`h-full w-full object-cover transition-opacity duration-200 ${
            status === "active" ? "opacity-100" : "opacity-0"
          }`}
          style={{
            transform: mirrored ? "scaleX(-1)" : "none",
            filter: liveFilterCss === "none" ? undefined : liveFilterCss,
          }}
        />

        {/* Idle / Permission / Error / Loading Overlays */}
        {status === "idle" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#171717] p-6 text-center text-[#FAF8F5]">
            <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-[#E9AFC0]/20 text-[#E9AFC0]">
              <Camera className="h-8 w-8" />
            </div>
            <h2 className="mt-5 text-xl font-bold sm:text-2xl">
              Open your camera to begin
            </h2>
            <p className="mt-2 max-w-md text-sm text-[#A7A29D]">
              SNAPZY never turns on your camera automatically. All photos stay in
              your browser unless you choose to save them.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button size="lg" variant="accent" onClick={onStartCamera}>
                <Camera className="h-4 w-4" />
                Allow & Open Camera
              </Button>
              {onUploadPhotos && (
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={triggerGalleryUpload}
                >
                  <ImagePlus className="h-4 w-4" />
                  Upload Photos
                </Button>
              )}
            </div>
            <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-[#A7A29D]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#B8A8DD]" />
              Supports laptop webcams & mobile front/rear cameras
            </p>
          </div>
        )}

        {status === "loading" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#171717] p-6 text-center text-[#FAF8F5]">
            <Loader2 className="h-10 w-10 animate-spin text-[#E9AFC0]" />
            <p className="mt-4 text-sm font-medium text-[#D6D1CB]">
              Connecting to your camera...
            </p>
          </div>
        )}

        {(status === "permission-denied" ||
          status === "unavailable" ||
          status === "error") && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#171717] p-6 text-center text-[#FAF8F5]">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-300">
              <VideoOff className="h-7 w-7" />
            </div>
            <h2 className="mt-4 text-lg font-bold">
              {status === "permission-denied"
                ? "Camera Permission Needed"
                : status === "unavailable"
                  ? "No Camera Detected"
                  : "Camera Connection Issue"}
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#A7A29D]">
              {errorMessage}
            </p>
            {status === "permission-denied" && (
              <div className="mt-4 max-w-md rounded-2xl border border-white/10 bg-white/5 p-3.5 text-left text-xs text-[#D6D1CB]">
                <p className="font-semibold text-[#FAF8F5]">How to enable:</p>
                <p className="mt-1">
                  Click the camera/lock icon in your browser&apos;s address bar,
                  set Camera to &ldquo;Allow&rdquo;, then click Restart Camera below.
                </p>
              </div>
            )}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <Button variant="accent" size="md" onClick={onStartCamera}>
                <RefreshCw className="h-4 w-4" />
                Restart Camera
              </Button>
              {onUploadPhotos && (
                <Button
                  variant="secondary"
                  size="md"
                  onClick={triggerGalleryUpload}
                >
                  <ImagePlus className="h-4 w-4" />
                  Upload from Gallery
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Active Viewfinder HUD */}
        {status === "active" && (
          <>
            <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2">
              <span className="rounded-full bg-[#171717]/70 px-3 py-1 font-mono text-xs font-semibold text-[#FAF8F5] backdrop-blur-xs">
                {retakeTargetIndex !== null
                  ? `RETAKE POSE ${retakeTargetIndex + 1}`
                  : isCapturingSequence
                    ? `POSE ${Math.min(currentShotIndex + 1, targetShotCount)} / ${targetShotCount}`
                    : `${targetShotCount} ${targetShotCount === 1 ? "POSE" : "POSES"}`}
              </span>
            </div>

            {/* Subtle framing corner guides */}
            <div className="pointer-events-none absolute inset-4 rounded-2xl border border-white/15" />
          </>
        )}

        {/* Countdown Overlay */}
        <AnimatePresence>
          {countdownValue !== null && (
            <motion.div
              key={countdownValue}
              initial={{ scale: 0.65, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.35, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#171717]/25"
            >
              <span className="flex h-28 w-28 items-center justify-center rounded-full border-2 border-[#FAF8F5]/70 bg-[#171717]/65 font-mono text-6xl font-extrabold text-[#FAF8F5] shadow-2xl backdrop-blur-sm">
                {countdownValue}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Shutter Flash */}
        <AnimatePresence>
          {flashActive && (
            <motion.div
              initial={{ opacity: 0.95 }}
              animate={{ opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="pointer-events-none absolute inset-0 bg-white"
            />
          )}
        </AnimatePresence>
      </div>

      {/* Capture Shutter Bar */}
      {status === "active" && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          {isCapturingSequence ? (
            <Button
              size="lg"
              variant="danger"
              onClick={onCancelSequence}
              className="min-w-[200px]"
            >
              Cancel Session
            </Button>
          ) : (
            <>
              <Button
                size="lg"
                variant="primary"
                onClick={onTriggerCapture}
                className="min-h-[48px] w-full shadow-md sm:w-auto sm:min-w-[220px]"
              >
                <Camera className="h-5 w-5 text-[#E9AFC0]" />
                {retakeTargetIndex !== null
                  ? `Capture Retake #${retakeTargetIndex + 1}`
                  : targetShotCount === 1
                    ? "Snap Photo"
                    : `Start ${targetShotCount}-Pose Booth`}
              </Button>
              {onUploadPhotos && (
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={triggerGalleryUpload}
                  className="min-h-[48px] w-full sm:w-auto"
                >
                  <ImagePlus className="h-4 w-4" />
                  Upload Instead
                </Button>
              )}
            </>
          )}
        </div>
      )}

      {onUploadPhotos && (
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple={retakeTargetIndex === null && targetShotCount > 1}
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              onUploadPhotos(e.target.files);
              e.target.value = "";
            }
          }}
          className="hidden"
        />
      )}
    </div>
  );
}
