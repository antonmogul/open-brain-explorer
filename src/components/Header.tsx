"use client";

import { useBrainNavigation } from "@/hooks/useBrainNavigation";
import { REGION_MAP } from "@/data/regions";

export default function Header() {
  const { selectedRegion, goHome } = useBrainNavigation();

  const region = selectedRegion ? REGION_MAP[selectedRegion] : null;

  return (
    <header className="fixed top-0 left-0 right-0 z-20 pointer-events-none">
      <div
        className="px-6 pt-6 pb-12"
        style={{
          background:
            "linear-gradient(to bottom, rgba(10, 10, 15, 0.8) 0%, rgba(10, 10, 15, 0.3) 60%, transparent 100%)",
        }}
      >
        {region ? (
          <div className="flex items-center gap-3 pointer-events-auto">
            <button
              onClick={goHome}
              className="text-white/50 hover:text-white transition-colors cursor-pointer"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
              >
                <path
                  d="M12.5 15L7.5 10L12.5 5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <h1
              className="text-lg font-semibold tracking-wide"
              style={{ color: region.color }}
            >
              {region.name}
            </h1>
          </div>
        ) : (
          <h1 className="text-center text-xl md:text-2xl font-bold tracking-[0.25em] text-white/90 uppercase">
            The Open Brain
          </h1>
        )}
      </div>
    </header>
  );
}
