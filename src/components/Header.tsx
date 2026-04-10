"use client";

import { useBrainNavigation } from "@/hooks/useBrainNavigation";

export default function Header() {
  const { selectedRegion, goHome } = useBrainNavigation();

  return (
    <header className="fixed top-0 left-0 right-0 z-20 pointer-events-none">
      <div className="px-4 py-4 md:px-8 md:py-6 flex items-center">
        {selectedRegion ? (
          <button
            onClick={goHome}
            className="pointer-events-auto flex items-center gap-2 text-[13px] text-white/50
              hover:text-white/90 transition-all duration-300 cursor-pointer
              glass-pill px-4 py-2.5 md:px-5 font-medium tracking-wide"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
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
          <h1 className="font-display text-lg md:text-xl text-white/70 tracking-wide">
            Parts of the Brain
          </h1>
        )}
      </div>
    </header>
  );
}
