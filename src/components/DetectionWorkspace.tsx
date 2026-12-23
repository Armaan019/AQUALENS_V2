import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileJson,
  FileSpreadsheet,
  FileText,
  ImageIcon,
  Loader2,
  RotateCcw,
  ScanSearch,
  Upload,
} from "lucide-react";
import React, { useMemo, useRef, useState } from "react";
import { annotateImage } from "../lib/imageProcessing";
import { recordsToCsv, summaryText } from "../lib/reporting";
import {
  DeviceChoice,
  LOW_CONFIDENCE_THRESHOLD,
  LoadedImage,
  MAX_FILE_BYTES,
  ModelDetails,
  PreprocessingMode,
  SampleInfo,
  ScanState,
} from "../types";
import { ComparisonViewer } from "./ComparisonViewer";
import { MarkdownReport } from "./MarkdownReport";

interface DetectionWorkspaceProps {
  samples: SampleInfo[];
  modelDetails: ModelDetails;
  confidenceThreshold: number;
  onConfidenceThresholdChange: (value: number) => void;
  deviceChoice: DeviceChoice;
  onDeviceChoiceChange: (value: DeviceChoice) => void;
  preprocessingMode: PreprocessingMode;
  onPreprocessingModeChange: (value: PreprocessingMode) => void;
  showContext: boolean;
  onShowContextChange: (value: boolean) => void;
  selectedSampleFile: string;
  onSelectedSampleFileChange: (filename: string) => void;
  loadedImage: LoadedImage | null;
  onFileUpload: (file: File) => void;
  onLoadSample: (filename: string) => void;
  onRunScan: () => void;
  onReset: () => void;
  isScanning: boolean;
  scanStageLabel: string;
  scanProgress: number;
  uploadError: string | null;
  sampleMessage: string | null;
  scanError: string | null;
  scanSuccess: string | null;
  scan: ScanState | null;
}

function fileStem(name: string): string {
  const idx = name.lastIndexOf(".");
  return idx >= 0 ? name.slice(0, idx) : name;
}

function triggerDownload(content: string | Blob, filename: string, mime: string) {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function downloadDataUrl(dataUrl: string, filename: string) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function DetectionWorkspace({
  samples,
  modelDetails,
  confidenceThreshold,
  onConfidenceThresholdChange,
  deviceChoice,
  onDeviceChoiceChange,
  preprocessingMode,
  onPreprocessingModeChange,
  showContext,
  onShowContextChange,
  selectedSampleFile,
  onSelectedSampleFileChange,
  loadedImage,
  onFileUpload,
  onLoadSample,
  onRunScan,
  onReset,
  isScanning,
  scanStageLabel,
  scanProgress,
  uploadError,
  sampleMessage,
  scanError,
  scanSuccess,
  scan,
}: DetectionWorkspaceProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [highlightedObjectId, setHighlightedObjectId] = useState<number | null>(null);
  const [tableFilter, setTableFilter] = useState<"all" | "waste" | "context">("all");
  const [sortBy, setSortBy] = useState<"id" | "confidence">("confidence");

  const annotatedUrl = useMemo(() => {
    if (!scan) return "";
    return annotateImage(
      scan.inferenceCanvas,
      scan.result.waste_detections,
      scan.result.non_waste_detections,
      showContext,
      highlightedObjectId
    );
  }, [scan, showContext, highlightedObjectId]);

  const highlightedLabel = useMemo(() => {
    if (!scan || highlightedObjectId === null) return null;
    const match = scan.records.find((r) => r.object_id === highlightedObjectId);
    if (!match) return null;
    return `${match.label} #${match.object_id} (${match.confidence_percent.toFixed(1)}%)`;
  }, [scan, highlightedObjectId]);

  const categorySummary = useMemo(() => {
    if (!scan) return [];
    const map = new Map<string, { label: string; isWaste: boolean; count: number; maxConf: number }>();
    for (const row of scan.records) {
      const existing = map.get(row.label);
      if (existing) {
        existing.count += 1;
        existing.maxConf = Math.max(existing.maxConf, row.confidence_percent);
      } else {
        map.set(row.label, {
          label: row.label,
          isWaste: row.counted_as_waste,
          count: 1,
          maxConf: row.confidence_percent,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [scan]);

  const filteredRecords = useMemo(() => {
    if (!scan) return [];
    const base = scan.records.filter((row) => {
      if (tableFilter === "waste") return row.counted_as_waste;
      if (tableFilter === "context") return !row.counted_as_waste;
      return true;
    });
    return [...base].sort((a, b) =>
      sortBy === "confidence" ? b.confidence - a.confidence : a.object_id - b.object_id
    );
  }, [scan, tableFilter, sortBy]);

  const meanWasteConfidence = useMemo(() => {
    if (!scan || scan.result.waste_detections.length === 0) return null;
    const sum = scan.result.waste_detections.reduce((acc, d) => acc + d.confidence, 0);
    return sum / scan.result.waste_detections.length;
  }, [scan]);

  const lowConfidenceCount = scan
    ? scan.result.waste_detections.filter((d) => d.confidence < LOW_CONFIDENCE_THRESHOLD).length
    : 0;

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onFileUpload(file);
  };

  return (
    <div className="page-enter mx-auto max-w-[1380px] px-5 py-10 sm:px-8">
      {/* Page header */}
      <div className="mb-8 flex flex-col gap-2 border-b border-[#165e57] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-light text-[#ffffff] sm:text-3xl">
            AI Detection Workspace
          </h1>
          <p className="mt-1 text-sm text-[#a8d4cb]">
            Upload an image or load a verified sample to run quality checks, inspect bounding
            boxes, and generate exportable reports.
          </p>
        </div>
        <div className="text-xs text-[#73b0a6]">
          Backend adapter ready · Python Streamlit / YOLO compatible
        </div>
      </div>

      {/* Asymmetric split console */}
      <div className="grid items-start gap-8 lg:grid-cols-[340px_minmax(0,1fr)]">
        {/* Left control column */}
        <aside className="space-y-6 rounded-lg border border-[#165e57] bg-[#083d38] p-5">
          {/* Drag-and-drop uploader */}
          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-[#ffffff]">1. Input image</div>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed px-4 py-7 text-center transition-colors ${
                isDragging
                  ? "border-[#a8e8d5] bg-[#0c504a]"
                  : "border-[#2b8c82] bg-[#073531] hover:border-[#a8e8d5]/70"
              }`}
            >
              <Upload className="mb-2.5 h-5 w-5 text-[#a8e8d5]" aria-hidden="true" />
              <div className="text-sm font-medium text-[#ffffff]">
                Drop image or click to browse
              </div>
              <div className="mt-1 text-xs text-[#73b0a6]">
                JPG, JPEG, PNG, WEBP · Max {Math.round(MAX_FILE_BYTES / (1024 * 1024))} MB
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onFileUpload(file);
                  e.target.value = "";
                }}
              />
            </div>
          </div>

          {/* Verified sample selector */}
          <div className="space-y-2 border-t border-[#165e57] pt-5">
            <label htmlFor="sample-select" className="block text-xs font-semibold text-[#ffffff]">
              Or load a verified sample
            </label>
            <select
              id="sample-select"
              value={selectedSampleFile}
              onChange={(e) => {
                const value = e.target.value;
                onSelectedSampleFileChange(value);
                if (value) onLoadSample(value);
              }}
              className="w-full rounded-md border border-[#1e746c] bg-[#073531] px-3 py-2 text-xs text-[#ffffff] focus:border-[#a8e8d5] focus:outline-none"
            >
              <option value="">Choose a Wikimedia sample…</option>
              {samples.map((sample) => (
                <option key={sample.filename} value={sample.filename}>
                  {sample.label}
                  {sample.hasRecordedResult ? " — recorded run" : " — unrecorded"}
                </option>
              ))}
            </select>
            {sampleMessage && (
              <p className="text-xs text-[#e7f0d9]">{sampleMessage}</p>
            )}
            {uploadError && (
              <p className="flex items-start gap-1.5 text-xs text-[#dc8776]" role="alert">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{uploadError}</span>
              </p>
            )}
          </div>

          {/* Detection parameters */}
          <div className="space-y-4 border-t border-[#165e57] pt-5">
            <div className="text-xs font-semibold text-[#ffffff]">2. Detection parameters</div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="conf-slider" className="text-[#a8d4cb]">
                  Confidence threshold
                </label>
                <span className="font-mono font-semibold text-[#a8e8d5] tabular-nums">
                  {Math.round(confidenceThreshold * 100)}%
                </span>
              </div>
              <input
                id="conf-slider"
                type="range"
                className="aqua-range"
                min={0.05}
                max={0.95}
                step={0.05}
                value={confidenceThreshold}
                onChange={(e) => onConfidenceThresholdChange(Number(e.target.value))}
              />
              <div className="flex justify-between font-mono text-[10px] text-[#73b0a6]">
                <span>0.05</span>
                <span>0.50</span>
                <span>0.95</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="preprocess-select" className="block text-xs text-[#a8d4cb]">
                Preprocessing
              </label>
              <select
                id="preprocess-select"
                value={preprocessingMode}
                onChange={(e) => onPreprocessingModeChange(e.target.value as PreprocessingMode)}
                className="w-full rounded-md border border-[#1e746c] bg-[#073531] px-3 py-2 text-xs text-[#ffffff] focus:border-[#a8e8d5] focus:outline-none"
              >
                <option value="Original RGB">Original RGB</option>
                <option value="Low-light CLAHE (experimental)">
                  Low-light CLAHE (experimental)
                </option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="device-select" className="block text-xs text-[#a8d4cb]">
                Target execution device
              </label>
              <select
                id="device-select"
                value={deviceChoice}
                onChange={(e) => onDeviceChoiceChange(e.target.value as DeviceChoice)}
                className="w-full rounded-md border border-[#1e746c] bg-[#073531] px-3 py-2 text-xs text-[#ffffff] focus:border-[#a8e8d5] focus:outline-none"
              >
                <option value="Auto · GPU when available">Auto · GPU when available</option>
                <option value="CPU only">CPU only</option>
                <option value="CUDA GPU">CUDA GPU</option>
              </select>
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-xs text-[#d7ede1]">
              <input
                type="checkbox"
                checked={showContext}
                onChange={(e) => onShowContextChange(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-[#2b8c82] accent-[#a8e8d5]"
              />
              <span>
                Show marine wildlife &amp; ROV context boxes
                <span className="mt-0.5 block text-[11px] text-[#73b0a6]">
                  Never added to waste totals.
                </span>
              </span>
            </label>
          </div>

          {/* Primary actions */}
          <div className="space-y-2.5 border-t border-[#165e57] pt-5">
            <button
              type="button"
              disabled={!loadedImage || isScanning}
              onClick={onRunScan}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#a8e8d5] px-4 py-2.5 text-sm font-semibold text-[#062f2c] transition-colors hover:bg-[#e7f0d9] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              {isScanning ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Analyzing…
                </>
              ) : (
                <>
                  <ScanSearch className="h-4 w-4" aria-hidden="true" />
                  Detect Waste
                </>
              )}
            </button>

            {(loadedImage || scan) && (
              <button
                type="button"
                onClick={() => {
                  setHighlightedObjectId(null);
                  onReset();
                }}
                className="flex min-h-[38px] w-full items-center justify-center gap-2 rounded-md border border-[#1e746c] px-3 py-1.5 text-xs font-medium text-[#a8d4cb] transition-colors hover:border-[#2b8c82] hover:text-[#ffffff] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset workspace
              </button>
            )}
          </div>

          <p className="border-t border-[#165e57] pt-4 text-[11px] leading-relaxed text-[#73b0a6]">
            Live PyTorch YOLOv8x runs inside the separate Python Streamlit backend. In this web
            preview, samples with verified records replay authentic FathomNet outputs; custom
            uploads never receive fabricated results.
          </p>
        </aside>

        {/* Right main viewport stage */}
        <div className="min-w-0 space-y-6">
          {/* Progress indicator when scanning */}
          {isScanning && (
            <div
              role="status"
              aria-live="polite"
              className="space-y-3 rounded-lg border border-[#1e746c] bg-[#083d38] p-5"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#e7f0d9]">{scanStageLabel}</span>
                <span className="font-mono text-[#ffffff] tabular-nums">{scanProgress}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#0c504a]">
                <div
                  className="h-full bg-[#a8e8d5] transition-transform duration-200 origin-left"
                  style={{ transform: `scaleX(${Math.max(0.05, scanProgress / 100)})` }}
                />
              </div>
            </div>
          )}

          {/* Error & success banners */}
          {scanError && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-lg border border-[#dc8776]/45 bg-[#312322] p-4 text-sm text-[#f3d6cf]"
            >
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#dc8776]" aria-hidden="true" />
              <div className="space-y-1">
                <div className="font-semibold text-[#ffffff]">Detection unavailable</div>
                <p className="text-xs leading-relaxed text-[#e8c0b8]">{scanError}</p>
              </div>
            </div>
          )}

          {scanSuccess && !scanError && (
            <div
              role="status"
              className="flex items-center gap-2.5 rounded-lg border border-[#a8e8d5]/35 bg-[#094440] px-4 py-3 text-xs text-[#d7ede1]"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#a8e8d5]" aria-hidden="true" />
              <span>{scanSuccess}</span>
            </div>
          )}

          {/* Empty state before any image is loaded */}
          {!loadedImage && !scan && (
            <div className="flex min-h-[420px] flex-col items-center justify-center rounded-lg border border-[#165e57] bg-[#083d38] p-8 text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#1e746c] bg-[#0c504a] text-[#a8e8d5]">
                <ImageIcon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-display text-lg font-semibold text-[#ffffff]">
                No image loaded yet
              </h2>
              <p className="mt-2 max-w-md text-sm text-[#a8d4cb]">
                Upload a marine, river, or beach photograph on the left, or start immediately with
                one of the verified FathomNet benchmark samples below.
              </p>

              <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                {samples
                  .filter((s) => s.hasRecordedResult && s.group === "primary")
                  .slice(0, 3)
                  .map((sample) => (
                    <button
                      key={sample.filename}
                      type="button"
                      onClick={() => {
                        onSelectedSampleFileChange(sample.filename);
                        onLoadSample(sample.filename);
                      }}
                      className="rounded-md border border-[#1e746c] bg-[#073531] px-3.5 py-2 text-xs font-medium text-[#e7f0d9] transition-colors hover:border-[#a8e8d5]/70 hover:text-[#e7f0d9] cursor-pointer"
                    >
                      {sample.label}
                    </button>
                  ))}
              </div>
            </div>
          )}

          {/* Loaded image preflight check (before or without completed scan) */}
          {loadedImage && !scan && (
            <div className="space-y-5 rounded-lg border border-[#165e57] bg-[#083d38] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-semibold text-[#ffffff]">
                    Image preview &amp; preflight inspection
                  </h2>
                  <p className="text-xs text-[#73b0a6]">
                    {loadedImage.filename} · {loadedImage.metadata.original_format} ·{" "}
                    {loadedImage.metadata.processed_size[0]} ×{" "}
                    {loadedImage.metadata.processed_size[1]} px ·{" "}
                    {(loadedImage.metadata.file_bytes / 1024).toFixed(1)} KB
                  </p>
                </div>
                <span className="text-xs text-[#e7f0d9]">Ready to detect</span>
              </div>

              <div className="overflow-hidden rounded-md border border-[#165e57] bg-[#052623]">
                <img
                  src={loadedImage.dataUrl}
                  alt={`Preview of ${loadedImage.filename}`}
                  referrerPolicy="no-referrer"
                  className="block max-h-[460px] w-full object-contain"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-[#165e57] pt-4 sm:grid-cols-4">
                <div>
                  <div className="text-[11px] text-[#73b0a6]">Brightness</div>
                  <div className="font-mono text-sm font-medium text-[#ffffff] tabular-nums">
                    {loadedImage.quality.brightness.toFixed(1)} / 255
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#73b0a6]">Sharpness variance</div>
                  <div className="font-mono text-sm font-medium text-[#ffffff] tabular-nums">
                    {loadedImage.quality.blur_score.toFixed(1)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#73b0a6]">Resized</div>
                  <div className="font-mono text-sm font-medium text-[#ffffff]">
                    {loadedImage.metadata.resized ? "Yes (4096 cap)" : "No"}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#73b0a6]">Quality warnings</div>
                  <div className="font-mono text-sm font-medium text-[#ffffff] tabular-nums">
                    {loadedImage.quality.warnings.length}
                  </div>
                </div>
              </div>

              {loadedImage.quality.warnings.map((warning) => (
                <div
                  key={warning}
                  className="flex items-start gap-2 rounded-md border border-[#e2b66d]/35 bg-[#2b2b1e] px-3.5 py-2.5 text-xs text-[#f0dfb6]"
                >
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#e2b66d]" aria-hidden="true" />
                  <span>{warning}</span>
                </div>
              ))}
            </div>
          )}

          {/* Completed scan results */}
          {scan && (
            <div className="space-y-6">
              {/* Comparison viewer */}
              <div className="rounded-lg border border-[#165e57] bg-[#083d38] p-5">
                <ComparisonViewer
                  originalUrl={scan.originalDataUrl}
                  annotatedUrl={annotatedUrl}
                  filename={scan.metadata.filename}
                  highlightedLabel={highlightedLabel}
                />

                {/* Legend row */}
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-[#165e57] pt-3 text-xs text-[#a8d4cb]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-[#dc8776]" aria-hidden="true" />
                    Waste (≥ 50% confidence)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-[#e2b66d]" aria-hidden="true" />
                    Low-confidence waste (&lt; 50%)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-[#a8e8d5]" aria-hidden="true" />
                    Non-waste context (excluded from totals)
                  </span>
                </div>
              </div>

              {/* 4-column summary KPI strip */}
              <div className="grid grid-cols-2 divide-y divide-[#165e57] rounded-lg border border-[#165e57] bg-[#083d38] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
                <div className="p-4 sm:p-5">
                  <div className="text-xs text-[#a8d4cb]">Waste objects</div>
                  <div className="mt-1 font-mono text-2xl font-semibold text-[#ffffff] tabular-nums">
                    {scan.result.waste_detections.length}
                  </div>
                </div>
                <div className="p-4 sm:p-5">
                  <div className="text-xs text-[#a8d4cb]">Marine context</div>
                  <div className="mt-1 font-mono text-2xl font-semibold text-[#a8e8d5] tabular-nums">
                    {scan.result.non_waste_detections.length}
                  </div>
                </div>
                <div className="p-4 sm:p-5">
                  <div className="text-xs text-[#a8d4cb]">Mean confidence</div>
                  <div className="mt-1 font-mono text-2xl font-semibold text-[#ffffff] tabular-nums">
                    {meanWasteConfidence !== null
                      ? `${(meanWasteConfidence * 100).toFixed(1)}%`
                      : "—"}
                  </div>
                </div>
                <div className="p-4 sm:p-5">
                  <div className="text-xs text-[#a8d4cb]">Inference time</div>
                  <div className="mt-1 font-mono text-2xl font-semibold text-[#ffffff] tabular-nums">
                    {Math.round(scan.result.inference_ms)}
                    <span className="ml-1 text-xs font-normal text-[#73b0a6]">ms</span>
                  </div>
                </div>
              </div>

              {lowConfidenceCount > 0 && (
                <div className="flex items-start gap-2.5 rounded-lg border border-[#e2b66d]/40 bg-[#2b2b1e] px-4 py-3 text-xs text-[#f0dfb6]">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#e2b66d]" aria-hidden="true" />
                  <span>
                    {lowConfidenceCount} waste prediction(s) scored below 50% confidence and are
                    highlighted amber. Inspect each box carefully before drawing conclusions.
                  </span>
                </div>
              )}

              {scan.result.fallback_reason && (
                <div className="rounded-lg border border-[#39c6b0]/30 bg-[#083d38] px-4 py-3 text-xs text-[#d7ede1]">
                  {scan.result.fallback_reason}
                </div>
              )}

              {/* Category breakdown + export actions */}
              <div className="grid gap-6 xl:grid-cols-12">
                <div className="space-y-4 rounded-lg border border-[#165e57] bg-[#083d38] p-5 xl:col-span-5">
                  <h3 className="font-display text-sm font-semibold text-[#ffffff]">
                    Detected categories
                  </h3>
                  {categorySummary.length === 0 ? (
                    <p className="text-xs text-[#a8d4cb]">
                      No detections crossed the {Math.round(scan.threshold * 100)}% threshold.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {categorySummary.map((cat) => {
                        const pct = Math.round((cat.count / scan.records.length) * 100);
                        return (
                          <div key={cat.label} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-medium text-[#ffffff]">
                                {cat.label}
                                <span className="ml-2 text-[11px] font-normal text-[#73b0a6]">
                                  {cat.isWaste ? "waste" : "context"}
                                </span>
                              </span>
                              <span className="font-mono text-[#a8d4cb] tabular-nums">
                                {cat.count} · max {cat.maxConf.toFixed(0)}%
                              </span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#0c504a]">
                              <div
                                className={`h-full rounded-full ${
                                  cat.isWaste ? "bg-[#dc8776]" : "bg-[#a8e8d5]"
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Export report controls */}
                <div className="space-y-4 rounded-lg border border-[#165e57] bg-[#083d38] p-5 xl:col-span-7">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-semibold text-[#ffffff]">
                      Export scan report
                    </h3>
                    <span className="font-mono text-[11px] text-[#73b0a6]">
                      Threshold {Math.round(scan.threshold * 100)}%
                    </span>
                  </div>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() =>
                        downloadDataUrl(
                          annotatedUrl,
                          `${fileStem(scan.metadata.filename)}_aqualens.png`
                        )
                      }
                      className="flex min-h-[42px] items-center justify-center gap-2 rounded-md border border-[#1e746c] bg-[#073531] px-3 text-xs font-medium text-[#ffffff] transition-colors hover:border-[#a8e8d5]/70 hover:text-[#e7f0d9] cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Annotated PNG
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        triggerDownload(
                          recordsToCsv(scan.records),
                          `${fileStem(scan.metadata.filename)}_detections.csv`,
                          "text/csv"
                        )
                      }
                      className="flex min-h-[42px] items-center justify-center gap-2 rounded-md border border-[#1e746c] bg-[#073531] px-3 text-xs font-medium text-[#ffffff] transition-colors hover:border-[#a8e8d5]/70 hover:text-[#e7f0d9] cursor-pointer"
                    >
                      <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                      Detections CSV
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        triggerDownload(
                          JSON.stringify(scan.payload, null, 2),
                          `${fileStem(scan.metadata.filename)}_scan.json`,
                          "application/json"
                        )
                      }
                      className="flex min-h-[42px] items-center justify-center gap-2 rounded-md border border-[#1e746c] bg-[#073531] px-3 text-xs font-medium text-[#ffffff] transition-colors hover:border-[#a8e8d5]/70 hover:text-[#e7f0d9] cursor-pointer"
                    >
                      <FileJson className="h-3.5 w-3.5" aria-hidden="true" />
                      Scan JSON
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        triggerDownload(
                          summaryText(scan, modelDetails),
                          `${fileStem(scan.metadata.filename)}_summary.md`,
                          "text/markdown"
                        )
                      }
                      className="flex min-h-[42px] items-center justify-center gap-2 rounded-md border border-[#1e746c] bg-[#073531] px-3 text-xs font-medium text-[#ffffff] transition-colors hover:border-[#a8e8d5]/70 hover:text-[#e7f0d9] cursor-pointer"
                    >
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      Summary Markdown
                    </button>
                  </div>
                  <p className="text-[11px] text-[#73b0a6]">
                    {scan.metadata.filename} · {scan.result.selected_device} ·{" "}
                    {scan.metadata.preprocessing_mode ?? "Original RGB"}
                  </p>
                </div>
              </div>

              {/* Interactive detections table */}
              <div className="rounded-lg border border-[#165e57] bg-[#083d38]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#165e57] px-5 py-3.5">
                  <h3 className="font-display text-sm font-semibold text-[#ffffff]">
                    Detected objects ({filteredRecords.length})
                  </h3>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex rounded-md border border-[#165e57] bg-[#073531] p-0.5 text-[11px]">
                      {(
                        [
                          ["all", "All"],
                          ["waste", "Waste"],
                          ["context", "Context"],
                        ] as const
                      ).map(([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setTableFilter(id)}
                          className={`rounded px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                            tableFilter === id
                              ? "bg-[#0c504a] text-[#a8e8d5]"
                              : "text-[#a8d4cb] hover:text-[#ffffff]"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    <select
                      aria-label="Sort detections"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as "id" | "confidence")}
                      className="rounded-md border border-[#165e57] bg-[#073531] px-2.5 py-1 text-[11px] text-[#ffffff]"
                    >
                      <option value="confidence">Sort: Confidence</option>
                      <option value="id">Sort: Object ID</option>
                    </select>
                  </div>
                </div>

                {filteredRecords.length === 0 ? (
                  <p className="px-5 py-8 text-center text-xs text-[#a8d4cb]">
                    No detections match the current filter at this confidence threshold.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#165e57] bg-[#073531] text-[#73b0a6]">
                          <th className="px-4 py-2.5 font-medium">ID</th>
                          <th className="px-4 py-2.5 font-medium">Category</th>
                          <th className="px-4 py-2.5 font-medium">Type</th>
                          <th className="px-4 py-2.5 font-medium">Region</th>
                          <th className="px-4 py-2.5 text-right font-medium">Confidence</th>
                          <th className="px-4 py-2.5 text-right font-medium">Box (x1, y1, x2, y2)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#165e57]/70">
                        {filteredRecords.map((row) => {
                          const isSelected = highlightedObjectId === row.object_id;
                          return (
                            <tr
                              key={row.object_id}
                              onMouseEnter={() => setHighlightedObjectId(row.object_id)}
                              onMouseLeave={() => setHighlightedObjectId(null)}
                              onClick={() =>
                                setHighlightedObjectId(isSelected ? null : row.object_id)
                              }
                              className={`cursor-pointer transition-colors ${
                                isSelected ? "bg-[#0c504a]" : "hover:bg-[#0c504a]"
                              }`}
                            >
                              <td className="px-4 py-2.5 font-mono text-[#a8d4cb] tabular-nums">
                                #{String(row.object_id).padStart(2, "0")}
                              </td>
                              <td className="px-4 py-2.5 font-medium text-[#ffffff]">
                                {row.label}
                              </td>
                              <td className="px-4 py-2.5 text-[#a8d4cb]">
                                {row.counted_as_waste
                                  ? row.low_confidence
                                    ? "Waste · low conf."
                                    : "Waste"
                                  : "Context"}
                              </td>
                              <td className="px-4 py-2.5 text-[#d7ede1]">{row.location}</td>
                              <td
                                className={`px-4 py-2.5 text-right font-mono font-medium tabular-nums ${
                                  row.counted_as_waste
                                    ? row.low_confidence
                                      ? "text-[#e2b66d]"
                                      : "text-[#dc8776]"
                                    : "text-[#a8e8d5]"
                                }`}
                              >
                                {row.confidence_percent.toFixed(1)}%
                              </td>
                              <td className="px-4 py-2.5 text-right font-mono text-[11px] text-[#73b0a6] tabular-nums">
                                {Math.round(row.x1)}, {Math.round(row.y1)}, {Math.round(row.x2)},{" "}
                                {Math.round(row.y2)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Bounded environmental observation report */}
              <div className="rounded-lg border border-[#165e57] bg-[#083d38] p-6">
                <MarkdownReport markdown={scan.report} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
