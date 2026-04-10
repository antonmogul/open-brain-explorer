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
    <div className="h-full overflow-y-auto panel-scroll">
      <div className="max-w-full md:max-w-[480px] mx-auto px-1 md:px-4 py-2 space-y-4 md:space-y-5">
        {/* Region title */}
        <div className="animate-slide-up">
          <h2
            className="font-display text-2xl md:text-4xl leading-tight tracking-tight"
            style={{ color: region.color }}
          >
            {region.name}
          </h2>
          <p className="text-sm text-white/40 mt-1.5 italic font-light">
            {region.subtitle}
          </p>
        </div>

        {/* Tour controls inline */}
        {tourIndex !== null && (
          <div className="animate-fade-in" style={{ animationDelay: "100ms" }}>
            <TourControls />
          </div>
        )}

        {/* Location */}
        <GlassCard regionColor={region.color} index={0} className="p-3.5 md:p-5">
          <div className="flex gap-3">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5"
              style={{ background: `${region.color}15` }}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                style={{ color: region.color }}
              >
                <path
                  d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"
                  fill="currentColor"
                />
              </svg>
            </div>
            <div>
              <p className="section-label mb-1.5">Location</p>
              <p className="text-sm text-white/65 leading-relaxed">
                {region.content.location}
              </p>
            </div>
          </div>
        </GlassCard>

        {/* Key Functions */}
        <GlassCard regionColor={region.color} index={1} className="p-3.5 md:p-5">
          <p className="section-label mb-3">Key Functions</p>
          <ul className="space-y-2.5">
            {region.content.functions.map((fn, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-white/75">
                <span
                  className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                  style={{ background: region.color }}
                />
                <span className="leading-relaxed">{fn}</span>
              </li>
            ))}
          </ul>
        </GlassCard>

        {/* Description */}
        <GlassCard regionColor={region.color} index={2} className="p-3.5 md:p-5">
          <p className="section-label mb-3">About</p>
          <div className="space-y-3">
            {region.content.description.split("\n\n").map((paragraph, i) => (
              <p
                key={i}
                className="text-sm text-white/65 leading-[1.75]"
              >
                {paragraph}
              </p>
            ))}
          </div>
        </GlassCard>

        {/* Fun Fact */}
        <GlassCard
          regionColor={region.color}
          index={3}
          className="p-3.5 md:p-5"
          variant="highlight"
        >
          <div className="flex gap-2.5 items-start mb-2">
            <span className="text-base" role="img" aria-label="lightbulb">
              💡
            </span>
            <p className="section-label pt-0.5">Fun Fact</p>
          </div>
          <p className="text-sm text-white/75 leading-[1.75]">
            {region.content.funFact}
          </p>
        </GlassCard>
      </div>
    </div>
  );
}
