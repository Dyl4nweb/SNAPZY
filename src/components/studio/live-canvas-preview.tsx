"use client";

import React, { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { renderCompositionToCanvas } from "@/features/photo-editor/render-composition";
import type {
  CapturedPhoto,
  StudioDesignState,
} from "@/features/photo-editor/studio-config";

export function LiveCanvasPreview({
  photos,
  design,
  includeWatermark,
  selectedStickerId,
  onSelectSticker,
  onMoveSticker,
}: {
  photos: CapturedPhoto[];
  design: StudioDesignState;
  includeWatermark: boolean;
  selectedStickerId: string | null;
  onSelectSticker: (id: string | null) => void;
  onMoveSticker: (id: string, x: number, y: number) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [draggingId, setDraggingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      renderCompositionToCanvas({
        photos,
        design,
        scale: 1,
        includeWatermark,
      })
        .then((canvas) => {
          if (!cancelled) {
            setPreviewUrl(canvas.toDataURL("image/jpeg", 0.84));
          }
        })
        .catch(() => {});
    }, 60);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [photos, design, includeWatermark]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingId || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.min(0.95, Math.max(0.05, (e.clientX - rect.left) / rect.width));
    const y = Math.min(0.95, Math.max(0.05, (e.clientY - rect.top) / rect.height));
    onMoveSticker(draggingId, Number(x.toFixed(3)), Number(y.toFixed(3)));
  };

  return (
    <div className="relative flex min-h-[420px] items-center justify-center rounded-[2rem] border border-[#E5E0D8] bg-[#F1EEEA] p-6 studio-grid-bg">
      {!previewUrl ? (
        <div className="flex flex-col items-center gap-2 text-[#85817D]">
          <Loader2 className="h-7 w-7 animate-spin" />
          <span className="text-xs font-medium">Rendering composition...</span>
        </div>
      ) : (
        <div
          ref={containerRef}
          onPointerMove={handlePointerMove}
          onPointerUp={() => setDraggingId(null)}
          onPointerLeave={() => setDraggingId(null)}
          onClick={() => onSelectSticker(null)}
          className="relative inline-block max-h-[620px] select-none touch-none"
        >
          {previewUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt="SNAPZY composition preview"
              draggable={false}
              className="max-h-[600px] w-auto rounded-2xl shadow-2xl"
            />
          )}

          {/* Interactive sticker handles overlay */}
          {design.stickers.map((sticker) => {
            const selected = sticker.id === selectedStickerId;
            return (
              <button
                key={sticker.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectSticker(sticker.id);
                }}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onSelectSticker(sticker.id);
                  setDraggingId(sticker.id);
                }}
                title="Drag to move sticker"
                aria-label={`Move ${sticker.type} sticker`}
                className={`absolute h-9 w-9 -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full transition active:cursor-grabbing ${
                  selected
                    ? "border-2 border-dashed border-[#222222] bg-[#FAF8F5]/35 shadow-sm"
                    : "border border-transparent hover:border-[#222222]/40"
                }`}
                style={{
                  left: `${sticker.x * 100}%`,
                  top: `${sticker.y * 100}%`,
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
