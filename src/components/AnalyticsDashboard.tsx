import { ArrowRight, BarChart3 } from "lucide-react";
import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { describeLocation } from "../lib/reporting";
import { HistoryRecord, LOW_CONFIDENCE_THRESHOLD, PageName } from "../types";

interface AnalyticsDashboardProps {
  previewRecords: HistoryRecord[];
  sessionRecords: HistoryRecord[];
  onNavigate: (page: PageName) => void;
  onInspectSample: (filename: string) => void;
}

const REGION_COLORS = [
  "#e7f0d9",
  "#a8e8d5",
  "#39c6b0",
  "#39c6b0",
  "#26a69a",
  "#148f85",
  "#087f78",
  "#0c6660",
  "#0b524d",
];

function shortSceneName(filename: string): string {
  return filename
    .replace(/\.(jpg|jpeg|png|webp)$/i, "")
    .replaceAll("_", " ")
    .replace("marine trash beach", "Trash beach")
    .replace("multiple waste beach", "Multiple waste")
    .replace("ocean no visible trash", "Open ocean")
    .replace("blurry marine trash", "Blurry debris")
    .replace("low light waste", "Low-light")
    .replace("marine fish", "Reef fish");
}

function formatDate(utc: string): string {
  try {
    return new Date(utc).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return utc;
  }
}

export function AnalyticsDashboard({
  previewRecords,
  sessionRecords,
  onNavigate,
  onInspectSample,
}: AnalyticsDashboardProps) {
  const [sourceMode, setSourceMode] = useState<"preview" | "session" | "combined">(
    sessionRecords.length > 0 ? "combined" : "preview"
  );

  const activeRecords = useMemo(() => {
    if (sourceMode === "preview") return previewRecords;
    if (sourceMode === "session") return sessionRecords;
    return [...sessionRecords, ...previewRecords];
  }, [sourceMode, previewRecords, sessionRecords]);

  const stats = useMemo(() => {
    const totalImages = activeRecords.length;
    let totalWaste = 0;
    let totalContext = 0;
    let lowConfWaste = 0;
    const wasteConfValues: number[] = [];

    const categoryMap = new Map<string, number>();
    const regionMap = new Map<string, number>();

    for (const rec of activeRecords) {
      totalWaste += rec.wasteCount;
      totalContext += rec.contextCount;
      lowConfWaste += rec.lowConfidenceCount;

      for (const det of rec.detections) {
        categoryMap.set(det.label, (categoryMap.get(det.label) ?? 0) + 1);
        if (det.label === "trash") {
          wasteConfValues.push(det.confidence * 100);
          const loc =
            det.location ??
            describeLocation([det.x1, det.y1, det.x2, det.y2], rec.processedSize);
          regionMap.set(loc, (regionMap.get(loc) ?? 0) + 1);
        }
      }
    }

    const meanConf =
      wasteConfValues.length > 0
        ? wasteConfValues.reduce((sum, v) => sum + v, 0) / wasteConfValues.length
        : null;

    const histogramData = Array.from({ length: 10 }, (_, idx) => {
      const start = idx * 10;
      const end = start + 10;
      const count = wasteConfValues.filter((val) =>
        idx === 9 ? val >= start && val <= end : val >= start && val < end
      ).length;
      return {
        bin: `${start}–${end}%`,
        count,
        isLow: start < LOW_CONFIDENCE_THRESHOLD * 100,
      };
    });

    const perSceneData = activeRecords.map((rec) => ({
      name: shortSceneName(rec.filename),
      waste: rec.wasteCount,
      context: rec.contextCount,
    }));

    const categoryData = Array.from(categoryMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    const regionData = Array.from(regionMap.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    return {
      totalImages,
      totalWaste,
      totalContext,
      lowConfWaste,
      meanConf,
      histogramData,
      perSceneData,
      categoryData,
      regionData,
    };
  }, [activeRecords]);

  const tooltipStyle = {
    backgroundColor: "#073531",
    border: "1px solid #165e57",
    borderRadius: "8px",
    color: "#ffffff",
    fontSize: "12px",
  };

  return (
    <div className="page-enter mx-auto max-w-[1380px] px-5 py-10 sm:px-8">
      {/* Header + dataset source toggle */}
      <div className="mb-8 flex flex-col gap-4 border-b border-[#165e57] pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-2xl font-light text-[#ffffff] sm:text-3xl">
            Analytics Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#a8d4cb]">
            Aggregate detection counts, confidence distributions, and spatial patterns across
            inspected images.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Analytics dataset source"
          className="inline-flex w-fit items-center gap-1 rounded-md border border-[#165e57] bg-[#073531] p-1"
        >
          {(
            [
              ["preview", `Recorded preview (${previewRecords.length})`],
              ["session", `Session scans (${sessionRecords.length})`],
              ["combined", "Combined"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={sourceMode === id}
              onClick={() => setSourceMode(id)}
              className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                sourceMode === id
                  ? "bg-[#0c504a] text-[#a8e8d5]"
                  : "text-[#a8d4cb] hover:text-[#ffffff]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Explicit data origin disclosure */}
      {sourceMode !== "session" && (
        <div className="mb-6 rounded-lg border border-[#1e746c] bg-[#083d38] px-4 py-3 text-xs leading-relaxed text-[#d7ede1]">
          <strong className="font-semibold text-[#ffffff]">Design preview note:</strong>{" "}
          Recorded preview records come directly from verified FathomNet YOLOv8x runs saved in{" "}
          <span className="font-mono text-[#e7f0d9]">evidence/results/</span>. They are clearly
          separated from live session scans you run in the Detection Workspace.
        </div>
      )}

      {/* Empty state if session has no scans yet */}
      {activeRecords.length === 0 ? (
        <div className="flex min-h-[360px] flex-col items-center justify-center rounded-lg border border-[#165e57] bg-[#083d38] p-8 text-center">
          <BarChart3 className="mb-3 h-7 w-7 text-[#a8e8d5]" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold text-[#ffffff]">
            No session scans recorded yet
          </h2>
          <p className="mt-2 max-w-md text-sm text-[#a8d4cb]">
            Run a scan inside the Detection Workspace to populate live session analytics, or switch
            to Recorded preview to explore verified benchmark outputs.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate("detect")}
              className="rounded-md bg-[#a8e8d5] px-4 py-2 text-xs font-semibold text-[#062f2c] hover:bg-[#e7f0d9] cursor-pointer"
            >
              Go to Detection Workspace
            </button>
            <button
              type="button"
              onClick={() => setSourceMode("preview")}
              className="rounded-md border border-[#1e746c] px-4 py-2 text-xs font-medium text-[#ffffff] hover:border-[#a8e8d5]/70 cursor-pointer"
            >
              View recorded preview
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* 4-column KPI strip */}
          <div className="grid grid-cols-2 divide-y divide-[#165e57] rounded-lg border border-[#165e57] bg-[#083d38] lg:grid-cols-4 lg:divide-x lg:divide-y-0">
            <div className="p-5">
              <div className="text-xs text-[#a8d4cb]">Images analyzed</div>
              <div className="mt-1.5 font-mono text-3xl font-semibold text-[#ffffff] tabular-nums">
                {stats.totalImages}
              </div>
              <div className="mt-1 text-[11px] text-[#73b0a6]">
                {sourceMode === "preview"
                  ? "Verified benchmark set"
                  : sourceMode === "session"
                    ? "Active browser session"
                    : "Session + preview records"}
              </div>
            </div>

            <div className="p-5">
              <div className="text-xs text-[#a8d4cb]">Waste objects detected</div>
              <div className="mt-1.5 font-mono text-3xl font-semibold text-[#dc8776] tabular-nums">
                {stats.totalWaste}
              </div>
              <div className="mt-1 text-[11px] text-[#73b0a6]">
                {stats.lowConfWaste} flagged low confidence (&lt;50%)
              </div>
            </div>

            <div className="p-5">
              <div className="text-xs text-[#a8d4cb]">Mean waste confidence</div>
              <div className="mt-1.5 font-mono text-3xl font-semibold text-[#a8e8d5] tabular-nums">
                {stats.meanConf !== null ? `${stats.meanConf.toFixed(1)}%` : "—"}
              </div>
              <div className="mt-1 text-[11px] text-[#73b0a6]">
                Detector score, not accuracy
              </div>
            </div>

            <div className="p-5">
              <div className="text-xs text-[#a8d4cb]">Marine context kept separate</div>
              <div className="mt-1.5 font-mono text-3xl font-semibold text-[#39c6b0] tabular-nums">
                {stats.totalContext}
              </div>
              <div className="mt-1 text-[11px] text-[#73b0a6]">
                Animals / non-waste classes
              </div>
            </div>
          </div>

          {/* Charts row 1 */}
          <div className="grid gap-6 xl:grid-cols-2">
            <div className="rounded-lg border border-[#165e57] bg-[#083d38] p-5">
              <div className="mb-4">
                <h2 className="font-display text-sm font-semibold text-[#ffffff]">
                  Waste vs. context detections by scene
                </h2>
                <p className="text-xs text-[#73b0a6]">
                  Non-waste wildlife detections remain separated from trash totals.
                </p>
              </div>
              <ResponsiveContainer width="100%" height={290}>
                <BarChart data={stats.perSceneData} margin={{ top: 6, right: 12, left: -12, bottom: 20 }}>
                  <CartesianGrid stroke="rgba(168, 232, 213, 0.14)" vertical={false} />
                  <XAxis
                    dataKey="name"
                    stroke="#73b0a6"
                    tick={{ fill: "#a8d4cb", fontSize: 11 }}
                    angle={-15}
                    textAnchor="end"
                    height={46}
                  />
                  <YAxis allowDecimals={false} stroke="#73b0a6" tick={{ fill: "#a8d4cb", fontSize: 11 }} />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(57, 198, 176, 0.08)" }} />
                  <Legend wrapperStyle={{ fontSize: "12px", color: "#a8d4cb" }} />
                  <Bar dataKey="waste" name="Waste (trash)" fill="#dc8776" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="context" name="Context (non-waste)" fill="#a8e8d5" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="rounded-lg border border-[#165e57] bg-[#083d38] p-5">
              <div className="mb-4">
                <h2 className="font-display text-sm font-semibold text-[#ffffff]">
                  Waste confidence distribution
                </h2>
                <p className="text-xs text-[#73b0a6]">
                  Amber bars indicate predictions below the 50% human-review marker.
                </p>
              </div>
              <ResponsiveContainer width="100%" height={290}>
                <BarChart
                  data={stats.histogramData}
                  margin={{ top: 6, right: 12, left: -12, bottom: 20 }}
                  barCategoryGap={2}
                >
                  <CartesianGrid stroke="rgba(168, 232, 213, 0.14)" vertical={false} />
                  <XAxis
                    dataKey="bin"
                    stroke="#73b0a6"
                    tick={{ fill: "#a8d4cb", fontSize: 10 }}
                    angle={-20}
                    textAnchor="end"
                    height={46}
                  />
                  <YAxis allowDecimals={false} stroke="#73b0a6" tick={{ fill: "#a8d4cb", fontSize: 11 }} />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(251, 191, 36, 0.06)" }} />
                  <Bar dataKey="count" name="Waste boxes" radius={[2, 2, 0, 0]}>
                    {stats.histogramData.map((entry) => (
                      <Cell key={entry.bin} fill={entry.isLow ? "#e2b66d" : "#dc8776"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Charts row 2: Category breakdown & spatial region */}
          <div className="grid gap-6 xl:grid-cols-12">
            <div className="rounded-lg border border-[#165e57] bg-[#083d38] p-5 xl:col-span-5">
              <div className="mb-4">
                <h2 className="font-display text-sm font-semibold text-[#ffffff]">
                  Detected class distribution
                </h2>
                <p className="text-xs text-[#73b0a6]">
                  All model classes returned across selected images.
                </p>
              </div>
              {stats.categoryData.length === 0 ? (
                <p className="py-16 text-center text-xs text-[#a8d4cb]">
                  No detected objects in this selection.
                </p>
              ) : (
                <div className="space-y-3.5 pt-2">
                  {stats.categoryData.map((cat) => {
                    const totalAll = Math.max(1, stats.totalWaste + stats.totalContext);
                    const pct = Math.round((cat.count / totalAll) * 100);
                    const isWaste = cat.name === "trash";
                    return (
                      <div key={cat.name} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-[#ffffff]">
                            {cat.name}
                            <span className="ml-2 font-normal text-[#73b0a6]">
                              {isWaste ? "waste class" : "context"}
                            </span>
                          </span>
                          <span className="font-mono text-[#a8d4cb] tabular-nums">
                            {cat.count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#0c504a]">
                          <div
                            className={`h-full rounded-full ${
                              isWaste ? "bg-[#dc8776]" : "bg-[#a8e8d5]"
                            }`}
                            style={{ width: `${Math.max(4, pct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="rounded-lg border border-[#165e57] bg-[#083d38] p-5 xl:col-span-7">
              <div className="mb-4">
                <h2 className="font-display text-sm font-semibold text-[#ffffff]">
                  Spatial distribution by image region
                </h2>
                <p className="text-xs text-[#73b0a6]">
                  3 × 3 image grid location of waste bounding-box centers.
                </p>
              </div>
              {stats.regionData.length === 0 ? (
                <p className="py-16 text-center text-xs text-[#a8d4cb]">
                  No waste detections to map across image regions.
                </p>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={stats.regionData}
                      dataKey="value"
                      nameKey="name"
                      cx="44%"
                      cy="50%"
                      innerRadius="54%"
                      outerRadius="82%"
                      stroke="#052623"
                      strokeWidth={2}
                      label={({ percent }) => `${((percent ?? 0) * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {stats.regionData.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={REGION_COLORS[idx % REGION_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend
                      layout="vertical"
                      verticalAlign="middle"
                      align="right"
                      wrapperStyle={{ fontSize: "12px", color: "#a8d4cb" }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Recent detection activity */}
          <div className="rounded-lg border border-[#165e57] bg-[#083d38]">
            <div className="flex items-center justify-between border-b border-[#165e57] px-5 py-3.5">
              <h2 className="font-display text-sm font-semibold text-[#ffffff]">
                Recent detection activity
              </h2>
              <button
                type="button"
                onClick={() => onNavigate("history")}
                className="text-xs font-medium text-[#a8e8d5] hover:text-[#e7f0d9] cursor-pointer"
              >
                View full history
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#165e57] bg-[#073531] text-[#73b0a6]">
                    <th className="px-4 py-2.5 font-medium">Scene</th>
                    <th className="px-4 py-2.5 font-medium">Origin</th>
                    <th className="px-4 py-2.5 font-medium">Date</th>
                    <th className="px-4 py-2.5 text-right font-medium">Waste</th>
                    <th className="px-4 py-2.5 text-right font-medium">Context</th>
                    <th className="px-4 py-2.5 text-right font-medium">Mean conf.</th>
                    <th className="px-4 py-2.5 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#165e57]/70">
                  {activeRecords.slice(0, 6).map((rec) => (
                    <tr key={rec.id} className="transition-colors hover:bg-[#0c504a]">
                      <td className="px-4 py-3 font-medium text-[#ffffff]">
                        {rec.title}
                        <div className="font-mono text-[11px] font-normal text-[#73b0a6]">
                          {rec.filename}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[#a8d4cb]">
                        {rec.origin === "session-scan" ? "Session scan" : "Recorded preview"}
                      </td>
                      <td className="px-4 py-3 font-mono text-[#a8d4cb] tabular-nums">
                        {formatDate(rec.detectedAtUtc)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-medium text-[#dc8776] tabular-nums">
                        {rec.wasteCount}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-[#a8e8d5] tabular-nums">
                        {rec.contextCount}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-[#ffffff] tabular-nums">
                        {rec.meanConfidence !== null
                          ? `${(rec.meanConfidence * 100).toFixed(1)}%`
                          : "—"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onInspectSample(rec.filename)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#a8e8d5] hover:text-[#e7f0d9] cursor-pointer"
                        >
                          Inspect
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
