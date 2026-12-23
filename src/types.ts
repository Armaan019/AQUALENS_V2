export type PageName = "overview" | "detect" | "analytics" | "history" | "about";

export type DeviceChoice =
  | "Auto · GPU when available"
  | "CPU only"
  | "CUDA GPU";

export type PreprocessingMode =
  | "Original RGB"
  | "Low-light CLAHE (experimental)";

export type RecordOrigin = "recorded-preview" | "session-scan";

export interface Detection {
  class_id: number;
  label: string;
  confidence: number;
  xyxy: [number, number, number, number];
  is_low_confidence: boolean;
}

export interface DetectionRecord {
  object_id: number;
  class_id: number;
  label: string;
  confidence: number;
  confidence_percent: number;
  low_confidence: boolean;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  location: string;
  counted_as_waste: boolean;
}

export interface ImageMetadata {
  filename: string;
  original_format: string;
  original_size: [number, number];
  processed_size: [number, number];
  file_bytes: number;
  resized: boolean;
  preprocessing_mode?: PreprocessingMode;
  source_url?: string;
}

export interface ImageQuality {
  brightness: number;
  blur_score: number;
  is_dark: boolean;
  is_blurry: boolean;
  is_overexposed: boolean;
  is_low_resolution: boolean;
  warnings: string[];
}

export interface ModelDetails {
  name: string;
  checkpoint: string;
  architecture: string;
  source: string;
  license: string;
  inference_image_size: number;
  nms_iou_threshold: number;
  max_detections: number;
  low_confidence_threshold: number;
}

export interface RuntimeDetails {
  requested_device: string;
  selected_device: string;
  fallback_reason: string | null;
  inference_ms: number;
  cpu_threads: number | null;
  cuda_device_name: string | null;
  runtime_mode: string;
  recorded_at_utc?: string;
}

export interface ScanResult {
  waste_detections: Detection[];
  non_waste_detections: Detection[];
  selected_device: string;
  fallback_reason: string | null;
  inference_ms: number;
  recorded_at_utc?: string;
  source_url?: string;
  model_names: Record<number, string>;
}

export interface ExportPayload {
  schema_version: string;
  project: string;
  generated_utc: string;
  model: ModelDetails;
  runtime: RuntimeDetails;
  image: ImageMetadata;
  parameters: { confidence_threshold: number; image_size: number };
  counts: {
    waste: number;
    non_waste_context: number;
    all_model_detections: number;
    low_confidence_waste: number;
  };
  detections: DetectionRecord[];
  limitations: string[];
}

export interface ScanState {
  originalDataUrl: string;
  inferenceCanvas: HTMLCanvasElement;
  annotatedDataUrl: string;
  result: ScanResult;
  metadata: ImageMetadata;
  quality: ImageQuality;
  threshold: number;
  records: DetectionRecord[];
  payload: ExportPayload;
  report: string;
}

export interface SampleInfo {
  label: string;
  filename: string;
  url: string;
  hasRecordedResult: boolean;
  group: "primary" | "robustness";
}

export interface HealthInfo {
  status: string;
  nodeVersion: string;
  pytorchAvailable: boolean;
  cudaAvailable: boolean;
  runtimeMode: string;
  cpuThreads: number;
  recordedCases: number;
}

export interface LabelledEvaluationSummary {
  generated_utc: string;
  model: string;
  device: string;
  confidence_threshold: number;
  nms_iou_threshold: number;
  match_iou_threshold: number;
  sample_limitations: string;
  totals: { tp: number; fp: number; fn: number };
  micro_precision: number;
  micro_recall: number;
}

export interface ModelApiResponse {
  model: ModelDetails;
  classes: string[];
  checkpointPresent: boolean;
  checkpointNote: string;
  evaluation: LabelledEvaluationSummary | null;
}

export interface RawRecordedDetection {
  class_id: number;
  label: string;
  confidence: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  counted_as_waste: boolean;
  location?: string;
}

export interface HistoryRecord {
  id: string;
  filename: string;
  title: string;
  thumbnailUrl: string;
  detectedAtUtc: string;
  origin: RecordOrigin;
  confidenceThreshold: number;
  selectedDevice: string;
  inferenceMs: number;
  processedSize: [number, number];
  wasteCount: number;
  contextCount: number;
  lowConfidenceCount: number;
  meanConfidence: number | null;
  categoryCounts: Record<string, number>;
  sourceUrl?: string;
  detections: RawRecordedDetection[];
  qualityWarnings: string[];
  qualityMetrics: { brightness?: number; blur_score?: number } | null;
}

export interface LoadedImage {
  bytes: Uint8Array;
  filename: string;
  canvas: HTMLCanvasElement;
  dataUrl: string;
  metadata: ImageMetadata;
  quality: ImageQuality;
}

export const LOW_CONFIDENCE_THRESHOLD = 0.5;
export const MAX_FILE_BYTES = 12 * 1024 * 1024;
export const MAX_DIMENSION = 4096;
export const MAX_IMAGE_PIXELS = 50_000_000;
