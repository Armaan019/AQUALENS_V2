import { ExternalLink } from "lucide-react";
import { ModelApiResponse } from "../types";

interface AboutPageProps {
  modelInfo: ModelApiResponse | null;
}

const ARCHITECTURE_LAYERS = [
  {
    step: "01",
    title: "Input & validation layer",
    description:
      "Byte-signature verification for JPEG, PNG, and WEBP inputs up to 12 MB and 50 MP, EXIF orientation correction, and transparent brightness / Laplacian sharpness heuristics.",
  },
  {
    step: "02",
    title: "Detection backend (Python YOLO)",
    description:
      "Modular REST adapter connects directly to the existing Python Streamlit / FastAPI backend hosting the FathomNet YOLOv8x checkpoint (640 px input, 0.70 NMS IoU, CPU fallback).",
  },
  {
    step: "03",
    title: "Waste & context separation",
    description:
      "Only the broad trash class increments waste counts. Marine wildlife (fish, jellyfish, sharks, starfish, rays, crabs) and ROV objects stay separated as context.",
  },
  {
    step: "04",
    title: "Reporting & human review",
    description:
      "Confidence scores below 50% are flagged amber. Every observation report states scope and limitations explicitly and exports to PNG, CSV, JSON, and Markdown.",
  },
];

const INTEGRATION_CONTRACT = `// src/services/detectionService.ts — backend adapter contract
POST /api/scan
Content-Type: application/json

Request:
{
  "filename": "marine_trash_beach.jpg",
  "confidenceThreshold": 0.25,
  "requestedDevice": "auto",
  "preprocessingMode": "Original RGB"
}

Response:
{
  "waste_detections": [{ "class_id": 0, "label": "trash", "confidence": 0.87, "xyxy": [...] }],
  "non_waste_detections": [],
  "selected_device": "cuda | cpu",
  "inference_ms": 91.2,
  "fallback_reason": null
}`;

const FUTURE_ROADMAP = [
  {
    phase: "Phase 1",
    title: "Material-specific waste taxonomy",
    detail:
      "Extend beyond the broad trash class to classify plastic bottles, bags, nets, metal cans, and foam once representative marine datasets are curated and validated.",
  },
  {
    phase: "Phase 2",
    title: "Temporal shoreline monitoring",
    detail:
      "Link repeated field photographs by GPS coordinates and timestamp to measure visible debris accumulation trends across monsoon and tidal cycles.",
  },
  {
    phase: "Phase 3",
    title: "Edge & UAV deployment",
    detail:
      "Distill lightweight quantized YOLO weights for portable field laptops, coastal survey drones, and river-mouth monitoring cameras.",
  },
  {
    phase: "Phase 4",
    title: "Live Python API bridge",
    detail:
      "Swap the VITE_BACKEND_URL environment variable to connect this React dashboard directly to a hosted Python FastAPI / Streamlit inference service.",
  },
];

export function AboutPage({ modelInfo }: AboutPageProps) {
  const model = modelInfo?.model;
  const classes = modelInfo?.classes ?? [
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

  return (
    <div className="page-enter mx-auto max-w-[1380px] space-y-20 px-5 py-10 sm:px-8">
      {/* Intro & problem statement */}
      <section className="grid items-stretch gap-10 lg:grid-cols-12">
        <div className="flex flex-col justify-center space-y-5 lg:col-span-6">
          <p className="text-xs font-medium tracking-wide text-[#e7f0d9]">
            About AQUALENS
          </p>
          <h1 className="font-display text-3xl font-light leading-tight text-[#ffffff] sm:text-4xl">
            Accelerating marine debris screening without sacrificing honesty
          </h1>
          <p className="text-sm leading-relaxed text-[#d7ede1] sm:text-base">
            Manual inspection of coastal, river, and underwater survey imagery takes substantial
            researcher and volunteer time. AQUALENS pairs an existing Python-based YOLOv8x object
            detector with a calm, transparent monitoring interface so teams can review visible
            waste candidates quickly and verify every bounding box.
          </p>

          <div className="grid gap-4 border-t border-[#165e57] pt-5 sm:grid-cols-2">
            <div>
              <h2 className="font-display text-sm font-semibold text-[#ffffff]">
                Project objectives
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#a8d4cb]">
                Locate visible waste candidates, separate marine wildlife from trash counts, flag
                low-confidence predictions, and export reproducible evidence packages.
              </p>
            </div>
            <div>
              <h2 className="font-display text-sm font-semibold text-[#ffffff]">
                Environmental impact
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#a8d4cb]">
                Supports UN SDG 14 (Life Below Water) by streamlining visual triage for coastal
                cleanup teams, student researchers, and conservation monitoring programs.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="h-full overflow-hidden rounded-lg border border-[#165e57] bg-[#083d38]">
            <img
              src="/landing-pages/inner-green-assets/card-ethos.jpg"
              alt="Cushion of moss grown over lichen-crusted stones"
              referrerPolicy="no-referrer"
              className="h-full min-h-[300px] w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* How the AI system works */}
      <section className="space-y-8 border-t border-[#165e57] pt-14">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-medium tracking-wide text-[#39c6b0]">
            System Architecture
          </p>
          <h2 className="font-display text-2xl font-light text-[#ffffff] sm:text-3xl">
            Clean separation between UI and Python AI inference
          </h2>
          <p className="text-sm text-[#a8d4cb]">
            Detection calls live inside an isolated service adapter, allowing this frontend to
            operate beside your Python Streamlit backend or migrate smoothly back into Streamlit
            components without touching the model code.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {ARCHITECTURE_LAYERS.map((layer) => (
            <div key={layer.step} className="space-y-2.5 border-t border-[#165e57] pt-4">
              <div className="font-mono text-xs text-[#a8e8d5] tabular-nums">{layer.step}</div>
              <h3 className="font-display text-sm font-semibold text-[#ffffff]">
                {layer.title}
              </h3>
              <p className="text-xs leading-relaxed text-[#a8d4cb]">{layer.description}</p>
            </div>
          ))}
        </div>

        <div className="grid items-stretch gap-8 pt-4 lg:grid-cols-12">
          <div className="overflow-hidden rounded-lg border border-[#165e57] bg-[#073531] lg:col-span-7">
            <div className="flex items-center justify-between border-b border-[#165e57] px-4 py-2.5 text-xs text-[#a8d4cb]">
              <span className="font-medium text-[#ffffff]">Backend Integration Contract</span>
              <span className="font-mono text-[11px] text-[#73b0a6]">JSON over HTTP</span>
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-[12px] leading-relaxed text-[#e7f0d9]">
              {INTEGRATION_CONTRACT}
            </pre>
          </div>

          <div className="relative overflow-hidden rounded-lg border border-[#165e57] bg-[#083d38] lg:col-span-5">
            <img
              src="/landing-pages/inner-green-assets/card-ecostove.jpg"
              alt="Moss-covered boulders in a misty grove"
              referrerPolicy="no-referrer"
              className="h-full min-h-[260px] w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#052623]/90 via-[#052623]/30 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 p-5 text-xs text-[#e7f0d9]">
              <div className="font-semibold text-[#ffffff]">
                {model?.name ?? "FathomNet Marine Trash Detector"}
              </div>
              <div className="mt-1 font-mono text-[11px] text-[#a8d4cb]">
                {model?.architecture ?? "Ultralytics YOLOv8x"} · 640 px · NMS IoU 0.70 ·{" "}
                {model?.license ?? "CC BY 4.0"}
              </div>
              <a
                href={model?.source ?? "https://huggingface.co/FathomNet/trash-detector"}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-1 font-medium text-[#a8e8d5] hover:text-[#e7f0d9]"
              >
                Official model card
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Supported model classes + recorded evaluation summary */}
        <div className="grid gap-8 border-t border-[#165e57] pt-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <h3 className="font-display text-sm font-semibold text-[#ffffff]">
              Supported detector classes (13 total)
            </h3>
            <p className="text-xs text-[#a8d4cb]">
              Waste class:{" "}
              <span className="font-mono text-[#dc8776]">trash</span>
              <span className="mx-2 text-[#165e57]" aria-hidden="true">·</span>
              Context classes:{" "}
              <span className="font-mono text-[#d7ede1]">
                {classes.filter((c) => c !== "trash").join(", ")}
              </span>
            </p>
          </div>

          {modelInfo?.evaluation && (
            <div className="space-y-2 lg:col-span-5">
              <h3 className="font-display text-sm font-semibold text-[#ffffff]">
                Recorded 4-image TACO evaluation check
              </h3>
              <p className="font-mono text-xs text-[#d7ede1] tabular-nums">
                Precision {modelInfo.evaluation.micro_precision.toFixed(4)} · Recall{" "}
                {modelInfo.evaluation.micro_recall.toFixed(4)} · TP{" "}
                {modelInfo.evaluation.totals.tp} / FP {modelInfo.evaluation.totals.fp} / FN{" "}
                {modelInfo.evaluation.totals.fn}
              </p>
              <p className="text-[11px] leading-relaxed text-[#73b0a6]">
                Tiny non-representative subset; TACO overlaps model training sources and cannot
                measure independent real-world generalization.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Responsible AI & limitations */}
      <section className="space-y-6 border-t border-[#165e57] pt-14">
        <h2 className="font-display text-2xl font-light text-[#ffffff]">
          Responsible AI &amp; known limitations
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          {[
            [
              "Broad waste classification",
              "The FathomNet model outputs a single broad trash label. It does not reliably separate PET bottles, bags, foam, or fishing gear by material polymer.",
            ],
            [
              "No invisible contamination claims",
              "Ordinary RGB photographs cannot measure microplastics, dissolved chemicals, heavy metals, or water-body-wide pollution density. A zero-detection scan does not prove clean water.",
            ],
            [
              "Human verification required",
              "Underwater tint, blur, low light, and wildlife mimicry can trigger false positives or missed debris. Confidence scores are not accuracy guarantees and require human review.",
            ],
          ].map(([title, body]) => (
            <div key={title} className="space-y-2 rounded-lg border border-[#165e57] bg-[#083d38] p-5">
              <h3 className="font-display text-sm font-semibold text-[#ffffff]">{title}</h3>
              <p className="text-xs leading-relaxed text-[#a8d4cb]">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Future scope */}
      <section className="space-y-6 border-t border-[#165e57] pt-14">
        <h2 className="font-display text-2xl font-light text-[#ffffff]">Future scope</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FUTURE_ROADMAP.map((item) => (
            <div key={item.phase} className="space-y-2 border-t border-[#165e57] pt-4">
              <div className="font-mono text-xs text-[#39c6b0]">{item.phase}</div>
              <h3 className="font-display text-sm font-semibold text-[#ffffff]">{item.title}</h3>
              <p className="text-xs leading-relaxed text-[#a8d4cb]">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
