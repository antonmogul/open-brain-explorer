"use client";

import { useBrainNavigation } from "@/hooks/useBrainNavigation";
import { REGION_MAP } from "@/data/regions";

export default function RegionLabel() {
  const { hoveredRegion, selectedRegion } = useBrainNavigation();

  if (!hoveredRegion || selectedRegion) return null;

  const region = REGION_MAP[hoveredRegion];
  if (!region) return null;

  return (
    <div className="fixed bottom-4 md:bottom-auto md:top-24 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
      <div
        className="glass-card px-6 py-3.5 text-center animate-fade-in"
        style={{ borderColor: `${region.color}25` }}
      >
        <p className="text-sm font-medium text-white/85 tracking-wide">{region.name}</p>
        <p className="text-[11px] text-white/40 mt-1 font-light tracking-wider uppercase">
          {region.subtitle}
        </p>
      </div>
    </div>
  );
}
