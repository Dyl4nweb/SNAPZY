import {
  buildCssFilter,
  STUDIO_LAYOUTS,
  type CapturedPhoto,
  type StickerItem,
  type StudioDesignState,
} from "./studio-config";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load captured frame."));
    img.src = src;
  });
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawSticker(
  ctx: CanvasRenderingContext2D,
  sticker: StickerItem,
  canvasWidth: number,
  canvasHeight: number,
  scale: number,
) {
  const cx = sticker.x * canvasWidth;
  const cy = sticker.y * canvasHeight;
  const size = sticker.size * scale;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((sticker.rotation * Math.PI) / 180);
  ctx.fillStyle = sticker.color;
  ctx.strokeStyle = sticker.color;

  switch (sticker.type) {
    case "heart": {
      const s = size * 0.5;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.65);
      ctx.bezierCurveTo(-s * 1.2, -s * 0.1, -s * 0.7, -s * 1.05, 0, -s * 0.35);
      ctx.bezierCurveTo(s * 0.7, -s * 1.05, s * 1.2, -s * 0.1, 0, s * 0.65);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "star": {
      const spikes = 5;
      const outer = size * 0.52;
      const inner = size * 0.24;
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? outer : inner;
        const angle = (i * Math.PI) / spikes - Math.PI / 2;
        const px = Math.cos(angle) * r;
        const py = Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "flower": {
      const petalDist = size * 0.24;
      const petalRadius = size * 0.18;
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.arc(
          Math.cos(angle) * petalDist,
          Math.sin(angle) * petalDist,
          petalRadius,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      ctx.fillStyle = "#FAF8F5";
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.14, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "sparkle": {
      const r = size * 0.52;
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(0, 0, r, 0);
      ctx.quadraticCurveTo(0, 0, 0, r);
      ctx.quadraticCurveTo(0, 0, -r, 0);
      ctx.quadraticCurveTo(0, 0, 0, -r);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "ribbon": {
      const w = size * 1.1;
      const h = size * 0.55;
      drawRoundedRectPath(ctx, -w / 2, -h / 2, w, h, h / 2);
      ctx.fill();
      ctx.fillStyle = "#FAF8F5";
      ctx.font = `700 ${Math.round(size * 0.26)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(sticker.label || "CUTE!", 0, 1);
      break;
    }
    case "label": {
      const text = (sticker.label || "SNAPZY").slice(0, 24);
      const fontSize = Math.round(size * 0.36);
      ctx.font = `700 ${fontSize}px sans-serif`;
      const metrics = ctx.measureText(text);
      const padX = fontSize * 0.65;
      const boxW = metrics.width + padX * 2;
      const boxH = fontSize * 1.7;
      ctx.fillStyle = sticker.color;
      drawRoundedRectPath(ctx, -boxW / 2, -boxH / 2, boxW, boxH, boxH / 2);
      ctx.fill();
      ctx.fillStyle = "#FAF8F5";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, 0, 1);
      break;
    }
  }

  ctx.restore();
}

export async function renderCompositionToCanvas(options: {
  photos: CapturedPhoto[];
  design: StudioDesignState;
  scale?: number;
  includeWatermark?: boolean;
}): Promise<HTMLCanvasElement> {
  const { photos, design, scale = 1, includeWatermark = false } = options;

  const layoutMeta =
    STUDIO_LAYOUTS.find((l) => l.id === design.layoutId) ?? STUDIO_LAYOUTS[2];
  const cols = layoutMeta.cols;
  const slots = layoutMeta.slots;
  const rows = Math.ceil(slots / cols);

  const cellWidth = cols === 1 ? 360 : 280;
  const cellHeight =
    design.aspectRatio === "1:1"
      ? cellWidth
      : design.aspectRatio === "3:4"
        ? Math.round((cellWidth * 4) / 3)
        : Math.round((cellWidth * 3) / 4);

  const pad = Math.max(12, design.borderThickness);
  const gap = Math.max(4, design.photoSpacing);
  const isFilm = design.frameStyle === "film" || design.layoutId === "vintage-film-4";
  const isPolaroid =
    design.frameStyle === "polaroid" || design.layoutId === "polaroid-frame";

  const topExtra = isFilm ? 26 : 0;
  const footerHeight = isPolaroid
    ? 86
    : design.captionText.trim()
      ? 54
      : isFilm
        ? 30
        : 18;

  const baseWidth = pad * 2 + cols * cellWidth + (cols - 1) * gap;
  const baseHeight =
    pad * 2 + topExtra + rows * cellHeight + (rows - 1) * gap + footerHeight;

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(baseWidth * scale);
  canvas.height = Math.round(baseHeight * scale);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("2D Canvas context is unavailable.");
  }

  ctx.save();
  ctx.scale(scale, scale);

  // Outer background
  ctx.fillStyle = design.backgroundColor;
  ctx.fillRect(0, 0, baseWidth, baseHeight);

  // Subtle outer frame border
  if (design.borderThickness > 0) {
    ctx.strokeStyle = design.borderColor;
    ctx.lineWidth = Math.max(4, Math.min(14, design.borderThickness * 0.45));
    ctx.strokeRect(
      ctx.lineWidth / 2,
      ctx.lineWidth / 2,
      baseWidth - ctx.lineWidth,
      baseHeight - ctx.lineWidth,
    );
  }

  // Film strip sprockets
  if (isFilm) {
    ctx.fillStyle = "#FAF8F5";
    ctx.globalAlpha = 0.78;
    const holeCount = Math.floor((baseWidth - 32) / 28);
    const startX = (baseWidth - holeCount * 28 + 12) / 2;
    for (let i = 0; i < holeCount; i++) {
      drawRoundedRectPath(ctx, startX + i * 28, 12, 16, 10, 2);
      ctx.fill();
      drawRoundedRectPath(ctx, startX + i * 28, baseHeight - 22, 16, 10, 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Load images cleanly
  const loadedImages = await Promise.all(
    photos.slice(0, slots).map((p) => loadImage(p.dataUrl)),
  );

  const cssFilter = buildCssFilter(design.filterId, design.adjustments);

  for (let i = 0; i < slots; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = pad + col * (cellWidth + gap);
    const y = pad + topExtra + row * (cellHeight + gap);

    ctx.save();
    drawRoundedRectPath(ctx, x, y, cellWidth, cellHeight, design.cornerRadius);
    ctx.clip();

    const img = loadedImages[i];
    if (img) {
      ctx.filter = cssFilter;
      // Cover-crop calculation
      const imgAspect = img.width / img.height;
      const boxAspect = cellWidth / cellHeight;
      let drawW = cellWidth;
      let drawH = cellHeight;
      let offsetX = x;
      let offsetY = y;

      if (imgAspect > boxAspect) {
        drawH = cellHeight;
        drawW = cellHeight * imgAspect;
        offsetX = x - (drawW - cellWidth) / 2;
      } else {
        drawW = cellWidth;
        drawH = cellWidth / imgAspect;
        offsetY = y - (drawH - cellHeight) / 2;
      }

      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
      ctx.filter = "none";
    } else {
      ctx.fillStyle = "#E8E2DA";
      ctx.fillRect(x, y, cellWidth, cellHeight);
      ctx.fillStyle = "#85817D";
      ctx.font = "600 13px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`Pose ${i + 1}`, x + cellWidth / 2, y + cellHeight / 2);
    }

    ctx.restore();
  }

  // Caption footer
  if (design.captionText.trim()) {
    ctx.save();
    ctx.fillStyle = design.captionColor;
    ctx.font = isPolaroid
      ? "italic 600 22px Georgia, serif"
      : "700 13px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const textY =
      baseHeight - (isFilm ? 40 : isPolaroid ? 46 : Math.max(26, footerHeight / 2));
    ctx.fillText(design.captionText.trim(), baseWidth / 2, textY);
    ctx.restore();
  }

  // Branded watermark on Free plan / Guest previews (removed on 7-day Trial & Pro)
  if (includeWatermark) {
    ctx.save();
    const label = "SNAPZY • FREE";
    ctx.font = "700 11px monospace";
    const textWidth = ctx.measureText(label).width;
    const pillW = textWidth + 18;
    const pillH = 22;
    const pillX = baseWidth - pillW - 10;
    const pillY = baseHeight - pillH - 8;

    ctx.fillStyle = "rgba(23, 23, 23, 0.78)";
    drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, 11);
    ctx.fill();

    ctx.fillStyle = "#FAF8F5";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, pillX + pillW / 2, pillY + pillH / 2 + 0.5);

    // Subtle secondary diagonal stamp over bottom frame edge
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = design.frameStyle === "film" ? "#FAF8F5" : "#222222";
    ctx.font = "800 18px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("SNAPZY", 14, baseHeight - 18);
    ctx.restore();
  }

  ctx.restore();

  // Stickers rendered in scaled canvas space
  for (const sticker of design.stickers) {
    drawSticker(ctx, sticker, canvas.width, canvas.height, scale);
  }

  return canvas;
}

export async function canvasToBlob(
  canvas: HTMLCanvasElement,
  format: "png" | "jpg",
  qualityOverride?: number,
): Promise<Blob> {
  const mime = format === "jpg" ? "image/jpeg" : "image/png";
  const quality =
    format === "jpg" ? (qualityOverride ?? 0.85) : undefined;
  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Failed to export canvas image."));
          return;
        }
        resolve(blob);
      },
      mime,
      quality,
    );
  });
}
