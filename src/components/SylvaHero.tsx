import { useEffect } from "react";
import { PageName } from "../types";

export const SYLVA_HERO_VARIANTS = [
  "living-green",
  "sakura-sunset",
  "maple-autumn",
  "sequoia-mist",
] as const;

export type SylvaHeroVariant = (typeof SYLVA_HERO_VARIANTS)[number];

export interface SylvaHeroProps {
  variant?: SylvaHeroVariant;
  headingFont?: string;
  bodyFont?: string;
  headingWeight?: string;
  bodyWeight?: string;
  primaryColor?: string;
  headingSize?: number;
  bodySize?: number;
  headingLetterSpacing?: number;
  /** Serve canonical unmodified Sylva HTML or AQUALENS-adapted copy over exact scene. */
  mode?: "aqualens" | "canonical";
  onNavigate?: (page: PageName) => void;
  onInspectSample?: (filename: string) => void;
  onScrollBelow?: () => void;
}

/**
 * Exact ThreeUI SylvaHero — Living Green host component.
 *
 * Serves the authoritative ThreeUI Living Green document and local Three.js
 * runtime/assets from /landing-pages/ so every shader, moss root, pale flower,
 * fern, pollen particle, butterfly, pixel-reveal card, and liquid-metal control
 * executes byte-for-byte with zero approximation.
 */
export function SylvaHero({
  variant = "living-green",
  headingFont = "lexend",
  bodyFont = "lexend",
  headingWeight = "300",
  bodyWeight = "300",
  primaryColor = "#ffffff",
  headingSize = 63,
  bodySize = 16.5,
  headingLetterSpacing = -0.006,
  mode = "aqualens",
  onNavigate,
  onInspectSample,
  onScrollBelow,
}: SylvaHeroProps) {
  const sourceUrl =
    mode === "canonical"
      ? "/landing-pages/inner-green-3d.html"
      : "/landing-pages/aqualens-sylva-hero.html";

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return;
      const data = event.data as
        | { type?: string; page?: PageName; filename?: string }
        | null;
      if (!data || typeof data !== "object") return;
      if (data.type === "aqualens:navigate" && data.page && onNavigate) {
        onNavigate(data.page);
      } else if (
        data.type === "aqualens:inspect-sample" &&
        data.filename &&
        onInspectSample
      ) {
        onInspectSample(data.filename);
      } else if (data.type === "aqualens:scroll-below" && onScrollBelow) {
        onScrollBelow();
      }
    }

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [onNavigate, onInspectSample, onScrollBelow]);

  return (
    <div
      className="shader-frame relative w-full overflow-hidden bg-[#062F2C]"
      data-variant={variant}
      data-heading-font={headingFont}
      data-body-font={bodyFont}
      data-heading-weight={headingWeight}
      data-body-weight={bodyWeight}
      data-primary-color={primaryColor}
      data-heading-size={headingSize}
      data-body-size={bodySize}
      data-heading-letter-spacing={headingLetterSpacing}
    >
      <iframe
        title="AQUALENS — SylvaHero Living Green"
        src={sourceUrl}
        className="block h-[100svh] min-h-[620px] w-full border-0 bg-[#062F2C]"
        allow="fullscreen"
        loading="eager"
      />
    </div>
  );
}
