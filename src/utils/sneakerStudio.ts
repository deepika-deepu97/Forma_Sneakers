import { SILHOUETTE_ASSETS, type SilhouetteKey } from '@/data/sneakerImages';

export interface ColorGradeProfile {
  hueRotate?: number; // degrees (-180 to 180)
  saturate?: number;  // multiplier (e.g. 1.0)
  brightness?: number; // multiplier (e.g. 1.0)
  contrast?: number;  // multiplier (e.g. 1.0)
  tintHex?: string;   // optional subtle colour wash on non-neutral/upper pixels
  tintMix?: number;   // 0..0.55
}

const cutoutCache = new Map<string, string>();
const inflightCache = new Map<string, Promise<string>>();

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [128, 128, 128];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rotateHueRgb(r: number, g: number, b: number, deg: number): [number, number, number] {
  const rad = (deg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const lumR = 0.213;
  const lumG = 0.715;
  const lumB = 0.072;
  const m00 = lumR + cos * (1 - lumR) + sin * -lumR;
  const m01 = lumG + cos * -lumG + sin * -lumG;
  const m02 = lumB + cos * -lumB + sin * (1 - lumB);
  const m10 = lumR + cos * -lumR + sin * 0.143;
  const m11 = lumG + cos * (1 - lumG) + sin * 0.14;
  const m12 = lumB + cos * -lumB + sin * -0.283;
  const m20 = lumR + cos * -lumR + sin * -(1 - lumR);
  const m21 = lumG + cos * -lumG + sin * lumG;
  const m22 = lumB + cos * (1 - lumB) + sin * lumB;
  return [
    Math.min(255, Math.max(0, Math.round(r * m00 + g * m01 + b * m02))),
    Math.min(255, Math.max(0, Math.round(r * m10 + g * m11 + b * m12))),
    Math.min(255, Math.max(0, Math.round(r * m20 + g * m21 + b * m22))),
  ];
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function isNeutralGrade(grade?: ColorGradeProfile): boolean {
  if (!grade) return true;
  return (
    (grade.hueRotate ?? 0) === 0 &&
    (grade.saturate ?? 1) === 1 &&
    (grade.brightness ?? 1) === 1 &&
    (grade.contrast ?? 1) === 1 &&
    (!grade.tintHex || (grade.tintMix ?? 0) === 0)
  );
}

/**
 * Generates and caches a crisp transparent-background studio sneaker PNG
 * using border flood-fill background removal (so internal white leather/midsoles stay solid)
 * and optional colourway studio grading.
 */
export async function renderStudioSneakerCutout(
  silhouette: SilhouetteKey,
  gradeKey: string,
  grade?: ColorGradeProfile,
  sourceOverride?: string,
): Promise<string> {
  const asset = SILHOUETTE_ASSETS[silhouette];
  const src = sourceOverride ?? asset.src;
  const cacheKey = `${src}::${gradeKey}`;

  const cached = cutoutCache.get(cacheKey);
  if (cached) return cached;

  if (!asset.isStudioBackdrop && isNeutralGrade(grade)) {
    cutoutCache.set(cacheKey, src);
    return src;
  }

  const pending = inflightCache.get(cacheKey);
  if (pending) return pending;

  const task = (async () => {
    try {
      const img = await loadImage(src);
      const maxDim = 820;
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || maxDim, img.naturalHeight || maxDim));
      const w = Math.max(1, Math.round((img.naturalWidth || 800) * scale));
      const h = Math.max(1, Math.round((img.naturalHeight || 600) * scale));

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return src;

      ctx.drawImage(img, 0, 0, w, h);
      const imgData = ctx.getImageData(0, 0, w, h);
      const data = imgData.data;

      if (asset.isStudioBackdrop) {
        // Sample average backdrop colour from top corners
        const bgR = Math.round((data[0] + data[(w - 1) * 4]) / 2);
        const bgG = Math.round((data[1] + data[(w - 1) * 4 + 1]) / 2);
        const bgB = Math.round((data[2] + data[(w - 1) * 4 + 2]) / 2);

        const visited = new Uint8Array(w * h);
        const bgMask = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0;
        let tail = 0;

        const enqueue = (idx: number) => {
          if (idx < 0 || idx >= w * h || visited[idx]) return;
          visited[idx] = 1;
          queue[tail++] = idx;
        };

        // Seed border perimeter
        for (let x = 0; x < w; x++) {
          enqueue(x);
          enqueue((h - 1) * w + x);
        }
        for (let y = 0; y < h; y++) {
          enqueue(y * w);
          enqueue(y * w + (w - 1));
        }

        const colorDistSq = (i4: number) => {
          const dr = data[i4] - bgR;
          const dg = data[i4 + 1] - bgG;
          const db = data[i4 + 2] - bgB;
          return dr * dr + dg * dg + db * db;
        };

        // Flood fill outer uniform studio backdrop + soft contact floor shadow fade
        while (head < tail) {
          const idx = queue[head++];
          const i4 = idx * 4;
          const d2 = colorDistSq(i4);
          const r = data[i4];
          const g = data[i4 + 1];
          const b = data[i4 + 2];
          const maxCh = Math.max(r, g, b);
          const minCh = Math.min(r, g, b);
          const chroma = maxCh - minCh;

          // Backdrop & neutral soft studio floor shadow beneath shoe
          const isStudioFloor = chroma < 16 && r > 178 && g > 175 && b > 170;
          if (d2 < 680 || isStudioFloor) {
            bgMask[idx] = 1;
            const x = idx % w;
            const y = (idx - x) / w;
            if (x > 0) enqueue(idx - 1);
            if (x < w - 1) enqueue(idx + 1);
            if (y > 0) enqueue(idx - w);
            if (y < h - 1) enqueue(idx + w);
          }
        }

        // Apply transparency & anti-aliased edge feathering
        for (let i = 0; i < w * h; i++) {
          if (bgMask[i]) {
            data[i * 4 + 3] = 0;
          } else {
            const x = i % w;
            const y = (i - x) / w;
            let bgNeighbors = 0;
            if (x > 0 && bgMask[i - 1]) bgNeighbors++;
            if (x < w - 1 && bgMask[i + 1]) bgNeighbors++;
            if (y > 0 && bgMask[i - w]) bgNeighbors++;
            if (y < h - 1 && bgMask[i + w]) bgNeighbors++;
            if (bgNeighbors > 0) {
              const alphaScale = bgNeighbors >= 3 ? 0.35 : bgNeighbors === 2 ? 0.65 : 0.84;
              data[i * 4 + 3] = Math.round(data[i * 4 + 3] * alphaScale);
            }
          }
        }
      }

      if (!isNeutralGrade(grade) && grade) {
        const hueDeg = grade.hueRotate ?? 0;
        const sat = grade.saturate ?? 1;
        const bright = grade.brightness ?? 1;
        const contrast = grade.contrast ?? 1;
        const tintMix = grade.tintMix ?? 0;
        const [tr, tg, tb] = grade.tintHex ? hexToRgb(grade.tintHex) : [0, 0, 0];

        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] === 0) continue;
          let r = data[i];
          let g = data[i + 1];
          let b = data[i + 2];

          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          const chroma = maxC - minC;
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;

          // Hue shift coloured regions strongly, neutral highlights lightly
          if (hueDeg !== 0 && chroma > 14) {
            const [hr, hg, hb] = rotateHueRgb(r, g, b, hueDeg);
            const blend = Math.min(1, (chroma - 14) / 36);
            r = Math.round(r * (1 - blend) + hr * blend);
            g = Math.round(g * (1 - blend) + hg * blend);
            b = Math.round(b * (1 - blend) + hb * blend);
          }

          if (tintMix > 0 && grade.tintHex) {
            // Preserve crisp outsole whites and deep shadows while tinting midtones/uppers
            const midtoneWeight = lum > 30 && lum < 238 ? 1 : 0.35;
            const m = Math.min(0.6, tintMix * midtoneWeight);
            r = Math.round(r * (1 - m) + (tr * (lum / 195)) * m);
            g = Math.round(g * (1 - m) + (tg * (lum / 195)) * m);
            b = Math.round(b * (1 - m) + (tb * (lum / 195)) * m);
          }

          if (sat !== 1) {
            const gray = 0.299 * r + 0.587 * g + 0.114 * b;
            r = Math.round(gray + (r - gray) * sat);
            g = Math.round(gray + (g - gray) * sat);
            b = Math.round(gray + (b - gray) * sat);
          }

          if (bright !== 1) {
            r = Math.round(r * bright);
            g = Math.round(g * bright);
            b = Math.round(b * bright);
          }

          if (contrast !== 1) {
            r = Math.round((r - 128) * contrast + 128);
            g = Math.round((g - 128) * contrast + 128);
            b = Math.round((b - 128) * contrast + 128);
          }

          data[i] = Math.min(255, Math.max(0, r));
          data[i + 1] = Math.min(255, Math.max(0, g));
          data[i + 2] = Math.min(255, Math.max(0, b));
        }
      }

      ctx.putImageData(imgData, 0, 0);
      const outUrl = canvas.toDataURL('image/png');
      cutoutCache.set(cacheKey, outUrl);
      return outUrl;
    } catch {
      return src;
    } finally {
      inflightCache.delete(cacheKey);
    }
  })();

  inflightCache.set(cacheKey, task);
  return task;
}

export function getCachedCutout(
  silhouette: SilhouetteKey,
  gradeKey: string,
  sourceOverride?: string,
): string | undefined {
  const src = sourceOverride ?? SILHOUETTE_ASSETS[silhouette].src;
  return cutoutCache.get(`${src}::${gradeKey}`);
}
