"use client";

import { useBrainNavigation } from "@/hooks/useBrainNavigation";
import { REGIONS } from "@/data/regions";

export default function RegionNav() {
  const {
    hoveredRegion,
    hoverRegion,
    selectRegion,
    startTour,
  } = useBrainNavigation();

  return (
    <div className="h-full flex flex-col gap-4 overflow-hidden">
      {/* Title */}
      <div className="shrink-0">
        <h2 className="font-display text-xl text-white/80 tracking-wide">
          Explore Regions
        </h2>
        <p className="text-xs text-white/35 mt-1 font-light">
          Select a region to learn more
        </p>
      </div>

      {/* Tour button */}
      <button
        onClick={startTour}
        className="glass-card px-5 py-3.5 text-[13px] cursor-pointer shrink-0
          text-white/60 hover:text-white font-medium tracking-wide
          flex items-center justify-center gap-2.5
          hover:bg-white/[0.06] transition-all duration-300"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
          <path d="M8 5v14l11-7z" fill="currentColor" />
        </svg>
        Take the Guided Tour
      </button>

      {/* Divider */}
      <div className="h-px bg-white/8 shrink-0" />

      {/* Region list */}
      <div className="flex-1 overflow-y-auto panel-scroll space-y-1.5 -mr-2 pr-2">
        {REGIONS.map((region) => {
          const isHovered = hoveredRegion === region.id;

          return (
            <button
              key={region.id}
              onClick={() => selectRegion(region.id)}
              onMouseEnter={() => hoverRegion(region.id)}
              onMouseLeave={() => hoverRegion(null)}
              className="w-full text-left px-4 py-3.5 md:py-3 rounded-xl cursor-pointer
                flex items-center gap-3 transition-all duration-300"
              style={{
                color: isHovered ? region.color : "rgba(255,255,255,0.55)",
                background: isHovered ? `${region.color}12` : "transparent",
                borderLeft: isHovered
                  ? `2px solid ${region.color}`
                  : "2px solid transparent",
              }}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0 transition-all duration-300"
                style={{
                  background: isHovered ? region.color : "rgba(255,255,255,0.2)",
                  boxShadow: isHovered ? `0 0 8px ${region.color}50` : "none",
                }}
              />
              <div>
                <span className="text-sm font-light tracking-wide block">
                  {region.name}
                </span>
                <span
                  className="text-[11px] font-light block transition-all duration-300"
                  style={{
                    color: isHovered ? `${region.color}90` : "rgba(255,255,255,0.25)",
                  }}
                >
                  {region.subtitle}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
