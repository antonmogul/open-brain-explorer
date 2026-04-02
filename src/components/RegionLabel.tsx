"use client";

import { useBrainNavigation } from "@/hooks/useBrainNavigation";
import { REGION_MAP } from "@/data/regions";

export default function RegionLabel() {
  const { hoveredRegion, selectedRegion } = useBrainNavigation();

  // Only show label on hover, not when a region is selected
  if (!hoveredRegion || selectedRegion) return null;

  const region = REGION_MAP[hoveredRegion];
  if (!region) return null;

  return (
    <div className="fixed top-8 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
      <div
        className="px-5 py-2.5 rounded-full backdrop-blur-md transition-all duration-200"
        style={{
          background: "rgba(10, 10, 15, 0.75)",
          border: `1px solid ${region.color}40`,
        }}
      >
        <p className="text-sm font-medium text-white/90">{region.name}</p>
        <p className="text-xs text-white/50 text-center">{region.subtitle}</p>
      </div>
    </div>
  );
}
