"use client";

import { useBrainNavigation } from "@/hooks/useBrainNavigation";

export default function Header() {
  const { selectedRegion, goHome } = useBrainNavigation();

  return (
    <header className="fixed top-0 left-0 right-0 z-20 pointer-events-none">
      <div className="px-6 py-5 flex items-center justify-between">
        {selectedRegion ? (
          <button
            onClick={goHome}
            className="pointer-events-auto flex items-center gap-2 text-sm text-white/60
              hover:text-white transition-colors duration-300 cursor-pointer glass-pill px-4 py-2"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M10 12L6 8L10 4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Back
          </button>
        ) : (
          <h1 className="text-lg font-semibold tracking-wide text-white/80">
            Parts of the Brain
          </h1>
        )}
      </div>
    </header>
  );
}
