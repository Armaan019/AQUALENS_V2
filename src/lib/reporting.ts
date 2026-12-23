import {
  Detection,
  DetectionRecord,
  ExportPayload,
  ImageMetadata,
  ImageQuality,
  LOW_CONFIDENCE_THRESHOLD,
  ModelDetails,
  RuntimeDetails,
  ScanState,
} from "../types";

export const EXPORT_FIELDS: (keyof DetectionRecord)[] = [
  "object_id",
  "class_id",
  "label",
  "confidence",
  "confidence_percent",
  "low_confidence",
  "x1",
  "y1",
  "x2",
  "y2",
  "location",
  "counted_as_waste",
];

function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function describeLocation(
  xyxy: [number, number, number, number],
  imageSize: [number, number]
): string {
  const [x1, y1, x2, y2] = xyxy;
  const xRatio = (x1 + x2) / 2 / imageSize[0];
  const yRatio = (y1 + y2) / 2 / imageSize[1];
  const horizontal = xRatio < 1 / 3 ? "left" : xRatio < 2 / 3 ? "center" : "right";
  const vertical = yRatio < 1 / 3 ? "upper" : yRatio < 2 / 3 ? "middle" : "lower";
  if (horizontal === "center" && vertical === "middle") return "center";
  if (horizontal === "center") return `${vertical} center`;
  if (vertical === "middle") return `middle ${horizontal}`;
  return `${vertical} ${horizontal}`;
}

export function detectionRecords(
  wasteDetections: Detection[],
  nonWasteDetections: Detection[],
  imageSize: [number, number]
): DetectionRecord[] {
  const records: DetectionRecord[] = [];
  const groups: Array<[boolean, Detection[]]> = [
    [true, wasteDetections],
    [false, nonWasteDetections],
  ];
  for (const [isWaste, detections] of groups) {
    for (const detection of detections) {
      const [x1, y1, x2, y2] = detection.xyxy.map((v) => roundTo(v, 2));
      records.push({
        object_id: records.length + 1,
        class_id: detection.class_id,
        label: detection.label,
        confidence: roundTo(detection.confidence, 6),
        confidence_percent: roundTo(detection.confidence * 100, 2),
        low_confidence: detection.confidence < LOW_CONFIDENCE_THRESHOLD,
        x1,
        y1,
        x2,
        y2,
        location: describeLocation(detection.xyxy, imageSize),
        counted_as_waste: isWaste,
      });
    }
  }
  return records;
}

function escapeCsvCell(value: unknown): string {
  const text = String(value);
  if (text.includes(",") || text.includes('"') || text.includes("\n")) {
    return `"${text.replaceAll('"', '""')}"`;
  }
  return text;
}

export function recordsToCsv(records: DetectionRecord[]): string {
  const lines = [EXPORT_FIELDS.join(",")];
  for (const row of records) {
    lines.push(EXPORT_FIELDS.map((field) => escapeCsvCell(row[field])).join(","));
  }
  return lines.join("\n") + "\n";
}

export function buildExportPayload(
  wasteDetections: Detection[],
  nonWasteDetections: Detection[],
  imageMetadata: ImageMetadata,
  confidenceThreshold: number,
  modelDetails: ModelDetails,
  runtimeDetails: RuntimeDetails
): ExportPayload {
  const records = detectionRecords(
    wasteDetections,
    nonWasteDetections,
    imageMetadata.processed_size
  );
  return {
    schema_version: "1.0",
    project: "AQUALENS — AI Marine Waste Detection and Monitoring System",
    generated_utc: new Date().toISOString(),
    model: modelDetails,
    runtime: runtimeDetails,
    image: imageMetadata,
    parameters: {
      confidence_threshold: confidenceThreshold,
      image_size: 640,
    },
    counts: {
      waste: wasteDetections.length,
      non_waste_context: nonWasteDetections.length,
      all_model_detections: records.length,
      low_confidence_waste: wasteDetections.filter(
        (item) => item.confidence < LOW_CONFIDENCE_THRESHOLD
      ).length,
    },
    detections: records,
    limitations: [
      "The trash class is broad; detections are not material-specific.",
      "A no-detection result does not prove an environment is free of waste.",
      "Human verification is required before cleanup or research use.",
    ],
  };
}

export function generateEnvironmentalReport(
  wasteDetections: Detection[],
  nonWasteDetections: Detection[],
  imageSize: [number, number],
  confidenceThreshold: number,
  quality?: ImageQuality | null
): string {
  const count = wasteDetections.length;
  const thresholdPercent = `${Math.round(confidenceThreshold * 100)}%`;
  let observation: string;
  let interpretation: string;
  let actions: string;

  if (count === 0) {
    observation = `No trash-class objects crossed the selected ${thresholdPercent} confidence threshold in this ${imageSize[0]} × ${imageSize[1]} image.`;
    interpretation =
      "This does not prove that the location is free of waste. Small, obscured, blurry, dark, unfamiliar, or below-threshold objects may not be detected.";
    actions =
      "Review the original image and try a sharper, well-lit close view. For monitoring, use repeated images from documented locations and have a person verify any findings.";
  } else {
    observation = `AQUALENS identified ${count} visible object(s) assigned to the detector's broad **trash** class at or above the selected ${thresholdPercent} confidence threshold.`;
    const objectLines = wasteDetections.map((detection, idx) => {
      const location = describeLocation(detection.xyxy, imageSize);
      const lowMarker =
        detection.confidence < LOW_CONFIDENCE_THRESHOLD ? " · **low confidence**" : "";
      return `${idx + 1}. **${location}** — ${Math.round(
        detection.confidence * 100
      )}% model confidence${lowMarker}.`;
    });
    observation += "\n\n" + objectLines.join("\n");
    const confs = wasteDetections.map((item) => item.confidence);
    const low = Math.round(Math.min(...confs) * 100);
    const high = Math.round(Math.max(...confs) * 100);
    interpretation = `The returned confidence scores range from **${low}%–${high}%**. These scores are detector confidence, not pollution severity or classification accuracy. Review each box before using the observation for cleanup or research.`;
    actions =
      "If a person confirms the marked objects are waste, record the location and use safe, locally appropriate cleanup practices. Repeat imaging at documented locations for monitoring.";
  }

  const sections = [
    "## Environmental observation",
    observation,
    "### Interpretation",
    interpretation,
    "### Suggested action",
    actions,
    "### Scope",
    "AQUALENS detects visible objects assigned to the model's broad **trash** class. It does not identify material types, microplastics, chemical contamination, or the condition of an entire water body from one photograph.",
  ];

  if (nonWasteDetections.length > 0) {
    sections.push(
      `**Model context:** ${nonWasteDetections.length} non-trash detection(s) were kept separate and were not counted as waste.`
    );
  }
  const lowConfidenceCount = wasteDetections.filter(
    (item) => item.confidence < LOW_CONFIDENCE_THRESHOLD
  ).length;
  if (lowConfidenceCount > 0) {
    sections.push(
      `**Low-confidence warning:** ${lowConfidenceCount} waste prediction(s) score below 50%. Review these boxes especially carefully; they are not confirmed waste.`
    );
  }
  if (quality && quality.warnings.length > 0) {
    sections.push("**Image-quality caution:** " + quality.warnings.join(" "));
  }
  return sections.join("\n\n");
}

export function summaryText(scan: ScanState, modelDetails: ModelDetails): string {
  const result = scan.result;
  return (
    "# AQUALENS scan summary\n\n" +
    `- Image: ${scan.metadata.filename}\n` +
    `- Model: ${modelDetails.name} (${modelDetails.checkpoint})\n` +
    `- Confidence threshold: ${Math.round(scan.threshold * 100)}%\n` +
    `- Preprocessing: ${scan.metadata.preprocessing_mode ?? "Original RGB"}\n` +
    `- Execution device: ${result.selected_device}\n` +
    `- Inference time: ${result.inference_ms.toFixed(1)} ms\n` +
    `- Waste objects: ${result.waste_detections.length}\n` +
    `- Non-waste context detections: ${result.non_waste_detections.length}\n\n` +
    `${scan.report}\n`
  );
}
