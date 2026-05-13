// Pure-JS image processing toolkit operating on ImageData
// All ops are non-mutating: they return a new ImageData

export type Op =
  | "grayscale" | "invert" | "mean" | "median" | "gaussian"
  | "sharpen" | "laplacian" | "sobel" | "prewitt" | "canny"
  | "histeq" | "hsv" | "pseudocolor" | "wiener" | "inverse";

export function cloneImageData(src: ImageData): ImageData {
  return new ImageData(new Uint8ClampedArray(src.data), src.width, src.height);
}

const idx = (x: number, y: number, w: number) => (y * w + x) * 4;
const clamp = (v: number) => v < 0 ? 0 : v > 255 ? 255 : v;

/* ---------- Basic ---------- */
export function grayscale(src: ImageData): ImageData {
  const out = cloneImageData(src);
  const d = out.data;
  for (let i = 0; i < d.length; i += 4) {
    const g = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    d[i] = d[i + 1] = d[i + 2] = g;
  }
  return out;
}

export function invert(src: ImageData): ImageData {
  const out = cloneImageData(src);
  const d = out.data;
  for (let i = 0; i < d.length; i += 4) {
    d[i] = 255 - d[i]; d[i + 1] = 255 - d[i + 1]; d[i + 2] = 255 - d[i + 2];
  }
  return out;
}

/* ---------- Convolution ---------- */
function convolve(src: ImageData, kernel: number[], k: number, divisor = 1, offset = 0): ImageData {
  const { width: w, height: h, data } = src;
  const out = new ImageData(w, h);
  const od = out.data;
  const half = Math.floor(k / 2);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0;
      for (let ky = 0; ky < k; ky++) {
        for (let kx = 0; kx < k; kx++) {
          const px = Math.min(w - 1, Math.max(0, x + kx - half));
          const py = Math.min(h - 1, Math.max(0, y + ky - half));
          const p = (py * w + px) * 4;
          const kv = kernel[ky * k + kx];
          r += data[p] * kv; g += data[p + 1] * kv; b += data[p + 2] * kv;
        }
      }
      const i = (y * w + x) * 4;
      od[i] = clamp(r / divisor + offset);
      od[i + 1] = clamp(g / divisor + offset);
      od[i + 2] = clamp(b / divisor + offset);
      od[i + 3] = data[i + 3];
    }
  }
  return out;
}

export const meanFilter = (src: ImageData) =>
  convolve(src, [1,1,1,1,1,1,1,1,1], 3, 9);

export const gaussianBlur = (src: ImageData) =>
  convolve(src, [1,2,1,2,4,2,1,2,1], 3, 16);

export const sharpen = (src: ImageData) =>
  convolve(src, [0,-1,0,-1,5,-1,0,-1,0], 3, 1);

export const laplacian = (src: ImageData) =>
  convolve(src, [0,-1,0,-1,4,-1,0,-1,0], 3, 1, 128);

/* ---------- Median ---------- */
export function medianFilter(src: ImageData, k = 3): ImageData {
  const { width: w, height: h, data } = src;
  const out = new ImageData(w, h);
  const od = out.data;
  const half = Math.floor(k / 2);
  const window: number[] = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      for (let c = 0; c < 3; c++) {
        window.length = 0;
        for (let ky = 0; ky < k; ky++) {
          for (let kx = 0; kx < k; kx++) {
            const px = Math.min(w - 1, Math.max(0, x + kx - half));
            const py = Math.min(h - 1, Math.max(0, y + ky - half));
            window.push(data[(py * w + px) * 4 + c]);
          }
        }
        window.sort((a, b) => a - b);
        od[(y * w + x) * 4 + c] = window[Math.floor(window.length / 2)];
      }
      od[(y * w + x) * 4 + 3] = data[(y * w + x) * 4 + 3];
    }
  }
  return out;
}

/* ---------- Edge detection ---------- */
function gradient(src: ImageData, kx: number[], ky: number[], k: number): ImageData {
  const gray = grayscale(src);
  const { width: w, height: h, data } = gray;
  const out = new ImageData(w, h);
  const od = out.data;
  const half = Math.floor(k / 2);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let gx = 0, gy = 0;
      for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) {
        const px = Math.min(w-1, Math.max(0, x + j - half));
        const py = Math.min(h-1, Math.max(0, y + i - half));
        const v = data[(py * w + px) * 4];
        gx += v * kx[i*k+j]; gy += v * ky[i*k+j];
      }
      const m = Math.min(255, Math.hypot(gx, gy));
      const p = (y * w + x) * 4;
      od[p] = od[p+1] = od[p+2] = m; od[p+3] = 255;
    }
  }
  return out;
}

export const sobel = (s: ImageData) => gradient(s,
  [-1,0,1,-2,0,2,-1,0,1], [-1,-2,-1,0,0,0,1,2,1], 3);

export const prewitt = (s: ImageData) => gradient(s,
  [-1,0,1,-1,0,1,-1,0,1], [-1,-1,-1,0,0,0,1,1,1], 3);

export function canny(src: ImageData, low = 50, high = 100): ImageData {
  const blurred = gaussianBlur(src);
  const edges = sobel(blurred);
  const out = cloneImageData(edges);
  const d = out.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = d[i];
    const e = v >= high ? 255 : v >= low ? 128 : 0;
    d[i] = d[i+1] = d[i+2] = e === 128 ? 255 : e;
  }
  return out;
}

/* ---------- Histogram ---------- */
export function histogram(src: ImageData): { r: number[]; g: number[]; b: number[]; lum: number[] } {
  const r = new Array(256).fill(0), g = new Array(256).fill(0), b = new Array(256).fill(0), lum = new Array(256).fill(0);
  const d = src.data;
  for (let i = 0; i < d.length; i += 4) {
    r[d[i]]++; g[d[i+1]]++; b[d[i+2]]++;
    lum[Math.round(0.299*d[i]+0.587*d[i+1]+0.114*d[i+2])]++;
  }
  return { r, g, b, lum };
}

export function histogramEqualization(src: ImageData): ImageData {
  const out = cloneImageData(src);
  const d = out.data;
  const total = src.width * src.height;
  // Equalize luminance via YCbCr-ish approach per channel jointly using luminance
  const hist = new Array(256).fill(0);
  for (let i = 0; i < d.length; i += 4) {
    const y = Math.round(0.299*d[i]+0.587*d[i+1]+0.114*d[i+2]);
    hist[y]++;
  }
  const cdf = new Array(256).fill(0);
  cdf[0] = hist[0];
  for (let i = 1; i < 256; i++) cdf[i] = cdf[i-1] + hist[i];
  const cdfMin = cdf.find(v => v > 0) || 0;
  const map = cdf.map(v => Math.round(((v - cdfMin) / (total - cdfMin)) * 255));
  for (let i = 0; i < d.length; i += 4) {
    const y = Math.round(0.299*d[i]+0.587*d[i+1]+0.114*d[i+2]);
    const ny = map[y];
    const ratio = y === 0 ? 1 : ny / y;
    d[i] = clamp(d[i] * ratio);
    d[i+1] = clamp(d[i+1] * ratio);
    d[i+2] = clamp(d[i+2] * ratio);
  }
  return out;
}

/* ---------- Color ---------- */
export function toHSVVisualization(src: ImageData): ImageData {
  const out = cloneImageData(src);
  const d = out.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i]/255, g = d[i+1]/255, b = d[i+2]/255;
    const max = Math.max(r,g,b), min = Math.min(r,g,b), diff = max - min;
    let h = 0;
    if (diff !== 0) {
      if (max === r) h = ((g - b) / diff) % 6;
      else if (max === g) h = (b - r) / diff + 2;
      else h = (r - g) / diff + 4;
    }
    h = (h * 60 + 360) % 360;
    const s = max === 0 ? 0 : diff / max;
    const v = max;
    d[i] = (h / 360) * 255; d[i+1] = s * 255; d[i+2] = v * 255;
  }
  return out;
}

export function pseudocolor(src: ImageData): ImageData {
  const gray = grayscale(src);
  const out = cloneImageData(gray);
  const d = out.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = d[i];
    // Magma-ish ramp
    d[i] = clamp(255 * Math.pow(v/255, 0.6));
    d[i+1] = clamp(255 * Math.pow(v/255, 1.8));
    d[i+2] = clamp(255 * Math.sin(Math.PI * v / 255));
  }
  return out;
}

/* ---------- Restoration (simplified) ---------- */
export function wiener(src: ImageData, noise = 25): ImageData {
  // Simple local-statistics Wiener (Lee filter) on each channel
  const { width: w, height: h, data } = src;
  const out = new ImageData(w, h);
  const od = out.data;
  const k = 3, half = 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    for (let c = 0; c < 3; c++) {
      let mean = 0;
      const vals: number[] = [];
      for (let ky = -half; ky <= half; ky++) for (let kx = -half; kx <= half; kx++) {
        const px = Math.min(w-1, Math.max(0, x + kx));
        const py = Math.min(h-1, Math.max(0, y + ky));
        const v = data[(py*w+px)*4+c]; vals.push(v); mean += v;
      }
      mean /= vals.length;
      let varr = 0;
      for (const v of vals) varr += (v - mean)**2;
      varr /= vals.length;
      const center = data[(y*w+x)*4+c];
      const kgain = Math.max(0, varr - noise) / Math.max(varr, noise);
      od[(y*w+x)*4+c] = clamp(mean + kgain * (center - mean));
    }
    od[(y*w+x)*4+3] = data[(y*w+x)*4+3];
  }
  return out;
}

export function inverseFilter(src: ImageData): ImageData {
  // Approximate inverse of light blur via unsharp mask
  const blurred = gaussianBlur(src);
  const out = cloneImageData(src);
  const d = out.data, b = blurred.data;
  for (let i = 0; i < d.length; i += 4) {
    d[i] = clamp(d[i] + (d[i] - b[i]) * 1.4);
    d[i+1] = clamp(d[i+1] + (d[i+1] - b[i+1]) * 1.4);
    d[i+2] = clamp(d[i+2] + (d[i+2] - b[i+2]) * 1.4);
  }
  return out;
}

/* ---------- Compression ---------- */
export function rleCompress(src: ImageData): { ratio: number; encodedLength: number; rawLength: number } {
  const d = src.data;
  let count = 1, prev = d[0], encoded = 0;
  for (let i = 4; i < d.length; i += 4) {
    if (d[i] === prev && count < 255) count++;
    else { encoded += 2; prev = d[i]; count = 1; }
  }
  encoded += 2;
  const raw = d.length / 4;
  return { ratio: raw / encoded, encodedLength: encoded, rawLength: raw };
}

export function huffmanEstimate(src: ImageData): { ratio: number; avgBits: number } {
  const hist = new Array(256).fill(0);
  const d = src.data;
  let total = 0;
  for (let i = 0; i < d.length; i += 4) {
    const y = Math.round(0.299*d[i]+0.587*d[i+1]+0.114*d[i+2]);
    hist[y]++; total++;
  }
  // Shannon entropy lower-bound for Huffman
  let H = 0;
  for (let i = 0; i < 256; i++) {
    if (hist[i] === 0) continue;
    const p = hist[i] / total;
    H += -p * Math.log2(p);
  }
  return { ratio: 8 / Math.max(H, 0.001), avgBits: H };
}

/* ---------- Smart Analyzer ---------- */
export interface Analysis {
  brightness: number;     // 0–255
  contrast: number;       // std dev 0–127
  noise: number;          // 0–100 estimate
  blur: number;           // 0–100 (higher = blurrier)
  edgeDensity: number;    // 0–100
}

export function analyzeImage(src: ImageData): Analysis {
  const { width: w, height: h, data } = src;
  // Downsample for speed
  const step = Math.max(1, Math.floor(Math.sqrt((w*h) / 40000)));
  let sum = 0, sumSq = 0, n = 0;
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const i = (y*w+x)*4;
      const l = 0.299*data[i]+0.587*data[i+1]+0.114*data[i+2];
      sum += l; sumSq += l*l; n++;
    }
  }
  const mean = sum / n;
  const variance = sumSq / n - mean*mean;
  const std = Math.sqrt(Math.max(0, variance));

  // Laplacian variance for blur (lower = blurrier)
  let lapSum = 0, lapSumSq = 0, lapN = 0, edgePixels = 0;
  const k = [0,1,0,1,-4,1,0,1,0];
  for (let y = step; y < h - step; y += step) {
    for (let x = step; x < w - step; x += step) {
      let v = 0, idx2 = 0;
      for (let ky = -1; ky <= 1; ky++) for (let kx = -1; kx <= 1; kx++) {
        const i = ((y+ky*step)*w + (x+kx*step))*4;
        const l = 0.299*data[i]+0.587*data[i+1]+0.114*data[i+2];
        v += l * k[idx2++];
      }
      lapSum += v; lapSumSq += v*v; lapN++;
      if (Math.abs(v) > 30) edgePixels++;
    }
  }
  const lapMean = lapSum / lapN;
  const lapVar = lapSumSq / lapN - lapMean*lapMean;

  // Noise estimate via high-frequency residual
  const noise = Math.min(100, Math.max(0, (Math.sqrt(Math.abs(lapVar)) - 15) * 1.2));
  const blur = Math.max(0, Math.min(100, 100 - lapVar / 12));
  const edgeDensity = Math.min(100, (edgePixels / lapN) * 100);

  return {
    brightness: Math.round(mean),
    contrast: Math.round(std),
    noise: Math.round(noise),
    blur: Math.round(blur),
    edgeDensity: Math.round(edgeDensity),
  };
}

export interface Suggestion {
  id: string;
  problem: string;
  operation: string;
  op: Op;
  severity: "low" | "med" | "high";
}

export function suggest(a: Analysis): Suggestion[] {
  const out: Suggestion[] = [];
  if (a.contrast < 45)
    out.push({ id: "ctr", problem: `Low contrast (${a.contrast})`, operation: "Histogram Equalization", op: "histeq", severity: a.contrast < 30 ? "high" : "med" });
  if (a.noise > 35)
    out.push({ id: "noise", problem: `Noise detected (${a.noise}%)`, operation: "Median Filter", op: "median", severity: a.noise > 60 ? "high" : "med" });
  if (a.blur > 55)
    out.push({ id: "blur", problem: `Image looks soft (${a.blur}%)`, operation: "Sharpening", op: "sharpen", severity: a.blur > 75 ? "high" : "med" });
  if (a.edgeDensity < 8)
    out.push({ id: "edges", problem: `Weak edges (${a.edgeDensity}%)`, operation: "Edge Detection", op: "sobel", severity: "low" });
  if (a.brightness < 70)
    out.push({ id: "bri", problem: `Underexposed (${a.brightness})`, operation: "Histogram Equalization", op: "histeq", severity: "med" });
  if (out.length === 0)
    out.push({ id: "ok", problem: "Image looks great", operation: "Apply Pseudocolor", op: "pseudocolor", severity: "low" });
  return out;
}

export function autoEnhance(src: ImageData): ImageData {
  let img = medianFilter(src, 3);
  img = histogramEqualization(img);
  img = sharpen(img);
  return img;
}

export function applyOp(op: Op, src: ImageData): ImageData {
  switch (op) {
    case "grayscale": return grayscale(src);
    case "invert": return invert(src);
    case "mean": return meanFilter(src);
    case "median": return medianFilter(src);
    case "gaussian": return gaussianBlur(src);
    case "sharpen": return sharpen(src);
    case "laplacian": return laplacian(src);
    case "sobel": return sobel(src);
    case "prewitt": return prewitt(src);
    case "canny": return canny(src);
    case "histeq": return histogramEqualization(src);
    case "hsv": return toHSVVisualization(src);
    case "pseudocolor": return pseudocolor(src);
    case "wiener": return wiener(src);
    case "inverse": return inverseFilter(src);
  }
}

/* ---------- Helpers ---------- */
export function imageDataFromImage(img: HTMLImageElement, maxDim = 900): ImageData {
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * scale);
  const h = Math.round(img.naturalHeight * scale);
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.drawImage(img, 0, 0, w, h);
  return ctx.getImageData(0, 0, w, h);
}

export function imageDataToDataURL(d: ImageData, type = "image/png"): string {
  const c = document.createElement("canvas");
  c.width = d.width; c.height = d.height;
  c.getContext("2d")!.putImageData(d, 0, 0);
  return c.toDataURL(type);
}
