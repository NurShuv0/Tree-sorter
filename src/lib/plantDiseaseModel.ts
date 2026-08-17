/**
 * plantDiseaseModel.ts
 *
 * Client-side wrapper for the server-side EfficientNetB3 plant disease
 * classifier. Inference is now performed on the Django backend via
 *   POST /api/garden/disease-scan/
 * which runs the model from public/efficientnet_b3_classifier.keras.
 *
 * Usage:
 *   const result = await classifyImage(canvas, symptoms, treeName);
 *   console.log(result.label.displayName, result.confidence);
 */

import type { DiseaseLabel } from '@/data/plantDiseaseLabels';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface ClassifyResult {
  /** Top predicted disease/health label */
  label: DiseaseLabel;
  /** Top-1 confidence in percent (0–100) */
  confidence: number;
  /** Raw class name from class_names.json, e.g. "Tomato___Early_blight" */
  rawIndex: string;
  /** Top-5 predictions */
  top5: Array<{ label: DiseaseLabel; confidence: number }>;
  /** Time taken for the round-trip in milliseconds */
  inferenceMs: number;
}

// ── API endpoint ─────────────────────────────────────────────────────────────

const DISEASE_SCAN_URL = '/api/garden/disease-scan/';

// ── Canvas → Blob helper ────────────────────────────────────────────────────

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Canvas toBlob() returned null — canvas may be empty or tainted.'));
    }, 'image/jpeg', 0.92);
  });
}

// ── Image → Blob helper ──────────────────────────────────────────────────────

async function sourceToBlob(
  source: HTMLImageElement | HTMLCanvasElement | ImageData,
): Promise<Blob> {
  if (source instanceof HTMLCanvasElement) {
    return canvasToBlob(source);
  }

  // HTMLImageElement — draw onto a temporary canvas first
  if (source instanceof HTMLImageElement) {
    const canvas = document.createElement('canvas');
    canvas.width = source.naturalWidth || source.width || 300;
    canvas.height = source.naturalHeight || source.height || 300;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');
    ctx.drawImage(source, 0, 0);
    return canvasToBlob(canvas);
  }

  // ImageData — draw onto a temporary canvas
  const canvas = document.createElement('canvas');
  canvas.width = source.width;
  canvas.height = source.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  ctx.putImageData(source, 0, 0);
  return canvasToBlob(canvas);
}

// ── Classifier ───────────────────────────────────────────────────────────────

/**
 * Run inference on an image source by uploading it to the Django backend.
 *
 * @param source  - Any drawable image source (HTMLImageElement, HTMLCanvasElement, or ImageData)
 * @param _symptoms - Unused (kept for API compatibility with DiseaseScanPage)
 * @param _treeName - Unused (kept for API compatibility with DiseaseScanPage)
 */
export async function classifyImage(
  source: HTMLImageElement | HTMLCanvasElement | ImageData,
  _symptoms: string[] = [],
  _treeName: string = '',
): Promise<ClassifyResult> {
  const startMs = performance.now();

  // Convert image source to a JPEG blob
  const blob = await sourceToBlob(source);

  // Build multipart form data
  const formData = new FormData();
  formData.append('image', blob, 'scan.jpg');

  const response = await fetch(DISEASE_SCAN_URL, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    let message = `Server error (HTTP ${response.status})`;
    try {
      const body = await response.json();
      if (body?.message) message = body.message;
    } catch {
      // ignore parse error
    }
    throw new Error(message);
  }

  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message ?? 'Disease scan failed on the server.');
  }

  const inferenceMs = performance.now() - startMs;

  const top5: ClassifyResult['top5'] = (data.top5 ?? []).map(
    (item: { label: DiseaseLabel; confidence: number }) => ({
      label: item.label,
      confidence: item.confidence,
    }),
  );

  return {
    label: data.label as DiseaseLabel,
    confidence: data.confidence,
    rawIndex: data.rawLabel ?? '',
    top5,
    inferenceMs,
  };
}

/**
 * No-op — model loading now happens lazily on the server.
 * Kept for compatibility with DiseaseScanPage which calls preloadModel() on mount.
 */
export function preloadModel(): void {
  // Server handles model loading; nothing to do in the browser.
}

/**
 * Alias kept for backwards compatibility (was used in fallback path).
 * Now delegates to classifyImage.
 */
export function fallbackClassifyImage(
  source: HTMLImageElement | HTMLCanvasElement | ImageData,
  symptoms: string[] = [],
  treeName: string = '',
): Promise<ClassifyResult> {
  return classifyImage(source, symptoms, treeName);
}
