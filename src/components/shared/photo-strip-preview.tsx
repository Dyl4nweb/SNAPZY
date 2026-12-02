import React from "react";
import { Heart, Sparkles, Star, Flower2 } from "lucide-react";

export interface TemplatePreviewConfig {
  layoutId: string;
  photoCount: number;
  backgroundColor: string;
  borderColor: string;
  borderThickness: number;
  photoSpacing: number;
  cornerRadius: number;
  aspectRatio: string;
  defaultFilter: string;
  captionText?: string;
  captionColor?: string;
  frameStyle?: string;
  defaultStickers?: Array<{
    type: string;
    x: number;
    y: number;
    size: number;
    rotation: number;
    label?: string;
  }>;
}

const SAMPLE_MOODS = [
  "linear-gradient(135deg, #FADCE6 0%, #E9AFC0 100%)",
  "linear-gradient(135deg, #E2DCF5 0%, #B8A8DD 100%)",
  "linear-gradient(135deg, #F4EAE0 0%, #DFC9B4 100%)",
  "linear-gradient(135deg, #DCE7EA 0%, #B7CAD1 100%)",
  "linear-gradient(135deg, #F6E2DA 0%, #E3B6A6 100%)",
  "linear-gradient(135deg, #E9E2F5 0%, #D4B7D8 100%)",
];

function filterStyleOf(filter: string): React.CSSProperties {
  switch (filter) {
    case "bw":
      return { filter: "grayscale(1) contrast(1.1)" };
    case "vintage":
      return { filter: "sepia(0.35) contrast(1.05) brightness(0.96)" };
    case "warm":
      return { filter: "sepia(0.18) saturate(1.2) brightness(1.03)" };
    case "cool":
      return { filter: "hue-rotate(12deg) saturate(0.95) contrast(1.04)" };
    case "soft":
      return { filter: "brightness(1.06) contrast(0.92) saturate(0.95)" };
    case "retro":
      return { filter: "sepia(0.28) contrast(1.14) saturate(1.15)" };
    case "sepia":
      return { filter: "sepia(0.75) contrast(1.02)" };
    default:
      return {};
  }
}

export function TemplateStripArtwork({
  config,
  compact = false,
}: {
  config: TemplatePreviewConfig;
  compact?: boolean;
}) {
  const isTwoCol =
    config.layoutId.includes("grid") ||
    config.layoutId.includes("two-col") ||
    config.layoutId.includes("collage");
  const isFilm = config.frameStyle === "film" || config.layoutId.includes("film");
  const isPolaroid =
    config.frameStyle === "polaroid" || config.layoutId.includes("polaroid");
  const count = Math.min(config.photoCount || 4, 6);

  return (
    <div
      className={`relative mx-auto flex flex-col items-center justify-between shadow-md transition-transform duration-300 ${
        compact ? "w-36 p-2.5" : "w-48 p-3.5"
      }`}
      style={{
        backgroundColor: config.backgroundColor,
        border: `2px solid ${config.borderColor}`,
        borderRadius: `${Math.min(config.cornerRadius + 6, 20)}px`,
        paddingBottom: isPolaroid ? (compact ? "22px" : "30px") : undefined,
      }}
    >
      {isFilm && (
        <div className="mb-1.5 flex w-full justify-between px-1 opacity-70">
          {Array.from({ length: 6 }).map((_, i) => (
            <span
              key={i}
              className="h-1.5 w-2.5 rounded-[2px] bg-[#FAF8F5]/75"
            />
          ))}
        </div>
      )}

      <div
        className={`grid w-full gap-1.5 ${
          isTwoCol ? "grid-cols-2" : "grid-cols-1"
        }`}
      >
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            className="relative overflow-hidden"
            style={{
              aspectRatio: isTwoCol ? "1 / 1" : "4 / 3",
              borderRadius: `${Math.max(2, Math.min(config.cornerRadius, 12))}px`,
              background: SAMPLE_MOODS[i % SAMPLE_MOODS.length],
              ...filterStyleOf(config.defaultFilter),
            }}
          >
            {/* Minimalist playful silhouette inside sample frame */}
            <svg
              viewBox="0 0 120 90"
              className="h-full w-full opacity-55"
              preserveAspectRatio="xMidYMid slice"
            >
              <circle cx="60" cy="34" r="14" fill="#222222" fillOpacity="0.22" />
              <path
                d="M32 82c3-18 14-27 28-27s25 9 28 27"
                fill="#222222"
                fillOpacity="0.2"
              />
              <circle cx="88" cy="20" r="4" fill="#FAF8F5" fillOpacity="0.6" />
            </svg>
          </div>
        ))}
      </div>

      {config.captionText && (
        <p
          className="mt-2 truncate text-center font-mono text-[9px] font-semibold tracking-[0.16em] uppercase"
          style={{ color: config.captionColor ?? "#222222" }}
        >
          {config.captionText}
        </p>
      )}

      {isFilm && (
        <div className="mt-1.5 flex w-full justify-between px-1 opacity-70">
          {Array.from({ length: 6 }).map((_, i) => (
            <span
              key={i}
              className="h-1.5 w-2.5 rounded-[2px] bg-[#FAF8F5]/75"
            />
          ))}
        </div>
      )}

      {(config.defaultStickers ?? []).slice(0, 3).map((sticker, idx) => {
        const iconProps = {
          className: "h-3.5 w-3.5",
          style: {
            color:
              sticker.type === "heart"
                ? "#D65A7E"
                : sticker.type === "star"
                  ? "#C7922E"
                  : "#7C66B3",
          },
        };
        return (
          <span
            key={idx}
            className="pointer-events-none absolute"
            style={{
              left: `${sticker.x * 100}%`,
              top: `${sticker.y * 100}%`,
              transform: `translate(-50%, -50%) rotate(${sticker.rotation}deg)`,
            }}
          >
            {sticker.type === "heart" && <Heart {...iconProps} fill="currentColor" />}
            {sticker.type === "star" && <Star {...iconProps} fill="currentColor" />}
            {sticker.type === "flower" && <Flower2 {...iconProps} />}
            {sticker.type !== "heart" &&
              sticker.type !== "star" &&
              sticker.type !== "flower" && <Sparkles {...iconProps} />}
          </span>
        );
      })}
    </div>
  );
}
