import express from "express";
import fs from "node:fs";
import path from "node:path";

const PORT = Number(process.env.PORT || 3000);
const HOST = "0.0.0.0";
const ROOT = process.cwd();
const isProd = process.env.NODE_ENV === "production";

const MODEL_NAME_FILE = "trash_mbari_09072023_640imgsz_50epochs_yolov8.pt";
const MODEL_URL = "https://huggingface.co/FathomNet/trash-detector";

const MODEL_DETAILS = {
  name: "FathomNet Marine Trash Detector",
  checkpoint: MODEL_NAME_FILE,
  architecture: "Ultralytics YOLOv8x object detector",
  source: MODEL_URL,
  license: "CC BY 4.0 (model card)",
  inference_image_size: 640,
  nms_iou_threshold: 0.7,
  max_detections: 300,
  low_confidence_threshold: 0.5,
};

const MODEL_CLASSES = [
  "trash",
  "eel",
  "rov",
  "starfish",
  "fish",
  "crab",
  "plant",
  "animal_misc",
  "shells",
  "bird",
  "shark",
  "jellyfish",
  "ray",
];

const MODEL_NAMES_MAP: Record<number, string> = Object.fromEntries(
  MODEL_CLASSES.map((name, idx) => [idx, name])
);

const SAMPLES = [
  {
    label: "Beach strewn with plastic debris",
    filename: "marine_trash_beach.jpg",
    group: "primary",
  },
  {
    label: "Beach with multiple visible waste items",
    filename: "multiple_waste_beach.jpg",
    group: "primary",
  },
  {
    label: "Ocean without clearly visible trash",
    filename: "ocean_no_visible_trash.jpg",
    group: "primary",
  },
  {
    label: "Coral reef scene",
    filename: "coral_reef_clean.jpg",
    group: "primary",
  },
  {
    label: "Reef fish without visible waste",
    filename: "marine_fish.jpg",
    group: "primary",
  },
  {
    label: "Blurry beach debris (robustness test)",
    filename: "blurry_marine_trash.jpg",
    group: "robustness",
  },
  {
    label: "Low-light beach debris (robustness test)",
    filename: "low_light_waste.jpg",
    group: "robustness",
  },
];

interface RecordedDetection {
  class_id: number;
  label: string;
  confidence: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  counted_as_waste: boolean;
}

interface RecordedResultFile {
  generated_utc: string;
  runtime: {
    selected_device: string;
    fallback_reason: string | null;
    inference_ms: number;
  };
  image: {
    filename: string;
    source_url?: string;
    processed_size: [number, number];
  };
  detections: RecordedDetection[];
}

const recordedResults = new Map<string, RecordedResultFile>();
const resultsDir = path.join(ROOT, "server", "data", "results");
if (fs.existsSync(resultsDir)) {
  for (const entry of fs.readdirSync(resultsDir)) {
    if (!entry.endsWith(".json")) continue;
    try {
      const parsed = JSON.parse(
        fs.readFileSync(path.join(resultsDir, entry), "utf-8")
      ) as RecordedResultFile;
      if (parsed?.image?.filename) {
        recordedResults.set(parsed.image.filename, parsed);
      }
    } catch (error) {
      console.warn(`Failed to read recorded result ${entry}:`, error);
    }
  }
}

let evaluationSummary: Record<string, unknown> | null = null;
const evalPath = path.join(ROOT, "server", "data", "labelled_evaluation.json");
if (fs.existsSync(evalPath)) {
  try {
    const raw = JSON.parse(fs.readFileSync(evalPath, "utf-8"));
    evaluationSummary = {
      generated_utc: raw.generated_utc,
      model: raw.model,
      device: raw.device,
      confidence_threshold: raw.confidence_threshold,
      nms_iou_threshold: raw.nms_iou_threshold,
      match_iou_threshold: raw.match_iou_threshold,
      sample_limitations: raw.sample_limitations,
      totals: raw.totals,
      micro_precision: raw.micro_precision,
      micro_recall: raw.micro_recall,
    };
  } catch (error) {
    console.warn("Failed to load labelled evaluation summary:", error);
  }
}

function getCpuThreads(): number {
  const parsed = Number.parseInt(process.env.AQUALENS_CPU_THREADS || "2", 10);
  if (Number.isNaN(parsed)) return 2;
  return Math.min(32, Math.max(1, parsed));
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  // Serve sample photographs directly in dev and prod.
  const samplesPublicDir = path.join(ROOT, "public", "samples");
  if (fs.existsSync(samplesPublicDir)) {
    app.use("/samples", express.static(samplesPublicDir));
  }

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      nodeVersion: process.version,
      pytorchAvailable: false,
      cudaAvailable: false,
      runtimeMode: "node-recorded-evidence",
      cpuThreads: getCpuThreads(),
      recordedCases: recordedResults.size,
    });
  });

  app.get("/api/model", (_req, res) => {
    res.json({
      model: MODEL_DETAILS,
      classes: MODEL_CLASSES,
      checkpointPresent: false,
      checkpointNote:
        "PyTorch/Ultralytics YOLOv8x checkpoint is not installed in this Node.js runtime. Bundled sample images with verified recorded outputs replay real FathomNet inference results; no detections are fabricated.",
      evaluation: evaluationSummary,
    });
  });

  app.get("/api/samples", (_req, res) => {
    res.json(
      SAMPLES.map((sample) => ({
        ...sample,
        url: `/samples/${sample.filename}`,
        hasRecordedResult: recordedResults.has(sample.filename),
      }))
    );
  });

  app.get("/api/preview-records", (_req, res) => {
    const records = Array.from(recordedResults.values()).map((entry, idx) => {
      const waste = entry.detections.filter((d) => d.label === "trash");
      const nonWaste = entry.detections.filter((d) => d.label !== "trash");
      const sampleMeta = SAMPLES.find((s) => s.filename === entry.image.filename);
      const meanConfidence =
        waste.length > 0
          ? waste.reduce((acc, d) => acc + d.confidence, 0) / waste.length
          : null;
      const lowConfidenceCount = waste.filter((d) => d.confidence < 0.5).length;
      const categoryCounts = entry.detections.reduce<Record<string, number>>((acc, d) => {
        acc[d.label] = (acc[d.label] || 0) + 1;
        return acc;
      }, {});

      return {
        id: `recorded-${idx + 1}-${entry.image.filename}`,
        filename: entry.image.filename,
        title: sampleMeta?.label ?? entry.image.filename,
        thumbnailUrl: `/samples/${entry.image.filename}`,
        detectedAtUtc: entry.generated_utc,
        origin: "recorded-preview" as const,
        confidenceThreshold: 0.25,
        selectedDevice: `${entry.runtime.selected_device} (recorded FathomNet run)`,
        inferenceMs: entry.runtime.inference_ms,
        processedSize: entry.image.processed_size,
        wasteCount: waste.length,
        contextCount: nonWaste.length,
        lowConfidenceCount,
        meanConfidence,
        categoryCounts,
        sourceUrl: entry.image.source_url,
        detections: entry.detections,
        qualityWarnings:
          (entry.image as { quality_heuristics?: { warnings?: string[] } }).quality_heuristics
            ?.warnings ?? [],
        qualityMetrics:
          (entry.image as { quality_heuristics?: { brightness?: number; blur_score?: number } })
            .quality_heuristics ?? null,
      };
    });

    records.sort((a, b) => a.filename.localeCompare(b.filename));
    res.json(records);
  });

  app.post("/api/scan", (req, res) => {
    const filename =
      typeof req.body?.filename === "string" ? path.basename(req.body.filename) : "";
    const thresholdRaw = Number(req.body?.confidenceThreshold ?? 0.25);
    const preprocessingMode =
      typeof req.body?.preprocessingMode === "string"
        ? req.body.preprocessingMode
        : "Original RGB";

    if (Number.isNaN(thresholdRaw) || thresholdRaw < 0.05 || thresholdRaw > 0.95) {
      return res.status(400).json({
        error: "confidence_threshold must be between 0.05 and 0.95 inclusive",
      });
    }

    const recorded = recordedResults.get(filename);
    if (!recorded) {
      return res.status(422).json({
        error:
          "Live PyTorch/Ultralytics FathomNet inference is unavailable in this Node.js runtime, and no recorded FathomNet run exists for this image. Choose one of the bundled samples with verified recorded detections — AQUALENS does not fabricate detections.",
      });
    }

    const wasteDetections = [];
    const nonWasteDetections = [];

    for (const det of recorded.detections) {
      if (det.confidence < thresholdRaw) continue;
      const mapped = {
        class_id: det.class_id,
        label: det.label,
        confidence: det.confidence,
        xyxy: [det.x1, det.y1, det.x2, det.y2] as [number, number, number, number],
        is_low_confidence: det.confidence < 0.5,
      };
      if (det.label === "trash") {
        wasteDetections.push(mapped);
      } else {
        nonWasteDetections.push(mapped);
      }
    }

    return res.json({
      waste_detections: wasteDetections,
      non_waste_detections: nonWasteDetections,
      selected_device: `${recorded.runtime.selected_device} (recorded FathomNet run)`,
      fallback_reason:
        preprocessingMode === "Low-light CLAHE (experimental)"
          ? "CLAHE contrast preview is applied visually to the image; detections are replayed from the verified Original RGB FathomNet run because live PyTorch inference is unavailable in Node.js."
          : recorded.runtime.fallback_reason,
      inference_ms: recorded.runtime.inference_ms,
      recorded_at_utc: recorded.generated_utc,
      source_url: recorded.image.source_url,
      model_names: MODEL_NAMES_MAP,
    });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true, host: HOST, port: PORT, allowedHosts: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(ROOT, "dist");
    app.use(express.static(distDir));
    app.get(/.*/, (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`AQUALENS running at http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start AQUALENS server:", err);
  process.exit(1);
});
