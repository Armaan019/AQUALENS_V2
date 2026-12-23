import { useEffect, useState } from "react";
import { AboutPage } from "./components/AboutPage";
import { AnalyticsDashboard } from "./components/AnalyticsDashboard";
import { DetectionHistory } from "./components/DetectionHistory";
import { DetectionWorkspace } from "./components/DetectionWorkspace";
import { Footer } from "./components/Footer";
import { Navbar } from "./components/Navbar";
import { OverviewPage } from "./components/OverviewPage";
import { UnderwaterBackdrop } from "./components/UnderwaterBackdrop";
import {
  ImageValidationError,
  annotateImage,
  assessImageQuality,
  enhanceLowLight,
  validateImageBytes,
} from "./lib/imageProcessing";
import {
  buildExportPayload,
  detectionRecords,
  generateEnvironmentalReport,
} from "./lib/reporting";
import {
  executeDetection,
  fetchHealth,
  fetchModelInfo,
  fetchPreviewRecords,
  fetchSamples,
  loadSessionHistory,
  saveSessionHistory,
} from "./services/detectionService";
import {
  DeviceChoice,
  HealthInfo,
  HistoryRecord,
  LOW_CONFIDENCE_THRESHOLD,
  LoadedImage,
  ModelApiResponse,
  ModelDetails,
  PageName,
  PreprocessingMode,
  SampleInfo,
  ScanState,
} from "./types";

const DEFAULT_MODEL_DETAILS: ModelDetails = {
  name: "FathomNet Marine Trash Detector",
  checkpoint: "trash_mbari_09072023_640imgsz_50epochs_yolov8.pt",
  architecture: "Ultralytics YOLOv8x object detector",
  source: "https://huggingface.co/FathomNet/trash-detector",
  license: "CC BY 4.0 (model card)",
  inference_image_size: 640,
  nms_iou_threshold: 0.7,
  max_detections: 300,
  low_confidence_threshold: 0.5,
};

function requestedDeviceKey(choice: DeviceChoice): string {
  if (choice === "CPU only") return "cpu";
  if (choice === "CUDA GPU") return "cuda";
  return "auto";
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export function App() {
  const [page, setPage] = useState<PageName>("overview");
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.25);
  const [deviceChoice, setDeviceChoice] = useState<DeviceChoice>("Auto · GPU when available");
  const [preprocessingMode, setPreprocessingMode] = useState<PreprocessingMode>("Original RGB");
  const [showContext, setShowContext] = useState(false);

  const [health, setHealth] = useState<HealthInfo | null>(null);
  const [modelInfo, setModelInfo] = useState<ModelApiResponse | null>(null);
  const [samples, setSamples] = useState<SampleInfo[]>([]);
  const [previewRecords, setPreviewRecords] = useState<HistoryRecord[]>([]);
  const [sessionRecords, setSessionRecords] = useState<HistoryRecord[]>(() =>
    loadSessionHistory()
  );

  const [selectedSampleFile, setSelectedSampleFile] = useState("");
  const [loadedImage, setLoadedImage] = useState<LoadedImage | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [sampleMessage, setSampleMessage] = useState<string | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [scanSuccess, setScanSuccess] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanStageLabel, setScanStageLabel] = useState("");
  const [scanProgress, setScanProgress] = useState(0);
  const [scan, setScan] = useState<ScanState | null>(null);

  const modelDetails = modelInfo?.model ?? DEFAULT_MODEL_DETAILS;

  useEffect(() => {
    Promise.all([
      fetchHealth().catch(() => null),
      fetchModelInfo().catch(() => null),
      fetchSamples().catch(() => []),
      fetchPreviewRecords().catch(() => []),
    ]).then(([h, m, s, p]) => {
      if (h) setHealth(h);
      if (m) setModelInfo(m);
      setSamples(s);
      setPreviewRecords(p);
    });
  }, []);

  const ingestImageBytes = async (bytes: Uint8Array, filename: string) => {
    setUploadError(null);
    setScanError(null);
    setScanSuccess(null);
    setScan(null);
    try {
      const validated = await validateImageBytes(bytes, filename);
      const quality = assessImageQuality(validated.canvas);
      setLoadedImage({
        bytes,
        filename,
        canvas: validated.canvas,
        dataUrl: validated.dataUrl,
        metadata: validated.metadata,
        quality,
      });
    } catch (err) {
      setLoadedImage(null);
      setUploadError(
        err instanceof ImageValidationError
          ? err.message
          : "The image could not be decoded. The file may be corrupted or incomplete."
      );
    }
  };

  const handleFileUpload = async (file: File) => {
    setSampleMessage(null);
    setSelectedSampleFile("");
    const buffer = await file.arrayBuffer();
    await ingestImageBytes(new Uint8Array(buffer), file.name);
  };

  const handleLoadSample = async (filename: string): Promise<LoadedImage | null> => {
    const sample = samples.find((item) => item.filename === filename);
    const url = sample?.url ?? `/samples/${filename}`;
    setSampleMessage(null);
    setUploadError(null);
    setScanError(null);
    setScanSuccess(null);
    setScan(null);
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to load sample image.");
      const buffer = await response.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const validated = await validateImageBytes(bytes, filename);
      const quality = assessImageQuality(validated.canvas);
      const loaded: LoadedImage = {
        bytes,
        filename,
        canvas: validated.canvas,
        dataUrl: validated.dataUrl,
        metadata: validated.metadata,
        quality,
      };
      setLoadedImage(loaded);
      setSampleMessage(`Loaded ${sample?.label ?? filename}. Click Detect Waste to analyze.`);
      return loaded;
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Could not load selected sample image."
      );
      return null;
    }
  };

  const runDetectionFor = async (target: LoadedImage) => {
    setIsScanning(true);
    setScanError(null);
    setScanSuccess(null);
    setScanProgress(18);
    setScanStageLabel("Validating image format & safety limits…");

    try {
      await wait(120);
      setScanProgress(42);
      setScanStageLabel("Applying preprocessing & quality checks…");

      const inferenceCanvas =
        preprocessingMode === "Low-light CLAHE (experimental)"
          ? enhanceLowLight(target.canvas)
          : target.canvas;

      await wait(140);
      setScanProgress(68);
      setScanStageLabel("Querying detection backend adapter…");

      const result = await executeDetection({
        filename: target.filename,
        confidenceThreshold,
        requestedDevice: requestedDeviceKey(deviceChoice),
        preprocessingMode,
      });

      setScanProgress(90);
      setScanStageLabel("Rendering bounding boxes & report…");

      const imageSize = target.metadata.processed_size;
      const metadata = {
        ...target.metadata,
        preprocessing_mode: preprocessingMode,
        source_url: result.source_url,
      };
      const records = detectionRecords(
        result.waste_detections,
        result.non_waste_detections,
        imageSize
      );
      const payload = buildExportPayload(
        result.waste_detections,
        result.non_waste_detections,
        metadata,
        confidenceThreshold,
        modelDetails,
        {
          requested_device: requestedDeviceKey(deviceChoice),
          selected_device: result.selected_device,
          fallback_reason: result.fallback_reason,
          inference_ms: result.inference_ms,
          cpu_threads: health?.cpuThreads ?? 2,
          cuda_device_name: null,
          runtime_mode: health?.runtimeMode ?? "node-recorded-evidence",
          recorded_at_utc: result.recorded_at_utc,
        }
      );
      const report = generateEnvironmentalReport(
        result.waste_detections,
        result.non_waste_detections,
        imageSize,
        confidenceThreshold,
        target.quality
      );
      const annotatedDataUrl = annotateImage(
        inferenceCanvas,
        result.waste_detections,
        result.non_waste_detections,
        showContext
      );

      setScan({
        originalDataUrl: target.dataUrl,
        inferenceCanvas,
        annotatedDataUrl,
        result,
        metadata,
        quality: target.quality,
        threshold: confidenceThreshold,
        records,
        payload,
        report,
      });

      // Persist lightweight session history entry separate from preview dataset.
      const matchedSample = samples.find((s) => s.filename === target.filename);
      const wasteConfs = result.waste_detections.map((d) => d.confidence);
      const meanConfidence =
        wasteConfs.length > 0
          ? wasteConfs.reduce((sum, v) => sum + v, 0) / wasteConfs.length
          : null;
      const categoryCounts = records.reduce<Record<string, number>>((acc, row) => {
        acc[row.label] = (acc[row.label] ?? 0) + 1;
        return acc;
      }, {});

      const newEntry: HistoryRecord = {
        id: `session-${Date.now()}-${target.filename}`,
        filename: target.filename,
        title: matchedSample?.label ?? target.filename,
        thumbnailUrl: matchedSample?.url ?? `/samples/${target.filename}`,
        detectedAtUtc: new Date().toISOString(),
        origin: "session-scan",
        confidenceThreshold,
        selectedDevice: result.selected_device,
        inferenceMs: result.inference_ms,
        processedSize: imageSize,
        wasteCount: result.waste_detections.length,
        contextCount: result.non_waste_detections.length,
        lowConfidenceCount: result.waste_detections.filter(
          (d) => d.confidence < LOW_CONFIDENCE_THRESHOLD
        ).length,
        meanConfidence,
        categoryCounts,
        sourceUrl: result.source_url,
        detections: records.map((r) => ({
          class_id: r.class_id,
          label: r.label,
          confidence: r.confidence,
          x1: r.x1,
          y1: r.y1,
          x2: r.x2,
          y2: r.y2,
          counted_as_waste: r.counted_as_waste,
          location: r.location,
        })),
        qualityWarnings: target.quality.warnings,
        qualityMetrics: {
          brightness: target.quality.brightness,
          blur_score: target.quality.blur_score,
        },
      };

      setSessionRecords((prev) => {
        const next = [newEntry, ...prev].slice(0, 25);
        saveSessionHistory(next);
        return next;
      });

      setScanProgress(100);
      setScanSuccess(
        `Analysis complete for ${target.filename} at ${Math.round(
          confidenceThreshold * 100
        )}% threshold.`
      );
    } catch (err) {
      setScanError(
        err instanceof Error
          ? err.message
          : "Scan could not be completed by the detection backend."
      );
    } finally {
      setIsScanning(false);
    }
  };

  const handleRunScan = () => {
    if (!loadedImage) return;
    void runDetectionFor(loadedImage);
  };

  const handleResetWorkspace = () => {
    setLoadedImage(null);
    setScan(null);
    setSelectedSampleFile("");
    setSampleMessage(null);
    setUploadError(null);
    setScanError(null);
    setScanSuccess(null);
  };

  const handleInspectSample = async (filename: string) => {
    setPage("detect");
    setSelectedSampleFile(filename);
    window.scrollTo({ top: 0, behavior: "smooth" });
    const loaded = await handleLoadSample(filename);
    if (loaded) {
      const sample = samples.find((s) => s.filename === filename);
      if (!sample || sample.hasRecordedResult) {
        await runDetectionFor(loaded);
      }
    }
  };

  const handleClearSessionHistory = () => {
    setSessionRecords([]);
    saveSessionHistory([]);
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-[#062F2C] text-white">
      <UnderwaterBackdrop />
      {page !== "overview" && (
        <div className="relative z-20">
          <Navbar activePage={page} onNavigate={setPage} />
        </div>
      )}

      <main className="relative z-10 flex-1">
        {page === "overview" && (
          <OverviewPage
            onNavigate={setPage}
            onInspectSample={(f) => void handleInspectSample(f)}
            previewRecords={previewRecords}
            sessionCount={sessionRecords.length}
          />
        )}

        {page === "detect" && (
          <DetectionWorkspace
            samples={samples}
            modelDetails={modelDetails}
            confidenceThreshold={confidenceThreshold}
            onConfidenceThresholdChange={setConfidenceThreshold}
            deviceChoice={deviceChoice}
            onDeviceChoiceChange={setDeviceChoice}
            preprocessingMode={preprocessingMode}
            onPreprocessingModeChange={setPreprocessingMode}
            showContext={showContext}
            onShowContextChange={setShowContext}
            selectedSampleFile={selectedSampleFile}
            onSelectedSampleFileChange={setSelectedSampleFile}
            loadedImage={loadedImage}
            onFileUpload={(file) => void handleFileUpload(file)}
            onLoadSample={(filename) => void handleLoadSample(filename)}
            onRunScan={handleRunScan}
            onReset={handleResetWorkspace}
            isScanning={isScanning}
            scanStageLabel={scanStageLabel}
            scanProgress={scanProgress}
            uploadError={uploadError}
            sampleMessage={sampleMessage}
            scanError={scanError}
            scanSuccess={scanSuccess}
            scan={scan}
          />
        )}

        {page === "analytics" && (
          <AnalyticsDashboard
            previewRecords={previewRecords}
            sessionRecords={sessionRecords}
            onNavigate={setPage}
            onInspectSample={(f) => void handleInspectSample(f)}
          />
        )}

        {page === "history" && (
          <DetectionHistory
            previewRecords={previewRecords}
            sessionRecords={sessionRecords}
            onClearSessionHistory={handleClearSessionHistory}
            onInspectSample={(f) => void handleInspectSample(f)}
            onNavigate={setPage}
          />
        )}

        {page === "about" && <AboutPage modelInfo={modelInfo} />}
      </main>

      <Footer onNavigate={setPage} />
    </div>
  );
}

export default App;
