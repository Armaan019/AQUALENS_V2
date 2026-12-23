import { AlertTriangle, ArrowRight, History, Search, Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";
import { HistoryRecord, PageName } from "../types";

interface DetectionHistoryProps {
  previewRecords: HistoryRecord[];
  sessionRecords: HistoryRecord[];
  onClearSessionHistory: () => void;
  onInspectSample: (filename: string) => void;
  onNavigate: (page: PageName) => void;
}

type HistoryFilter = "all" | "waste" | "clean" | "warning" | "session";

function formatTimestamp(utc: string): string {
  try {
    return new Date(utc).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return utc;
  }
}

export function DetectionHistory({
  previewRecords,
  sessionRecords,
  onClearSessionHistory,
  onInspectSample,
  onNavigate,
}: DetectionHistoryProps) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<HistoryFilter>("all");
  const [selectedRecord, setSelectedRecord] = useState<HistoryRecord | null>(null);

  const allRecords = useMemo(
    () => [...sessionRecords, ...previewRecords],
    [sessionRecords, previewRecords]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allRecords.filter((rec) => {
      if (filter === "waste" && rec.wasteCount === 0) return false;
      if (filter === "clean" && rec.wasteCount > 0) return false;
      if (filter === "warning" && rec.qualityWarnings.length === 0 && rec.lowConfidenceCount === 0) {
        return false;
      }
      if (filter === "session" && rec.origin !== "session-scan") return false;
      if (!q) return true;
      const cats = Object.keys(rec.categoryCounts).join(" ").toLowerCase();
      return (
        rec.title.toLowerCase().includes(q) ||
        rec.filename.toLowerCase().includes(q) ||
        cats.includes(q)
      );
    });
  }, [allRecords, filter, query]);

  const FILTERS: Array<{ id: HistoryFilter; label: string }> = [
    { id: "all", label: `All (${allRecords.length})` },
    { id: "waste", label: "Waste found" },
    { id: "clean", label: "No visible waste" },
    { id: "warning", label: "Needs review" },
    { id: "session", label: `Session (${sessionRecords.length})` },
  ];

  return (
    <div className="page-enter mx-auto max-w-[1380px] px-5 py-10 sm:px-8">
      <div className="mb-8 flex flex-col gap-4 border-b border-[#165e57] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-light text-[#ffffff] sm:text-3xl">
            Detection History
          </h1>
          <p className="mt-1 text-sm text-[#a8d4cb]">
            Browse verified preview scans alongside detections run during your browser session.
          </p>
        </div>

        {sessionRecords.length > 0 && (
          <button
            type="button"
            onClick={onClearSessionHistory}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#1e746c] px-3 py-1.5 text-xs font-medium text-[#a8d4cb] transition-colors hover:border-[#dc8776]/60 hover:text-[#dc8776] cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear session logs
          </button>
        )}
      </div>

      {/* Filter & search toolbar */}
      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter detection history"
          className="flex flex-wrap items-center gap-1 rounded-md border border-[#165e57] bg-[#073531] p-1"
        >
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={filter === item.id}
              onClick={() => setFilter(item.id)}
              className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === item.id
                  ? "bg-[#0c504a] text-[#a8e8d5]"
                  : "text-[#a8d4cb] hover:text-[#ffffff]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#73b0a6]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search filename or category…"
            aria-label="Search detection history"
            className="w-full rounded-md border border-[#165e57] bg-[#073531] py-2 pr-3 pl-9 text-xs text-[#ffffff] placeholder:text-[#73b0a6] focus:border-[#a8e8d5] focus:outline-none"
          />
        </div>
      </div>

      {/* Empty state */}
      {filtered.length === 0 ? (
        <div className="flex min-h-[300px] flex-col items-center justify-center rounded-lg border border-[#165e57] bg-[#083d38] p-8 text-center">
          <History className="mb-3 h-6 w-6 text-[#a8e8d5]" aria-hidden="true" />
          <h2 className="font-display text-base font-semibold text-[#ffffff]">
            No matching detection records
          </h2>
          <p className="mt-1.5 max-w-sm text-xs text-[#a8d4cb]">
            {filter === "session"
              ? "You haven't run any scans during this browser session yet."
              : "Adjust your search query or active filter to view recorded detections."}
          </p>
          <button
            type="button"
            onClick={() => {
              if (filter === "session") {
                onNavigate("detect");
              } else {
                setQuery("");
                setFilter("all");
              }
            }}
            className="mt-5 rounded-md border border-[#a8e8d5]/60 px-4 py-2 text-xs font-medium text-[#e7f0d9] hover:bg-[#0c504a] cursor-pointer"
          >
            {filter === "session" ? "Start a detection scan" : "Reset filters"}
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((rec) => {
            const categories = Object.entries(rec.categoryCounts)
              .map(([label, count]) => `${label} (${count})`)
              .join(" · ");

            return (
              <article
                key={rec.id}
                className="group flex flex-col overflow-hidden rounded-lg border border-[#165e57] bg-[#083d38] transition-colors duration-150 hover:border-[#2b8c82]"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#052623]">
                  <img
                    src={rec.thumbnailUrl}
                    alt={rec.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#052623]/85 via-[#052623]/25 to-transparent p-3"
                  />
                </div>

                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#73b0a6]">
                      <span>
                        {rec.origin === "session-scan" ? "Session scan" : "Recorded preview"}
                      </span>
                      <span className="font-mono tabular-nums">
                        {formatTimestamp(rec.detectedAtUtc)}
                      </span>
                    </div>
                    <h2 className="font-display text-sm font-semibold text-[#ffffff]">
                      {rec.title}
                    </h2>
                    <div className="font-mono text-[11px] text-[#73b0a6]">{rec.filename}</div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 border-y border-[#165e57]/80 py-2.5 text-xs">
                    <div>
                      <div className="font-mono font-semibold text-[#dc8776] tabular-nums">
                        {rec.wasteCount}
                      </div>
                      <div className="text-[11px] text-[#73b0a6]">Waste</div>
                    </div>
                    <div>
                      <div className="font-mono font-semibold text-[#a8e8d5] tabular-nums">
                        {rec.contextCount}
                      </div>
                      <div className="text-[11px] text-[#73b0a6]">Context</div>
                    </div>
                    <div>
                      <div className="font-mono font-semibold text-[#ffffff] tabular-nums">
                        {rec.meanConfidence !== null
                          ? `${(rec.meanConfidence * 100).toFixed(0)}%`
                          : "—"}
                      </div>
                      <div className="text-[11px] text-[#73b0a6]">Mean conf.</div>
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-[#a8d4cb]">
                    {categories || "No detections above threshold."}
                  </p>

                  {(rec.qualityWarnings.length > 0 || rec.lowConfidenceCount > 0) && (
                    <div className="flex items-center gap-1.5 text-[11px] text-[#e2b66d]">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {rec.qualityWarnings.length > 0
                          ? rec.qualityWarnings[0]
                          : `${rec.lowConfidenceCount} low-confidence box(es) require review`}
                      </span>
                    </div>
                  )}

                  <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setSelectedRecord(rec)}
                      className="text-xs font-medium text-[#a8d4cb] hover:text-[#ffffff] cursor-pointer"
                    >
                      View summary
                    </button>
                    <button
                      type="button"
                      onClick={() => onInspectSample(rec.filename)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#a8e8d5] hover:text-[#e7f0d9] cursor-pointer"
                    >
                      Open in Detect
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Detail inspection modal */}
      {selectedRecord && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#042220]/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Details for ${selectedRecord.title}`}
          onClick={() => setSelectedRecord(null)}
        >
          <div
            className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-[#1e746c] bg-[#083d38] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-4 border-b border-[#165e57] pb-4">
              <div>
                <div className="text-xs text-[#e7f0d9]">
                  {selectedRecord.origin === "session-scan"
                    ? "Session scan record"
                    : "Recorded benchmark record"}
                </div>
                <h2 className="font-display mt-1 text-lg font-light text-[#ffffff]">
                  {selectedRecord.title}
                </h2>
                <div className="mt-0.5 font-mono text-xs text-[#73b0a6]">
                  {selectedRecord.filename} · {selectedRecord.processedSize[0]} ×{" "}
                  {selectedRecord.processedSize[1]} px · {Math.round(selectedRecord.inferenceMs)} ms
                </div>
              </div>
              <button
                type="button"
                aria-label="Close summary dialog"
                onClick={() => setSelectedRecord(null)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#165e57] text-[#a8d4cb] hover:text-[#ffffff] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-5 overflow-hidden rounded-md border border-[#165e57] bg-[#052623]">
              <img
                src={selectedRecord.thumbnailUrl}
                alt={selectedRecord.title}
                referrerPolicy="no-referrer"
                className="max-h-[280px] w-full object-contain"
              />
            </div>

            <div className="mb-5 grid grid-cols-3 gap-4 border-b border-[#165e57] pb-4 text-xs">
              <div>
                <div className="text-[#73b0a6]">Waste objects</div>
                <div className="mt-0.5 font-mono text-lg font-semibold text-[#dc8776] tabular-nums">
                  {selectedRecord.wasteCount}
                </div>
              </div>
              <div>
                <div className="text-[#73b0a6]">Context detections</div>
                <div className="mt-0.5 font-mono text-lg font-semibold text-[#a8e8d5] tabular-nums">
                  {selectedRecord.contextCount}
                </div>
              </div>
              <div>
                <div className="text-[#73b0a6]">Threshold used</div>
                <div className="mt-0.5 font-mono text-lg font-semibold text-[#ffffff] tabular-nums">
                  {Math.round(selectedRecord.confidenceThreshold * 100)}%
                </div>
              </div>
            </div>

            {selectedRecord.detections.length > 0 ? (
              <div className="mb-5 overflow-x-auto rounded-md border border-[#165e57]">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#165e57] bg-[#073531] text-[#73b0a6]">
                      <th className="px-3 py-2 font-medium">Label</th>
                      <th className="px-3 py-2 font-medium">Role</th>
                      <th className="px-3 py-2 text-right font-medium">Confidence</th>
                      <th className="px-3 py-2 text-right font-medium">Coordinates</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#165e57]/70">
                    {selectedRecord.detections.map((d, idx) => (
                      <tr key={idx}>
                        <td className="px-3 py-2 font-medium text-[#ffffff]">{d.label}</td>
                        <td className="px-3 py-2 text-[#a8d4cb]">
                          {d.label === "trash" ? "Waste" : "Context"}
                        </td>
                        <td className="px-3 py-2 text-right font-mono tabular-nums text-[#ffffff]">
                          {(d.confidence * 100).toFixed(1)}%
                        </td>
                        <td className="px-3 py-2 text-right font-mono text-[11px] text-[#73b0a6] tabular-nums">
                          {Math.round(d.x1)}, {Math.round(d.y1)}, {Math.round(d.x2)},{" "}
                          {Math.round(d.y2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mb-5 text-xs text-[#a8d4cb]">
                No objects crossed the selected threshold in this image. Zero detections does not
                establish clean water.
              </p>
            )}

            <div className="flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="rounded-md border border-[#1e746c] px-4 py-2 text-xs font-medium text-[#a8d4cb] hover:text-[#ffffff] cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = selectedRecord.filename;
                  setSelectedRecord(null);
                  onInspectSample(target);
                }}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#a8e8d5] px-4 py-2 text-xs font-semibold text-[#062f2c] hover:bg-[#e7f0d9] cursor-pointer"
              >
                Open in Detection Workspace
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
