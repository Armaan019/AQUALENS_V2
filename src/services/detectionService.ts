import {
  HealthInfo,
  HistoryRecord,
  ModelApiResponse,
  PreprocessingMode,
  SampleInfo,
  ScanResult,
} from "../types";

/**
 * AQUALENS Detection Adapter Layer
 *
 * Isolates all network/backend calls from React UI components.
 * When connecting directly to the Python Streamlit / FastAPI YOLO backend,
 * configure VITE_BACKEND_URL or swap the fetch targets inside this module
 * without modifying any UI component.
 */
const API_BASE = (import.meta.env.VITE_BACKEND_URL as string | undefined)?.replace(/\/$/, "") ?? "";

export interface DetectionRequest {
  filename: string;
  confidenceThreshold: number;
  requestedDevice: string;
  preprocessingMode: PreprocessingMode;
}

export async function fetchHealth(): Promise<HealthInfo | null> {
  const res = await fetch(`${API_BASE}/api/health`);
  if (!res.ok) return null;
  return (await res.json()) as HealthInfo;
}

export async function fetchModelInfo(): Promise<ModelApiResponse | null> {
  const res = await fetch(`${API_BASE}/api/model`);
  if (!res.ok) return null;
  return (await res.json()) as ModelApiResponse;
}

export async function fetchSamples(): Promise<SampleInfo[]> {
  const res = await fetch(`${API_BASE}/api/samples`);
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data) ? (data as SampleInfo[]) : [];
}

export async function fetchPreviewRecords(): Promise<HistoryRecord[]> {
  const res = await fetch(`${API_BASE}/api/preview-records`);
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data) ? (data as HistoryRecord[]) : [];
}

export async function executeDetection(request: DetectionRequest): Promise<ScanResult> {
  const res = await fetch(`${API_BASE}/api/scan`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });
  const body = await res.json();
  if (!res.ok) {
    throw new Error(body?.error || "Detection request could not be completed.");
  }
  return body as ScanResult;
}

const SESSION_HISTORY_KEY = "aqualens.sessionHistory.v1";

export function loadSessionHistory(): HistoryRecord[] {
  try {
    const raw = window.localStorage.getItem(SESSION_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as HistoryRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveSessionHistory(records: HistoryRecord[]): void {
  try {
    // Store lightweight records (capped at 25 entries) without huge raw data URLs exceeding quota.
    const trimmed = records.slice(0, 25);
    window.localStorage.setItem(SESSION_HISTORY_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota errors gracefully.
  }
}
