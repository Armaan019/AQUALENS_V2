import React, { useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";

type ViewMode = "split" | "side-by-side" | "annotated" | "original";

interface ComparisonViewerProps {
  originalUrl: string;
  annotatedUrl: string;
  filename: string;
  highlightedLabel?: string | null;
}

export function ComparisonViewer({
  originalUrl,
  annotatedUrl,
  filename,
  highlightedLabel,
}: ComparisonViewerProps) {
  const [mode, setMode] = useState<ViewMode>("split");
  const [sliderPercent, setSliderPercent] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const next = ((clientX - rect.left) / rect.width) * 100;
    setSliderPercent(Math.max(4, Math.min(96, next)));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const MODES: Array<{ id: ViewMode; label: string }> = [
    { id: "split", label: "Split Slider" },
    { id: "side-by-side", label: "Side by Side" },
    { id: "annotated", label: "Annotated" },
    { id: "original", label: "Original" },
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Image comparison mode"
          className="inline-flex items-center gap-1 rounded-md border border-[#165e57] bg-[#073531] p-1"
        >
          {MODES.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={mode === item.id}
              onClick={() => setMode(item.id)}
              className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === item.id
                  ? "bg-[#0c504a] text-[#a8e8d5]"
                  : "text-[#a8d4cb] hover:text-[#ffffff]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-xs text-[#a8d4cb]">
          {highlightedLabel ? (
            <span className="font-mono text-[#e7f0d9]">Highlighting: {highlightedLabel}</span>
          ) : (
            <span>{filename}</span>
          )}
        </div>
      </div>

      {mode === "split" && (
        <div className="space-y-2">
          <div
            ref={containerRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="relative select-none overflow-hidden rounded-lg border border-[#165e57] bg-[#052623] cursor-ew-resize"
            role="slider"
            aria-label="Before and after annotation comparison slider"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(sliderPercent)}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") setSliderPercent((p) => Math.max(4, p - 4));
              if (e.key === "ArrowRight") setSliderPercent((p) => Math.min(96, p + 4));
            }}
          >
            {/* Base layer: Annotated processed output */}
            <img
              src={annotatedUrl}
              alt={`Processed detection output for ${filename}`}
              referrerPolicy="no-referrer"
              draggable={false}
              className="block max-h-[540px] w-full object-contain"
            />

            {/* Top clipped layer: Original image */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{ clipPath: `inset(0 ${100 - sliderPercent}% 0 0)` }}
            >
              <img
                src={originalUrl}
                alt={`Original image for ${filename}`}
                referrerPolicy="no-referrer"
                draggable={false}
                className="block h-full max-h-[540px] w-full object-contain"
              />
            </div>

            {/* Divider line and handle */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-[2px] bg-[#a8e8d5]"
              style={{ left: `${sliderPercent}%`, transform: "translateX(-1px)" }}
            >
              <div className="absolute top-1/2 left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#a8e8d5] bg-[#052623]/90 text-[#a8e8d5]">
                <MoveHorizontal className="h-4 w-4" />
              </div>
            </div>

            {/* Quiet edge labels */}
            <span className="pointer-events-none absolute top-3 left-3 rounded bg-[#052623]/80 px-2.5 py-1 text-[11px] font-medium text-[#ffffff]">
              Original
            </span>
            <span className="pointer-events-none absolute top-3 right-3 rounded bg-[#052623]/80 px-2.5 py-1 text-[11px] font-medium text-[#e7f0d9]">
              Processed
            </span>
          </div>
          <p className="text-xs text-[#73b0a6]">
            Drag the divider or use left and right arrow keys to compare the raw input against
            detected bounding boxes.
          </p>
        </div>
      )}

      {mode === "side-by-side" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-2">
            <div className="text-xs font-medium text-[#a8d4cb]">Original input</div>
            <div className="overflow-hidden rounded-lg border border-[#165e57] bg-[#052623]">
              <img
                src={originalUrl}
                alt={`Original image for ${filename}`}
                referrerPolicy="no-referrer"
                className="block max-h-[460px] w-full object-contain"
              />
            </div>
          </div>
          <div className="space-y-2">
            <div className="text-xs font-medium text-[#e7f0d9]">AQUALENS annotation</div>
            <div className="overflow-hidden rounded-lg border border-[#165e57] bg-[#052623]">
              <img
                src={annotatedUrl}
                alt={`Annotated output for ${filename}`}
                referrerPolicy="no-referrer"
                className="block max-h-[460px] w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {mode === "annotated" && (
        <div className="overflow-hidden rounded-lg border border-[#165e57] bg-[#052623]">
          <img
            src={annotatedUrl}
            alt={`Annotated output for ${filename}`}
            referrerPolicy="no-referrer"
            className="block max-h-[560px] w-full object-contain"
          />
        </div>
      )}

      {mode === "original" && (
        <div className="overflow-hidden rounded-lg border border-[#165e57] bg-[#052623]">
          <img
            src={originalUrl}
            alt={`Original input for ${filename}`}
            referrerPolicy="no-referrer"
            className="block max-h-[560px] w-full object-contain"
          />
        </div>
      )}
    </div>
  );
}
