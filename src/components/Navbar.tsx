import { Menu, X } from "lucide-react";
import { useState } from "react";
import { PageName } from "../types";

interface NavbarProps {
  activePage: PageName;
  onNavigate: (page: PageName) => void;
}

const NAV_ITEMS: Array<{ id: PageName; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "detect", label: "Detect" },
  { id: "analytics", label: "Analytics" },
  { id: "history", label: "History" },
  { id: "about", label: "About" },
];

export function Navbar({ activePage, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (page: PageName) => {
    onNavigate(page);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-white/10 sylva-glass">
      <div className="mx-auto flex h-full max-w-[1380px] items-center justify-between gap-8 px-5 sm:px-8">
        <button
          type="button"
          onClick={() => handleSelect("overview")}
          className="font-display flex items-center gap-2.5 text-base font-normal tracking-wide text-white whitespace-nowrap shrink-0 cursor-pointer"
        >
          <svg
            width="20"
            height="22"
            viewBox="0 0 22 24"
            fill="currentColor"
            aria-hidden="true"
            className="shrink-0 text-[#e7f0d9]"
          >
            <path d="M11 1.3c-2.1 0-3.95 1.2-4.75 2.95C3.95 4.55 2.3 6.25 2.3 8.35c0 2.3 1.9 4.2 4.3 4.2h8.8c2.4 0 4.3-1.9 4.3-4.2 0-2.1-1.65-3.8-4-4.1C14.95 2.5 13.1 1.3 11 1.3Z" />
            <path d="M9.6 12.55h2.8v4.2c1.35.3 2.45 1.15 3.15 2.4-1.35.4-2.4.15-3.15-.4v4.15H9.6v-4.15c-.75.55-1.8.8-3.15.4.7-1.25 1.8-2.1 3.15-2.4v-4.2Z" />
          </svg>
          <span>AQUALENS</span>
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-light"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive ? "text-white font-normal" : "text-white/60 hover:text-white"
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-[19px] h-[1.5px] bg-[#e7f0d9] transition-opacity duration-150 ${
                    isActive ? "opacity-100" : "opacity-0"
                  }`}
                />
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect("detect")}
            className="hidden sm:inline-flex items-center justify-center rounded-md bg-[#e7f0d9] px-4 py-2 text-xs font-medium text-[#062f2c] transition-colors duration-150 hover:bg-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            Start Detection
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/15 text-white md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-b border-white/10 bg-[#073531] px-5 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`flex min-h-[44px] items-center justify-between rounded-md px-3 text-left text-sm transition-colors cursor-pointer ${
                    isActive
                      ? "bg-[#0c504a] text-white"
                      : "text-white/65 hover:bg-[#062f2c] hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleSelect("detect")}
              className="mt-2 min-h-[44px] rounded-md bg-[#e7f0d9] px-4 text-center text-sm font-medium text-[#062f2c] hover:bg-white cursor-pointer"
            >
              Start Detection
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
