export type CaptureModeId = "single" | "3-strip" | "4-strip" | "6-collage";

export type FilterId =
  | "original"
  | "bw"
  | "vintage"
  | "warm"
  | "cool"
  | "soft"
  | "retro"
  | "sepia";

export type LayoutId =
  | "single"
  | "classic-strip-3"
  | "classic-strip-4"
  | "square-grid-4"
  | "two-col-collage-4"
  | "vintage-film-4"
  | "polaroid-frame"
  | "collage-6";

export type StickerType =
  | "heart"
  | "star"
  | "flower"
  | "sparkle"
  | "ribbon"
  | "label";

export interface StickerItem {
  id: string;
  type: StickerType;
  x: number; // 0..1 normalized
  y: number; // 0..1 normalized
  size: number; // px at 1x
  rotation: number; // degrees
  color: string;
  label?: string;
}

export interface ImageAdjustments {
  brightness: number; // 60..140
  contrast: number; // 60..140
  saturation: number; // 0..180
  blur: number; // 0..6
}

export interface StudioDesignState {
  layoutId: LayoutId;
  filterId: FilterId;
  adjustments: ImageAdjustments;
  backgroundColor: string;
  borderColor: string;
  borderThickness: number;
  photoSpacing: number;
  cornerRadius: number;
  aspectRatio: "4:3" | "1:1" | "3:4";
  captionText: string;
  captionColor: string;
  frameStyle: "clean" | "soft" | "editorial" | "film" | "polaroid" | "retro";
  stickers: StickerItem[];
}

export interface CapturedPhoto {
  id: string;
  dataUrl: string;
  width: number;
  height: number;
  capturedAt: number;
}

export const CAPTURE_MODES: Array<{
  id: CaptureModeId;
  label: string;
  count: number;
  defaultLayout: LayoutId;
}> = [
  { id: "single", label: "Single Photo", count: 1, defaultLayout: "single" },
  {
    id: "3-strip",
    label: "3-Photo Strip",
    count: 3,
    defaultLayout: "classic-strip-3",
  },
  {
    id: "4-strip",
    label: "4-Photo Strip",
    count: 4,
    defaultLayout: "classic-strip-4",
  },
  {
    id: "6-collage",
    label: "6-Photo Collage",
    count: 6,
    defaultLayout: "collage-6",
  },
];

export const COUNTDOWN_OPTIONS = [
  { label: "3s", seconds: 3 },
  { label: "5s", seconds: 5 },
  { label: "10s", seconds: 10 },
  { label: "Instant", seconds: 0 },
];

export const STUDIO_FILTERS: Array<{
  id: FilterId;
  name: string;
  proOnly: boolean;
  swatch: string;
}> = [
  { id: "original", name: "Original", proOnly: false, swatch: "#FAF8F5" },
  { id: "bw", name: "Black & White", proOnly: false, swatch: "#2B2B2B" },
  { id: "warm", name: "Warm Glow", proOnly: false, swatch: "#F5D7B8" },
  { id: "cool", name: "Cool Studio", proOnly: false, swatch: "#CFE1F2" },
  { id: "soft", name: "Soft Pastel", proOnly: true, swatch: "#F3D9E3" },
  { id: "vintage", name: "Vintage", proOnly: true, swatch: "#DEC9AE" },
  { id: "retro", name: "Retro 70s", proOnly: true, swatch: "#E5B58B" },
  { id: "sepia", name: "Sepia", proOnly: true, swatch: "#C7A683" },
];

export const STUDIO_LAYOUTS: Array<{
  id: LayoutId;
  name: string;
  slots: number;
  cols: number;
  proOnly: boolean;
  frameStyle: StudioDesignState["frameStyle"];
}> = [
  {
    id: "single",
    name: "Minimalist Card",
    slots: 1,
    cols: 1,
    proOnly: false,
    frameStyle: "clean",
  },
  {
    id: "classic-strip-3",
    name: "Classic 3-Strip",
    slots: 3,
    cols: 1,
    proOnly: false,
    frameStyle: "clean",
  },
  {
    id: "classic-strip-4",
    name: "Classic 4-Strip",
    slots: 4,
    cols: 1,
    proOnly: false,
    frameStyle: "clean",
  },
  {
    id: "square-grid-4",
    name: "Square 2x2 Grid",
    slots: 4,
    cols: 2,
    proOnly: false,
    frameStyle: "editorial",
  },
  {
    id: "two-col-collage-4",
    name: "Two-Column Collage",
    slots: 4,
    cols: 2,
    proOnly: true,
    frameStyle: "soft",
  },
  {
    id: "vintage-film-4",
    name: "Vintage Film Strip",
    slots: 4,
    cols: 1,
    proOnly: true,
    frameStyle: "film",
  },
  {
    id: "polaroid-frame",
    name: "Polaroid Strip",
    slots: 3,
    cols: 1,
    proOnly: true,
    frameStyle: "polaroid",
  },
  {
    id: "collage-6",
    name: "6-Photo Party Collage",
    slots: 6,
    cols: 2,
    proOnly: true,
    frameStyle: "clean",
  },
];

export const BACKGROUND_PRESETS = [
  { name: "Cream", bg: "#FAF8F5", border: "#E5E0D8", caption: "#222222" },
  { name: "Blush", bg: "#FDF2F5", border: "#E9AFC0", caption: "#6D2E42" },
  { name: "Lavender", bg: "#F4F0FA", border: "#B8A8DD", caption: "#413264" },
  { name: "Sand", bg: "#F1EEEA", border: "#D6CFC5", caption: "#222222" },
  { name: "Film Dark", bg: "#171717", border: "#2F2E2C", caption: "#FAF8F5" },
  { name: "Rosewood", bg: "#2B1E24", border: "#E9AFC0", caption: "#FAF8F5" },
];

export const DEFAULT_STUDIO_DESIGN: StudioDesignState = {
  layoutId: "classic-strip-4",
  filterId: "original",
  adjustments: {
    brightness: 100,
    contrast: 100,
    saturation: 100,
    blur: 0,
  },
  backgroundColor: "#FAF8F5",
  borderColor: "#E9AFC0",
  borderThickness: 20,
  photoSpacing: 14,
  cornerRadius: 12,
  aspectRatio: "4:3",
  captionText: "SNAPZY • MOMENT",
  captionColor: "#222222",
  frameStyle: "clean",
  stickers: [],
};

export function buildCssFilter(
  filterId: FilterId,
  adjustments: ImageAdjustments,
): string {
  const baseParts: string[] = [];

  switch (filterId) {
    case "bw":
      baseParts.push("grayscale(100%)", "contrast(1.08)");
      break;
    case "vintage":
      baseParts.push("sepia(35%)", "contrast(1.06)", "brightness(0.96)");
      break;
    case "warm":
      baseParts.push("sepia(18%)", "saturate(1.2)", "brightness(1.03)");
      break;
    case "cool":
      baseParts.push("hue-rotate(12deg)", "saturate(0.92)", "contrast(1.05)");
      break;
    case "soft":
      baseParts.push("brightness(1.07)", "contrast(0.92)", "saturate(0.95)");
      break;
    case "retro":
      baseParts.push("sepia(28%)", "contrast(1.16)", "saturate(1.15)");
      break;
    case "sepia":
      baseParts.push("sepia(80%)", "contrast(1.04)");
      break;
    default:
      break;
  }

  if (adjustments.brightness !== 100) {
    baseParts.push(`brightness(${adjustments.brightness}%)`);
  }
  if (adjustments.contrast !== 100) {
    baseParts.push(`contrast(${adjustments.contrast}%)`);
  }
  if (adjustments.saturation !== 100) {
    baseParts.push(`saturate(${adjustments.saturation}%)`);
  }
  if (adjustments.blur > 0) {
    baseParts.push(`blur(${adjustments.blur}px)`);
  }

  return baseParts.length > 0 ? baseParts.join(" ") : "none";
}
