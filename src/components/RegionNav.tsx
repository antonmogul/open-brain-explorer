"use client";

import { useBrainNavigation } from "@/hooks/useBrainNavigation";
import { REGIONS } from "@/data/regions";

export default function RegionNav() {
  const { selectedRegion, hoveredRegion, hoverRegion, selectRegion } =
    useBrainNavigation();

  return (
    <div className="fixed bottom-0 left-0 right-0 z-20">
      <div
        className="px-4 py-4 md:py-5"
        style={{
          background:
            "linear-gradient(to top, rgba(10, 10, 15, 0.95) 0%, rgba(10, 10, 15, 0.6) 70%, transparent 100%)",
        }}
      >
        <nav className="flex gap-3 md:gap-4 overflow-x-auto justify-center flex-wrap pb-1 max-w-5xl mx-auto">
          {REGIONS.map((region) => {
            const isActive = selectedRegion === region.id;
            const isHovered = hoveredRegion === region.id;

            return (
              <button
                key={region.id}
                onClick={() => selectRegion(region.id)}
                onMouseEnter={() => hoverRegion(region.id)}
                onMouseLeave={() => hoverRegion(null)}
                className="text-xs md:text-sm whitespace-nowrap px-3 py-1.5 rounded-full transition-all duration-200 cursor-pointer shrink-0"
                style={{
                  color: isActive
                    ? region.color
                    : isHovered
                    ? region.color
                    : "rgba(255,255,255,0.5)",
                  background: isActive
                    ? `${region.color}18`
                    : isHovered
                    ? `${region.color}10`
                    : "transparent",
                  border: `1px solid ${
                    isActive
                      ? `${region.color}40`
                      : isHovered
                      ? `${region.color}20`
                      : "transparent"
                  }`,
                  fontWeight: isActive ? 600 : 400,
                }}
              >
                {region.name}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
