"use client";

import { useBrainNavigation } from "@/hooks/useBrainNavigation";
import { REGION_MAP } from "@/data/regions";

export default function RegionLabel() {
  const { hoveredRegion, selectedRegion } = useBrainNavigation();

  // Only show label on hover when no region is selected
  if (!hoveredRegion || selectedRegion) return null;

  const region = REGION_MAP[hoveredRegion];
  if (!region) return null;

  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
      <div
        className="glass px-5 py-3 text-center"
        style={{
          borderColor: `${region.color}30`,
        }}
      >
        <p className="text-sm font-medium text-white/90">{region.name}</p>
        <p className="text-xs text-white/50 mt-0.5">{region.subtitle}</p>
      </div>
    </div>
  );
}
