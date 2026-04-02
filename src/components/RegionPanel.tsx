"use client";

import { useBrainNavigation } from "@/hooks/useBrainNavigation";
import { REGION_MAP } from "@/data/regions";
import GlassCard from "./GlassCard";
import TourControls from "./TourControls";

export default function RegionPanel() {
  const { selectedRegion, tourIndex } = useBrainNavigation();

  const region = selectedRegion ? REGION_MAP[selectedRegion] : null;

  if (!region) return null;

  return (
    <div className="h-full overflow-y-auto panel-scroll py-8 px-6 lg:px-8">
      {/* Region title */}
      <div className="mb-6 card-enter">
        <h2
          className="text-3xl md:text-4xl font-bold leading-tight"
          style={{ color: region.color }}
        >
          {region.name}
        </h2>
        <p className="text-base text-white/50 mt-1 italic">
          {region.subtitle}
        </p>
      </div>

      {/* Location card */}
      <GlassCard regionColor={region.color} index={0} className="p-5 mb-4">
        <div className="flex gap-3">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            className="mt-0.5 shrink-0"
            style={{ color: region.color }}
          >
            <path
              d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"
              fill="currentColor"
            />
          </svg>
          <p className="text-sm text-white/70 leading-relaxed">
            {region.content.location}
          </p>
        </div>
      </GlassCard>

      {/* Key Functions card */}
      <GlassCard regionColor={region.color} index={1} className="p-5 mb-4">
        <h3 className="text-xs uppercase tracking-widest text-white/40 font-semibold mb-3">
          Key Functions
        </h3>
        <ul className="space-y-2">
          {region.content.functions.map((fn, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm text-white/80">
              <span
                className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                style={{ background: region.color }}
              />
              {fn}
            </li>
          ))}
        </ul>
      </GlassCard>

      {/* Description card */}
      <GlassCard regionColor={region.color} index={2} className="p-5 mb-4">
        <div className="space-y-4">
          {region.content.description.split("\n\n").map((paragraph, i) => (
            <p
              key={i}
              className="text-sm text-white/70 leading-relaxed"
            >
              {paragraph}
            </p>
          ))}
        </div>
      </GlassCard>

      {/* Fun Fact card */}
      <GlassCard
        regionColor={region.color}
        index={3}
        className="p-5 mb-6"
        variant="highlight"
      >
        <p className="text-xs uppercase tracking-widest text-white/40 font-semibold mb-2">
          Fun Fact
        </p>
        <p className="text-sm text-white/80 leading-relaxed">
          {region.content.funFact}
        </p>
      </GlassCard>

      {/* Tour controls */}
      {tourIndex !== null && (
        <div className="flex justify-center mt-4 mb-8 card-enter" style={{ animationDelay: "320ms" }}>
          <TourControls />
        </div>
      )}
    </div>
  );
}
