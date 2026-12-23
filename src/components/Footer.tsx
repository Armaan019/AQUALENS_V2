import { PageName } from "../types";

interface FooterProps {
  onNavigate: (page: PageName) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const go = (page: PageName) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative z-10 mt-16 border-t border-[#165e57] bg-[#052623]/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1380px] flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="space-y-1">
          <div className="font-display text-sm font-normal tracking-wide text-white">
            AQUALENS
          </div>
          <p className="text-xs font-light text-[#a8d4cb]/80">
            See the Waste. Protect the Waves.
            <span className="mx-2 text-[#1e746c]" aria-hidden="true">·</span>
            Detector: FathomNet / MBARI (CC BY 4.0)
            <span className="mx-2 text-[#1e746c]" aria-hidden="true">·</span>
            Hero: ThreeUI SylvaHero Living Green
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-light text-white/65">
          <button type="button" onClick={() => go("overview")} className="hover:text-white cursor-pointer">
            Overview
          </button>
          <button type="button" onClick={() => go("detect")} className="hover:text-white cursor-pointer">
            Detect
          </button>
          <button type="button" onClick={() => go("analytics")} className="hover:text-white cursor-pointer">
            Analytics
          </button>
          <button type="button" onClick={() => go("history")} className="hover:text-white cursor-pointer">
            History
          </button>
          <button type="button" onClick={() => go("about")} className="hover:text-white cursor-pointer">
            About
          </button>
        </div>
      </div>
    </footer>
  );
}
