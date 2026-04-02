"use client";

import { useBrainNavigation } from "@/hooks/useBrainNavigation";
import { REGIONS } from "@/data/regions";

export default function RegionNav() {
  const {
    selectedRegion,
    hoveredRegion,
    hoverRegion,
    selectRegion,
    startTour,
  } = useBrainNavigation();

  if (selectedRegion) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-20 pointer-events-none">
      {/* Gradient fade */}
      <div
        className="px-6 pb-8 pt-24"
        style={{
          background:
            "linear-gradient(to top, rgba(8, 8, 13, 0.95) 0%, rgba(8, 8, 13, 0.6) 40%, transparent 100%)",
        }}
      >
        {/* Scrollable pill row */}
        <div className="flex items-center justify-center gap-3 overflow-x-auto scrollbar-hide pointer-events-auto px-4 pb-2">
          <button
            onClick={startTour}
            className="glass-pill px-5 py-2.5 text-[13px] whitespace-nowrap cursor-pointer
              shrink-0 text-white/60 hover:text-white font-medium tracking-wide"
          >
            ▶ Start Tour
          </button>

          <div className="w-px h-6 bg-white/10 shrink-0" />

          {REGIONS.map((region) => {
            const isHovered = hoveredRegion === region.id;

            return (
              <button
                key={region.id}
                onClick={() => selectRegion(region.id)}
                onMouseEnter={() => hoverRegion(region.id)}
                onMouseLeave={() => hoverRegion(null)}
                className="glass-pill px-4 py-2 text-[13px] whitespace-nowrap cursor-pointer shrink-0
                  flex items-center gap-2.5 font-light tracking-wide transition-all duration-300"
                style={{
                  color: isHovered ? region.color : "rgba(255,255,255,0.5)",
                  borderColor: isHovered
                    ? `${region.color}35`
                    : undefined,
                  background: isHovered
                    ? `${region.color}12`
                    : undefined,
                }}
              >
                <span
                  className="w-[6px] h-[6px] rounded-full shrink-0 transition-all duration-300"
                  style={{
                    background: isHovered ? region.color : "rgba(255,255,255,0.2)",
                    boxShadow: isHovered ? `0 0 8px ${region.color}50` : "none",
                  }}
                />
                {region.name}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
