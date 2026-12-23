import { ArrowRight, ShieldCheck } from "lucide-react";
import { useRef } from "react";
import { HistoryRecord, PageName } from "../types";
import { SylvaHero } from "./SylvaHero";

interface OverviewPageProps {
  onNavigate: (page: PageName) => void;
  onInspectSample: (filename: string) => void;
  previewRecords: HistoryRecord[];
  sessionCount: number;
}

const PIPELINE_STEPS = [
  {
    num: "01",
    title: "Image validation & quality check",
    detail:
      "Uploads are verified by file signature, decoded in memory against 12 MB and 50 MP limits, and scored for brightness and sharpness.",
  },
  {
    num: "02",
    title: "YOLO object localization",
    detail:
      "The existing Python FathomNet YOLOv8x detector runs 640 px inference with 0.70 NMS IoU and returns real pixel bounding boxes and confidence scores.",
  },
  {
    num: "03",
    title: "Waste vs. context separation",
    detail:
      "Only the broad trash class increments waste totals. Marine animals, plants, shells, and ROV detections stay separate as visual context.",
  },
  {
    num: "04",
    title: "Human-verifiable reporting",
    detail:
      "Predictions below 50% are marked ochre for closer review. Each scan exports as annotated PNG, CSV, JSON, and Markdown.",
  },
];

export function OverviewPage({
  onNavigate,
  onInspectSample,
  previewRecords,
  sessionCount,
}: OverviewPageProps) {
  const belowHeroRef = useRef<HTMLDivElement>(null);
  const featured =
    previewRecords.find((r) => r.filename === "marine_trash_beach.jpg") ?? previewRecords[0];
  const totalPreviewWaste = previewRecords.reduce((sum, r) => sum + r.wasteCount, 0);

  const handleScrollBelow = () => {
    belowHeroRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="bg-transparent text-white">
      {/* Exact configured ThreeUI SylvaHero — Living Green */}
      <SylvaHero
        variant="living-green"
        headingFont="lexend"
        bodyFont="lexend"
        headingWeight="300"
        bodyWeight="300"
        primaryColor="#ffffff"
        headingSize={63}
        bodySize={16.5}
        headingLetterSpacing={-0.006}
        mode="aqualens"
        onNavigate={onNavigate}
        onInspectSample={onInspectSample}
        onScrollBelow={handleScrollBelow}
      />

      {/* Below-the-fold Underwater-Green editorial sections */}
      <div ref={belowHeroRef} className="border-t border-[#165e57] bg-[#083d38]/78 backdrop-blur-sm">
        {/* Key factual strip */}
        <section className="mx-auto grid max-w-[1380px] grid-cols-2 divide-y divide-white/10 px-5 sm:px-8 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          {[
            { value: "13", unit: "classes", label: "FathomNet YOLOv8x taxonomy" },
            {
              value: String(previewRecords.length || 6),
              unit: "recorded scans",
              label: "Verified benchmark outputs",
            },
            {
              value: String(totalPreviewWaste || 23),
              unit: "trash objects",
              label: "Found in recorded preview",
            },
            {
              value: String(sessionCount),
              unit: "session scans",
              label: "Run in this browser session",
            },
          ].map((metric) => (
            <div key={metric.label} className="px-4 py-8 first:pl-0 last:pr-0 lg:px-8">
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-3xl font-normal text-white tabular-nums">
                  {metric.value}
                </span>
                <span className="text-xs font-light text-[#a8e8d5]">{metric.unit}</span>
              </div>
              <p className="mt-1.5 text-xs font-light text-white/55">{metric.label}</p>
            </div>
          ))}
        </section>
      </div>

      {/* Field survey preview card (echoing SylvaHero's pale #e7f0d9 editorial cards) */}
      <section className="mx-auto max-w-[1380px] px-5 py-20 sm:px-8">
        <div className="grid items-stretch gap-10 lg:grid-cols-12">
          <div className="flex flex-col justify-between gap-6 lg:col-span-5">
            <div className="space-y-4">
              <p className="text-xs font-normal tracking-wide text-[#a8e8d5]">
                AQUALENS · Verified Sample Preview
              </p>
              <h2 className="font-display text-3xl font-light leading-tight text-white">
                Built for calm inspection, not guesswork
              </h2>
              <p className="text-sm font-light leading-relaxed text-white/70 sm:text-base">
                Every detection returned by the YOLO model preserves exact bounding boxes,
                confidence percentages, and image-quality cautions. Low-confidence predictions
                below 50% are marked clearly so human reviewers verify each finding.
              </p>
            </div>

            {featured && (
              <div className="space-y-5 border-t border-white/10 pt-6">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <div className="font-mono text-xl text-white tabular-nums">
                      {featured.wasteCount}
                    </div>
                    <div className="text-xs font-light text-white/55">Waste objects</div>
                  </div>
                  <div>
                    <div className="font-mono text-xl text-[#e2b66d] tabular-nums">
                      {featured.lowConfidenceCount}
                    </div>
                    <div className="text-xs font-light text-white/55">Low confidence</div>
                  </div>
                  <div>
                    <div className="font-mono text-xl text-[#e7f0d9] tabular-nums">
                      {featured.meanConfidence !== null
                        ? `${(featured.meanConfidence * 100).toFixed(1)}%`
                        : "—"}
                    </div>
                    <div className="text-xs font-light text-white/55">Mean score</div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onInspectSample(featured.filename)}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#e7f0d9] px-5 py-2 text-xs font-medium text-[#062f2c] transition-colors hover:bg-white cursor-pointer"
                  >
                    Start Detection on Sample
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate("analytics")}
                    className="text-xs font-light text-white/70 underline-offset-4 hover:text-white hover:underline cursor-pointer"
                  >
                    Explore Analytics
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-lg bg-[#e7f0d9] p-4 text-[#062f2c]">
              <div className="mb-3 flex items-center justify-between text-xs text-[#2d5d56]">
                <span>Field Sample 01 · Marine Debris</span>
                <span className="font-mono">1280 × 849 px</span>
              </div>
              <div className="overflow-hidden rounded-md bg-[#062f2c]">
                <img
                  src="/samples/marine_trash_beach.jpg"
                  alt="Beach strewn with visible plastic marine debris from Wikimedia Commons"
                  referrerPolicy="no-referrer"
                  className="h-full max-h-[360px] w-full object-cover"
                />
              </div>
              <p className="mt-3 text-xs text-[#2d5d56]">
                Source: Susan White / U.S. Fish &amp; Wildlife Service (CC BY 2.0) · Recorded
                FathomNet YOLOv8x output
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pipeline workflow */}
      <section className="border-y border-[#165e57] bg-[#073531]/72 backdrop-blur-sm">
        <div className="mx-auto max-w-[1380px] px-5 py-16 sm:px-8">
          <div className="max-w-xl space-y-2 pb-10">
            <p className="text-xs font-normal tracking-wide text-[#a8e8d5]">Workflow</p>
            <h2 className="font-display text-2xl font-light text-white sm:text-3xl">
              From photograph to verifiable evidence
            </h2>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {PIPELINE_STEPS.map((step) => (
              <div key={step.num} className="space-y-2.5 border-t border-white/12 pt-5">
                <div className="font-mono text-xs text-[#a8e8d5] tabular-nums">{step.num}</div>
                <h3 className="font-display text-base font-normal text-white">{step.title}</h3>
                <p className="text-sm font-light leading-relaxed text-white/65">{step.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Responsible note */}
      <section className="mx-auto max-w-[1380px] px-5 py-16 sm:px-8">
        <div className="flex flex-col gap-6 rounded-lg border border-[#165e57] bg-[#083d38]/82 p-7 backdrop-blur-sm lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#a8e8d5]" aria-hidden="true" />
            <div className="space-y-1.5">
              <h3 className="font-display text-base font-normal text-white">
                Honest about scope and data origin
              </h3>
              <p className="max-w-[70ch] text-xs font-light leading-relaxed text-white/65 sm:text-sm">
                Verified benchmark outputs from recorded FathomNet runs are explicitly separated
                from live session scans. No random or placeholder detections are generated when
                the Python YOLO backend is unavailable.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("about")}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-md border border-white/20 px-4 py-2 text-xs font-normal text-white transition-colors hover:bg-white/10 cursor-pointer"
          >
            Read about AQUALENS
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
