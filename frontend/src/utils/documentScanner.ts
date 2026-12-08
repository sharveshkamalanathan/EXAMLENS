export type ScanFilterMode = 'document' | 'color' | 'original';

export interface CropBounds {
  left: number;   // 0..1
  top: number;    // 0..1
  right: number;  // 0..1
  bottom: number; // 0..1
}

export interface ScanProcessOptions {
  bounds?: CropBounds;
  rotationDeg?: 0 | 90 | 180 | 270;
  filterMode?: ScanFilterMode;
  maxDim?: number;
  fileName?: string;
}

export interface ProcessedScanResult {
  dataUrl: string;
  file: File;
  width: number;
  height: number;
  bounds: CropBounds;
}

const FULL_BOUNDS: CropBounds = { left: 0, top: 0, right: 1, bottom: 1 };

export function clampBounds(b: CropBounds): CropBounds {
  const minSpan = 0.2;
  const left = Math.max(0, Math.min(1 - minSpan, b.left));
  const top = Math.max(0, Math.min(1 - minSpan, b.top));
  const right = Math.max(left + minSpan, Math.min(1, b.right));
  const bottom = Math.max(top + minSpan, Math.min(1, b.bottom));
  return { left, top, right, bottom };
}

export async function loadImageSource(source: File | string): Promise<{ img: HTMLImageElement; dataUrl: string }> {
  const dataUrl =
    typeof source === 'string'
      ? source
      : await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = () => reject(new Error('Failed to read image file'));
          reader.readAsDataURL(source);
        });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Could not decode image'));
    el.src = dataUrl;
  });

  return { img, dataUrl };
}

/**
 * Estimates tight paper borders by contrasting bright low-saturation page pixels
 * against darker desk/table margins, with sanity bounds to avoid over-cropping.
 */
export function detectDocumentBounds(img: HTMLImageElement): CropBounds {
  const analysisMax = 220;
  const scale = Math.min(1, analysisMax / Math.max(img.width, img.height));
  const w = Math.max(16, Math.round(img.width * scale));
  const h = Math.max(16, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return FULL_BOUNDS;

  ctx.drawImage(img, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);

  const luma = new Float32Array(w * h);
  const isPaperLike = new Uint8Array(w * h);

  // Sample border luminance vs center luminance
  let borderSum = 0;
  let borderCount = 0;
  let centerSum = 0;
  let centerCount = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const yVal = 0.299 * r + 0.587 * g + 0.114 * b;
      luma[y * w + x] = yVal;

      const isOuter = x < w * 0.08 || x > w * 0.92 || y < h * 0.08 || y > h * 0.92;
      const isInner = x > w * 0.25 && x < w * 0.75 && y > h * 0.25 && y < h * 0.75;
      if (isOuter) {
        borderSum += yVal;
        borderCount++;
      } else if (isInner) {
        centerSum += yVal;
        centerCount++;
      }
    }
  }

  const avgBorder = borderCount ? borderSum / borderCount : 128;
  const avgCenter = centerCount ? centerSum / centerCount : 160;

  // If image already fills frame evenly with bright paper, skip aggressive crop
  if (avgBorder >= avgCenter - 14 && avgBorder > 145) {
    return FULL_BOUNDS;
  }

  const threshold = avgBorder + (avgCenter - avgBorder) * 0.42;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const idx = i * 4;
      const maxC = Math.max(data[idx], data[idx + 1], data[idx + 2]);
      const minC = Math.min(data[idx], data[idx + 1], data[idx + 2]);
      const sat = maxC > 0 ? (maxC - minC) / maxC : 0;
      if (luma[i] >= threshold && sat < 0.35) {
        isPaperLike[i] = 1;
      }
    }
  }

  let topRow = 0;
  let bottomRow = h - 1;
  let leftCol = 0;
  let rightCol = w - 1;

  for (let y = 0; y < h; y++) {
    let hits = 0;
    for (let x = 0; x < w; x++) hits += isPaperLike[y * w + x];
    if (hits >= w * 0.28) {
      topRow = y;
      break;
    }
  }

  for (let y = h - 1; y >= 0; y--) {
    let hits = 0;
    for (let x = 0; x < w; x++) hits += isPaperLike[y * w + x];
    if (hits >= w * 0.28) {
      bottomRow = y;
      break;
    }
  }

  for (let x = 0; x < w; x++) {
    let hits = 0;
    for (let y = topRow; y <= bottomRow; y++) hits += isPaperLike[y * w + x];
    if (hits >= (bottomRow - topRow + 1) * 0.28) {
      leftCol = x;
      break;
    }
  }

  for (let x = w - 1; x >= 0; x--) {
    let hits = 0;
    for (let y = topRow; y <= bottomRow; y++) hits += isPaperLike[y * w + x];
    if (hits >= (bottomRow - topRow + 1) * 0.28) {
      rightCol = x;
      break;
    }
  }

  const candidate = clampBounds({
    left: Math.max(0, leftCol / w - 0.015),
    top: Math.max(0, topRow / h - 0.015),
    right: Math.min(1, rightCol / w + 0.015),
    bottom: Math.min(1, bottomRow / h + 0.015)
  });

  // Safety guard against collapsing small photos
  if (candidate.right - candidate.left < 0.4 || candidate.bottom - candidate.top < 0.4) {
    return FULL_BOUNDS;
  }

  return candidate;
}

/**
 * Estimates uneven lighting across coarse grid cells and normalizes ink vs paper contrast.
 */
function applyIlluminationEnhancement(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  mode: ScanFilterMode
): void {
  if (mode === 'original') return;

  const imgData = ctx.getImageData(0, 0, width, height);
  const px = imgData.data;

  // Coarse 12x12 local white-point grid to lift shadowed desk corners cleanly
  const gridSize = 12;
  const cellW = Math.max(1, Math.ceil(width / gridSize));
  const cellH = Math.max(1, Math.ceil(height / gridSize));
  const bgGrid = new Float32Array(gridSize * gridSize);

  for (let gy = 0; gy < gridSize; gy++) {
    for (let gx = 0; gx < gridSize; gx++) {
      let maxLuma = 120;
      const startX = gx * cellW;
      const endX = Math.min(width, startX + cellW);
      const startY = gy * cellH;
      const endY = Math.min(height, startY + cellH);

      for (let y = startY; y < endY; y += 2) {
        for (let x = startX; x < endX; x += 2) {
          const i = (y * width + x) * 4;
          const lum = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
          if (lum > maxLuma) maxLuma = lum;
        }
      }
      bgGrid[gy * gridSize + gx] = maxLuma;
    }
  }

  for (let y = 0; y < height; y++) {
    const gy = Math.min(gridSize - 1, Math.floor(y / cellH));
    for (let x = 0; x < width; x++) {
      const gx = Math.min(gridSize - 1, Math.floor(x / cellW));
      const bgWhite = bgGrid[gy * gridSize + gx];
      const i = (y * width + x) * 4;

      if (mode === 'document') {
        const gray = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
        const leveled = (gray / Math.max(95, bgWhite)) * 255;
        const crisp = leveled > 195 ? 255 : Math.max(0, Math.min(255, (leveled - 122) * 1.65 + 124));
        px[i] = crisp;
        px[i + 1] = crisp;
        px[i + 2] = crisp;
      } else {
        // Color scan: preserve pen hues while lifting dim paper shadows
        const lift = Math.min(1.65, 245 / Math.max(110, bgWhite));
        px[i] = Math.min(255, Math.max(0, (px[i] * lift - 128) * 1.18 + 132));
        px[i + 1] = Math.min(255, Math.max(0, (px[i + 1] * lift - 128) * 1.18 + 132));
        px[i + 2] = Math.min(255, Math.max(0, (px[i + 2] * lift - 128) * 1.18 + 132));
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
}

/**
 * Crops, rotates, and enhances a raw exam sheet image into an OCR-ready scan File.
 */
export async function processDocumentScan(
  source: HTMLImageElement | File | string,
  options: ScanProcessOptions = {}
): Promise<ProcessedScanResult> {
  const { img } = source instanceof HTMLImageElement ? { img: source } : await loadImageSource(source);

  const bounds = clampBounds(options.bounds ?? FULL_BOUNDS);
  const rotation = options.rotationDeg ?? 0;
  const filterMode = options.filterMode ?? 'document';
  const maxDim = options.maxDim ?? 1600;

  // Source crop coordinates in natural image pixels
  const sx = Math.round(bounds.left * img.width);
  const sy = Math.round(bounds.top * img.height);
  const sw = Math.max(16, Math.round((bounds.right - bounds.left) * img.width));
  const sh = Math.max(16, Math.round((bounds.bottom - bounds.top) * img.height));

  const swapped = rotation === 90 || rotation === 270;
  const rotW = swapped ? sh : sw;
  const rotH = swapped ? sw : sh;
  const scale = Math.min(1, maxDim / Math.max(rotW, rotH));

  const outW = Math.max(16, Math.round(rotW * scale));
  const outH = Math.max(16, Math.round(rotH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser canvas unavailable');
  }

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, outW, outH);

  ctx.save();
  ctx.translate(outW / 2, outH / 2);
  ctx.rotate((rotation * Math.PI) / 180);
  const drawW = swapped ? outH : outW;
  const drawH = swapped ? outW : outH;
  ctx.drawImage(img, sx, sy, sw, sh, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();

  applyIlluminationEnhancement(ctx, outW, outH, filterMode);

  const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Failed to encode enhanced scan'))),
      'image/jpeg',
      0.92
    );
  });

  const safeName = (options.fileName || `examlenses-scan-${Date.now()}`).replace(/\.[^.]+$/, '') + '.jpg';
  const file = new File([blob], safeName, { type: 'image/jpeg' });

  return { dataUrl, file, width: outW, height: outH, bounds };
}
