import {
  Detection,
  ImageMetadata,
  ImageQuality,
  LOW_CONFIDENCE_THRESHOLD,
  MAX_DIMENSION,
  MAX_FILE_BYTES,
  MAX_IMAGE_PIXELS,
} from "../types";

const SUPPORTED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

export class ImageValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImageValidationError";
  }
}

function detectFormatFromMagicBytes(bytes: Uint8Array): string | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "JPEG";
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "PNG";
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "WEBP";
  }
  return null;
}

function loadImageElement(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("decode_failed"));
    };
    img.src = url;
  });
}

export async function validateImageBytes(
  data: Uint8Array,
  filename: string
): Promise<{ canvas: HTMLCanvasElement; dataUrl: string; metadata: ImageMetadata }> {
  if (data.byteLength > MAX_FILE_BYTES) {
    throw new ImageValidationError("The upload exceeds the 12 MB safety limit.");
  }

  const dotIdx = filename.lastIndexOf(".");
  const extension = dotIdx >= 0 ? filename.slice(dotIdx).toLowerCase() : "";
  if (!SUPPORTED_EXTENSIONS.has(extension)) {
    throw new ImageValidationError("Please upload a JPG, JPEG, PNG or WEBP image.");
  }

  const originalFormat = detectFormatFromMagicBytes(data);
  if (!originalFormat) {
    throw new ImageValidationError(
      "The decoded unknown format is not supported; use JPG, JPEG, PNG or WEBP."
    );
  }

  const mime =
    originalFormat === "JPEG"
      ? "image/jpeg"
      : originalFormat === "PNG"
        ? "image/png"
        : "image/webp";

  const copy = new Uint8Array(data.byteLength);
  copy.set(data);
  const blob = new Blob([copy], { type: mime });
  let img: HTMLImageElement;
  try {
    img = await loadImageElement(blob);
  } catch {
    throw new ImageValidationError(
      "The image could not be decoded. The file may be corrupted or incomplete."
    );
  }

  const origW = img.naturalWidth;
  const origH = img.naturalHeight;
  if (origW <= 0 || origH <= 0) {
    throw new ImageValidationError(
      "The image could not be decoded. The file may be corrupted or incomplete."
    );
  }
  if (origW * origH > MAX_IMAGE_PIXELS) {
    throw new ImageValidationError("The image exceeds the 50-megapixel safety limit.");
  }

  let procW = origW;
  let procH = origH;
  const resized = Math.max(origW, origH) > MAX_DIMENSION;
  if (resized) {
    const scale = MAX_DIMENSION / Math.max(origW, origH);
    procW = Math.round(origW * scale);
    procH = Math.round(origH * scale);
  }

  const canvas = document.createElement("canvas");
  canvas.width = procW;
  canvas.height = procH;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new ImageValidationError("Canvas 2D context is unavailable in this browser.");
  }
  ctx.drawImage(img, 0, 0, procW, procH);

  const metadata: ImageMetadata = {
    filename,
    original_format: originalFormat,
    original_size: [origW, origH],
    processed_size: [procW, procH],
    file_bytes: data.byteLength,
    resized,
  };

  return {
    canvas,
    dataUrl: canvas.toDataURL(resized ? "image/png" : mime),
    metadata,
  };
}

/**
 * Port of image_processing.assess_image_quality:
 * grayscale mean luminance + discrete Laplacian variance.
 */
export function assessImageQuality(canvas: HTMLCanvasElement): ImageQuality {
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return {
      brightness: 0,
      blur_score: 0,
      is_dark: false,
      is_blurry: false,
      is_overexposed: false,
      is_low_resolution: false,
      warnings: [],
    };
  }
  const w = canvas.width;
  const h = canvas.height;
  const rgba = ctx.getImageData(0, 0, w, h).data;
  const gray = new Float32Array(w * h);
  let sum = 0;
  for (let i = 0; i < w * h; i++) {
    const p = i * 4;
    // Standard OpenCV RGB2GRAY coefficients.
    const g = 0.299 * rgba[p] + 0.587 * rgba[p + 1] + 0.114 * rgba[p + 2];
    gray[i] = g;
    sum += g;
  }
  const brightness = sum / (w * h);

  // Discrete 4-neighbor Laplacian variance (matching cv2.Laplacian kernel).
  let lapSum = 0;
  let lapSqSum = 0;
  let count = 0;
  if (w >= 3 && h >= 3) {
    for (let y = 1; y < h - 1; y++) {
      const row = y * w;
      for (let x = 1; x < w - 1; x++) {
        const idx = row + x;
        const lap =
          gray[idx - w] +
          gray[idx + w] +
          gray[idx - 1] +
          gray[idx + 1] -
          4 * gray[idx];
        lapSum += lap;
        lapSqSum += lap * lap;
        count++;
      }
    }
  }
  const lapMean = count > 0 ? lapSum / count : 0;
  const blur_score = count > 0 ? Math.max(0, lapSqSum / count - lapMean * lapMean) : 0;

  const is_dark = brightness < 45.0;
  const is_blurry = blur_score < 80.0;
  const is_overexposed = brightness > 220.0;
  const is_low_resolution = Math.min(w, h) < 480;
  const warnings: string[] = [];
  if (is_dark) {
    warnings.push("The image appears dark; visible waste may be missed.");
  }
  if (is_blurry) {
    warnings.push("The image has little sharp detail; detections may be unreliable.");
  }
  if (is_overexposed) {
    warnings.push("The image is very bright; overexposure may hide object details.");
  }
  if (is_low_resolution) {
    warnings.push(
      "The image is small; fine waste details may be difficult for the detector to resolve."
    );
  }
  return {
    brightness,
    blur_score,
    is_dark,
    is_blurry,
    is_overexposed,
    is_low_resolution,
    warnings,
  };
}

/**
 * Tile-based adaptive histogram equalization (CLAHE approximation, 8x8 grid, clip limit 2.0)
 * on luminance channel, preserving hue and saturation.
 */
export function enhanceLowLight(source: HTMLCanvasElement): HTMLCanvasElement {
  const w = source.width;
  const h = source.height;
  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  const srcCtx = source.getContext("2d");
  const outCtx = out.getContext("2d");
  if (!srcCtx || !outCtx) return source;

  const imageData = srcCtx.getImageData(0, 0, w, h);
  const data = imageData.data;
  const lum = new Uint8Array(w * h);

  for (let i = 0; i < w * h; i++) {
    const p = i * 4;
    lum[i] = Math.round(0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2]);
  }

  const grid = 8;
  const tileW = Math.ceil(w / grid);
  const tileH = Math.ceil(h / grid);
  const cdfs: Float32Array[][] = [];

  for (let ty = 0; ty < grid; ty++) {
    const row: Float32Array[] = [];
    for (let tx = 0; tx < grid; tx++) {
      const hist = new Float32Array(256);
      const x0 = tx * tileW;
      const y0 = ty * tileH;
      const x1 = Math.min(w, x0 + tileW);
      const y1 = Math.min(h, y0 + tileH);
      const total = (x1 - x0) * (y1 - y0);
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          hist[lum[y * w + x]]++;
        }
      }
      const clipLimit = Math.max(1, (2.0 * total) / 256);
      let excess = 0;
      for (let k = 0; k < 256; k++) {
        if (hist[k] > clipLimit) {
          excess += hist[k] - clipLimit;
          hist[k] = clipLimit;
        }
      }
      const inc = excess / 256;
      const cdf = new Float32Array(256);
      let acc = 0;
      for (let k = 0; k < 256; k++) {
        acc += hist[k] + inc;
        cdf[k] = total > 0 ? Math.min(255, (acc / total) * 255) : k;
      }
      row.push(cdf);
    }
    cdfs.push(row);
  }

  for (let y = 0; y < h; y++) {
    const fy = (y + 0.5) / tileH - 0.5;
    const ty0 = Math.max(0, Math.min(grid - 1, Math.floor(fy)));
    const ty1 = Math.min(grid - 1, ty0 + 1);
    const wy = Math.max(0, Math.min(1, fy - ty0));
    for (let x = 0; x < w; x++) {
      const fx = (x + 0.5) / tileW - 0.5;
      const tx0 = Math.max(0, Math.min(grid - 1, Math.floor(fx)));
      const tx1 = Math.min(grid - 1, tx0 + 1);
      const wx = Math.max(0, Math.min(1, fx - tx0));
      const idx = y * w + x;
      const v = lum[idx];
      const top = cdfs[ty0][tx0][v] * (1 - wx) + cdfs[ty0][tx1][v] * wx;
      const bot = cdfs[ty1][tx0][v] * (1 - wx) + cdfs[ty1][tx1][v] * wx;
      const newL = top * (1 - wy) + bot * wy;
      const p = idx * 4;
      if (v > 0) {
        const gain = newL / v;
        data[p] = Math.min(255, Math.max(0, Math.round(data[p] * gain)));
        data[p + 1] = Math.min(255, Math.max(0, Math.round(data[p + 1] * gain)));
        data[p + 2] = Math.min(255, Math.max(0, Math.round(data[p + 2] * gain)));
      } else {
        const fill = Math.round(newL * 0.2);
        data[p] = fill;
        data[p + 1] = fill;
        data[p + 2] = fill;
      }
    }
  }

  outCtx.putImageData(imageData, 0, 0);
  return out;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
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

/**
 * Port of image_processing.annotate_image:
 * amber (#e2b66d) for low-confidence trash, coral (#dc8776) for trash, aqua (#a8e8d5) for context.
 * Optional highlightedIndex emphasizes one box while softly dimming others.
 */
export function annotateImage(
  source: HTMLCanvasElement,
  wasteDetections: Detection[],
  nonWasteDetections: Detection[] = [],
  showContext = false,
  highlightedObjectId: number | null = null
): string {
  const canvas = document.createElement("canvas");
  canvas.width = source.width;
  canvas.height = source.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return source.toDataURL("image/png");

  ctx.drawImage(source, 0, 0);
  const fontSize = Math.max(14, Math.min(28, Math.floor(canvas.width / 38)));
  const lineWidth = Math.max(2, Math.floor(canvas.width / 460));
  ctx.font = `600 ${fontSize}px "JetBrains Mono", "DM Sans", monospace`;
  ctx.textBaseline = "top";

  const drawDetection = (
    detection: Detection,
    color: string,
    text: string,
    objectId: number
  ) => {
    const isFocused = highlightedObjectId === null || highlightedObjectId === objectId;
    let [x1, y1, x2, y2] = detection.xyxy.map((v) => Math.round(v));
    if (x1 > x2) [x1, x2] = [x2, x1];
    if (y1 > y2) [y1, y2] = [y2, y1];
    x1 = Math.max(0, x1);
    x2 = Math.min(canvas.width - 1, x2);
    y1 = Math.max(0, y1);
    y2 = Math.min(canvas.height - 1, y2);

    ctx.save();
    ctx.globalAlpha = isFocused ? 1 : 0.25;
    ctx.strokeStyle = color;
    ctx.lineWidth =
      highlightedObjectId === objectId ? Math.max(lineWidth + 2, 4) : lineWidth;
    ctx.strokeRect(x1, y1, Math.max(1, x2 - x1), Math.max(1, y2 - y1));

    if (highlightedObjectId === objectId) {
      ctx.fillStyle = `${color}22`;
      ctx.fillRect(x1, y1, Math.max(1, x2 - x1), Math.max(1, y2 - y1));
    }

    const metrics = ctx.measureText(text);
    const textWidth = Math.ceil(metrics.width);
    const textHeight = Math.ceil(fontSize * 1.15);
    const boxW = Math.min(canvas.width, textWidth + 14);
    const boxH = textHeight + 8;
    const labelY = y1 >= boxH + 2 ? y1 - boxH : y1 + lineWidth;
    const labelX = Math.max(0, Math.min(x1, canvas.width - boxW));

    ctx.fillStyle = color;
    drawRoundedRect(ctx, labelX, labelY, boxW, boxH, 4);
    ctx.fill();

    ctx.fillStyle = "#052623";
    ctx.fillText(text, labelX + 7, labelY + 4);
    ctx.restore();
  };

  wasteDetections.forEach((detection, idx) => {
    const lowConfidence = detection.confidence < LOW_CONFIDENCE_THRESHOLD;
    drawDetection(
      detection,
      lowConfidence ? "#e2b66d" : "#dc8776",
      `${lowConfidence ? "LOW " : ""}TRASH ${String(idx + 1).padStart(2, "0")} ${Math.round(
        detection.confidence * 100
      )}%`,
      idx + 1
    );
  });

  if (showContext) {
    nonWasteDetections.forEach((detection, idx) => {
      drawDetection(
        detection,
        "#a8e8d5",
        `${detection.label.toUpperCase()} ${Math.round(detection.confidence * 100)}%`,
        wasteDetections.length + idx + 1
      );
    });
  }

  return canvas.toDataURL("image/png");
}
