"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CapturedPhoto } from "@/features/photo-editor/studio-config";

export type CameraStatus =
  | "idle"
  | "loading"
  | "active"
  | "permission-denied"
  | "unavailable"
  | "error";

export interface VideoDeviceOption {
  deviceId: string;
  label: string;
}

export function useBoothCamera() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [status, setStatus] = useState<CameraStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [devices, setDevices] = useState<VideoDeviceOption[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>("");
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [mirrored, setMirrored] = useState<boolean>(true);

  const stopCamera = useCallback(() => {
    const stream = streamRef.current;
    if (stream) {
      stream.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // ignore cleanup failures
        }
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setStatus("idle");
  }, []);

  const refreshDevices = useCallback(async () => {
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.enumerateDevices
    ) {
      return;
    }
    try {
      const list = await navigator.mediaDevices.enumerateDevices();
      const cams = list
        .filter((d) => d.kind === "videoinput")
        .map((d, idx) => ({
          deviceId: d.deviceId,
          label: d.label || `Camera ${idx + 1}`,
        }));
      setDevices(cams);
    } catch {
      // ignore enumeration issues
    }
  }, []);

  const startCamera = useCallback(
    async (opts?: { deviceId?: string; facing?: "user" | "environment" }) => {
      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        setStatus("unavailable");
        setErrorMessage(
          "Camera access is not supported in this browser or context. Try HTTPS or a modern desktop/mobile browser.",
        );
        return false;
      }

      // Stop any previous tracks cleanly before opening a new stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }

      setStatus("loading");
      setErrorMessage(null);

      const targetDeviceId = opts?.deviceId ?? selectedDeviceId;
      const targetFacing = opts?.facing ?? facingMode;

      const videoConstraint: MediaTrackConstraints = targetDeviceId
        ? {
            deviceId: { exact: targetDeviceId },
            width: { ideal: 1280 },
            height: { ideal: 960 },
          }
        : {
            facingMode: { ideal: targetFacing },
            width: { ideal: 1280 },
            height: { ideal: 960 },
          };

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraint,
          audio: false,
        });

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }

        const activeTrack = stream.getVideoTracks()[0];
        const settings = activeTrack?.getSettings();
        if (settings?.deviceId) {
          setSelectedDeviceId(settings.deviceId);
        }
        if (settings?.facingMode === "environment") {
          setFacingMode("environment");
          setMirrored(false);
        } else if (opts?.facing === "user") {
          setFacingMode("user");
          setMirrored(true);
        }

        await refreshDevices();
        setStatus("active");
        return true;
      } catch (err) {
        const domErr = err as DOMException | undefined;
        const name = domErr?.name ?? "";

        if (name === "NotAllowedError" || name === "PermissionDeniedError") {
          setStatus("permission-denied");
          setErrorMessage(
            "Camera permission was blocked. Allow camera access in your browser's address bar settings, then click Retry.",
          );
        } else if (
          name === "NotFoundError" ||
          name === "DevicesNotFoundError"
        ) {
          setStatus("unavailable");
          setErrorMessage(
            "No webcam or camera device was detected on this device.",
          );
        } else if (name === "NotReadableError" || name === "TrackStartError") {
          setStatus("error");
          setErrorMessage(
            "Your camera is currently busy in another app. Close other video apps and restart the camera.",
          );
        } else {
          setStatus("error");
          setErrorMessage(
            domErr?.message || "Unable to initialize your camera right now.",
          );
        }
        return false;
      }
    },
    [facingMode, refreshDevices, selectedDeviceId],
  );

  const switchCameraDevice = useCallback(
    async (deviceId: string) => {
      setSelectedDeviceId(deviceId);
      if (status === "active") {
        await startCamera({ deviceId });
      }
    },
    [startCamera, status],
  );

  const toggleFacingMode = useCallback(async () => {
    const nextFacing = facingMode === "user" ? "environment" : "user";
    setFacingMode(nextFacing);
    setSelectedDeviceId("");
    setMirrored(nextFacing === "user");
    if (status === "active") {
      await startCamera({ deviceId: "", facing: nextFacing });
    }
  }, [facingMode, startCamera, status]);

  const capturePhoto = useCallback((): CapturedPhoto | null => {
    const video = videoRef.current;
    if (!video || video.readyState < 2 || !video.videoWidth || !video.videoHeight) {
      return null;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.save();
    if (mirrored) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    ctx.restore();

    const dataUrl = canvas.toDataURL("image/png");
    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      dataUrl,
      width: canvas.width,
      height: canvas.height,
      capturedAt: Date.now(),
    };
  }, [mirrored]);

  // Attach stream if video element mounts after stream became active
  const attachVideoElement = useCallback((el: HTMLVideoElement | null) => {
    videoRef.current = el;
    if (el && streamRef.current && el.srcObject !== streamRef.current) {
      el.srcObject = streamRef.current;
      void el.play().catch(() => {});
    }
  }, []);

  // Ensure tracks always stop on unmount or page navigation
  useEffect(() => {
    const handlePageHide = () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
    window.addEventListener("pagehide", handlePageHide);
    return () => {
      window.removeEventListener("pagehide", handlePageHide);
      handlePageHide();
    };
  }, []);

  return {
    attachVideoElement,
    status,
    errorMessage,
    devices,
    selectedDeviceId,
    facingMode,
    mirrored,
    setMirrored,
    startCamera,
    stopCamera,
    switchCameraDevice,
    toggleFacingMode,
    capturePhoto,
  };
}
