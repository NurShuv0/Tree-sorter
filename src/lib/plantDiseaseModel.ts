/**
 * plantDiseaseModel.ts
 *
 * Client-side wrapper for the server-side EfficientNetB3 plant disease
 * classifier. Inference is performed on the Django backend via
 *   POST /api/garden/disease-scan/   (public — no login required)
 * which runs the model from public/efficientnet_b3_classifier.keras.
 * GET on the same URL reports model status and warms the model up.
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

// ── Image → JPEG Blob helper ─────────────────────────────────────────────────

/**
 * Longest side (px) of the image sent to the server. The model works on
 * 300×300 input, so anything larger only slows the upload down.
 */
const MAX_UPLOAD_DIMENSION = 1024;

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Could not read the selected image. Please try a different photo.'));
    }, 'image/jpeg', 0.92);
  });
}

/** Draw any image source onto a canvas, downscaled so its longest side ≤ MAX_UPLOAD_DIMENSION. */
async function sourceToBlob(
  source: HTMLImageElement | HTMLCanvasElement | ImageData,
): Promise<Blob> {
  let width: number;
  let height: number;
  let drawable: CanvasImageSource;

  if (source instanceof HTMLImageElement) {
    width = source.naturalWidth || source.width;
    height = source.naturalHeight || source.height;
    drawable = source;
  } else if (source instanceof HTMLCanvasElement) {
    width = source.width;
    height = source.height;
    drawable = source;
  } else {
    drawable = await createImageBitmap(source);
    width = source.width;
    height = source.height;
  }

  if (!width || !height) {
    throw new Error('The selected image appears to be empty. Please try a different photo.');
  }

  const scale = Math.min(1, MAX_UPLOAD_DIMENSION / Math.max(width, height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(drawable, 0, 0, canvas.width, canvas.height);
  return canvasToBlob(canvas);
}

// ── Error helpers ────────────────────────────────────────────────────────────

const SERVICE_UNREACHABLE =
  'The disease analysis service is not reachable. Make sure the Django backend is running on port 8000.';

/** Extract a useful message from a failed response (JSON from Django, or a proxy error page). */
async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body = await response.json();
    if (body?.message) return body.message;
  } catch {
    // Not JSON — typically the dev-server proxy failing to reach Django.
  }
  if (response.status === 502 || response.status === 503 || response.status === 504 || response.status === 500) {
    return SERVICE_UNREACHABLE;
  }
  return `Server error (HTTP ${response.status})`;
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

  // Convert image source to a (downscaled) JPEG blob
  const blob = await sourceToBlob(source);

  // Build multipart form data
  const formData = new FormData();
  formData.append('image', blob, 'scan.jpg');

  let response: Response;
  try {
    response = await fetch(DISEASE_SCAN_URL, {
      method: 'POST',
      body: formData,
    });
  } catch {
    throw new Error(SERVICE_UNREACHABLE);
  }

  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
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

export type ModelStatus =
  | { status: 'loading' }
  | { status: 'ready' }
  | { status: 'error'; message: string };

/**
 * Ask the backend whether the classifier is loaded. The request also starts
 * loading the model in the background, so the first scan is faster.
 */
export async function getModelStatus(signal?: AbortSignal): Promise<ModelStatus> {
  let response: Response;
  try {
    response = await fetch(DISEASE_SCAN_URL, { method: 'GET', signal });
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') throw err;
    return { status: 'error', message: SERVICE_UNREACHABLE };
  }

  if (!response.ok) {
    return { status: 'error', message: await readErrorMessage(response) };
  }

  const data = await response.json().catch(() => null);
  if (data?.status === 'ready') return { status: 'ready' };
  if (data?.status === 'error') {
    return { status: 'error', message: data.message ?? 'The disease classifier failed to load.' };
  }
  return { status: 'loading' };
}
