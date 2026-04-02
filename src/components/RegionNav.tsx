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

  // Hide nav when a region is selected (the detail view takes over)
  if (selectedRegion) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-20 pointer-events-none">
      <div className="px-4 pb-6 pt-16"
        style={{
          background:
            "linear-gradient(to top, rgba(10, 10, 15, 0.85) 0%, rgba(10, 10, 15, 0.4) 50%, transparent 100%)",
        }}
      >
        <nav className="flex gap-2.5 overflow-x-auto pb-1 px-2 mx-auto pointer-events-auto scrollbar-hide"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {/* Start Tour pill */}
          <button
            onClick={startTour}
            className="glass-pill px-4 py-2 text-xs md:text-sm whitespace-nowrap cursor-pointer
              shrink-0 text-white/70 hover:text-white font-medium"
          >
            Start Tour
          </button>

          {/* Divider */}
          <div className="w-px h-8 bg-white/10 shrink-0 self-center" />

          {REGIONS.map((region) => {
            const isHovered = hoveredRegion === region.id;

            return (
              <button
                key={region.id}
                onClick={() => selectRegion(region.id)}
                onMouseEnter={() => hoverRegion(region.id)}
                onMouseLeave={() => hoverRegion(null)}
                className="glass-pill px-4 py-2 text-xs md:text-sm whitespace-nowrap cursor-pointer shrink-0
                  flex items-center gap-2"
                style={{
                  color: isHovered ? region.color : "rgba(255,255,255,0.6)",
                  borderColor: isHovered
                    ? `${region.color}30`
                    : "rgba(255, 255, 255, 0.08)",
                  background: isHovered
                    ? `${region.color}12`
                    : "rgba(255, 255, 255, 0.05)",
                }}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0 transition-colors duration-300"
                  style={{
                    background: isHovered ? region.color : "rgba(255,255,255,0.25)",
                  }}
                />
                {region.name}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
