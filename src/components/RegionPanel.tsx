"use client";

import { useBrainNavigation } from "@/hooks/useBrainNavigation";
import { REGION_MAP } from "@/data/regions";
import GlassCard from "./GlassCard";

export default function RegionPanel() {
  const { selectedRegion } = useBrainNavigation();

  const region = selectedRegion ? REGION_MAP[selectedRegion] : null;

  if (!region) return null;

  return (
    <div className="h-full overflow-y-auto panel-scroll">
      <div className="max-w-[520px] mx-auto px-8 pt-20 pb-12 space-y-5">
        {/* Region title */}
        <div className="animate-slide-up mb-8">
          <h2
            className="font-display text-4xl md:text-5xl leading-tight tracking-tight"
            style={{ color: region.color }}
          >
            {region.name}
          </h2>
          <p className="text-base text-white/40 mt-2 italic font-light">
            {region.subtitle}
          </p>
        </div>

        {/* Location */}
        <GlassCard regionColor={region.color} index={0} className="p-6">
          <div className="flex gap-4">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5"
              style={{ background: `${region.color}15` }}
            >
              <svg
                width="16"
                height="16"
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
              <p className="section-label mb-2">Location</p>
              <p className="text-sm text-white/65 leading-relaxed">
                {region.content.location}
              </p>
            </div>
          </div>
        </GlassCard>

        {/* Key Functions */}
        <GlassCard regionColor={region.color} index={1} className="p-6">
          <p className="section-label mb-4">Key Functions</p>
          <ul className="space-y-3">
            {region.content.functions.map((fn, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-white/75">
                <span
                  className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                  style={{ background: region.color }}
                />
                <span className="leading-relaxed">{fn}</span>
              </li>
            ))}
          </ul>
        </GlassCard>

        {/* Description */}
        <GlassCard regionColor={region.color} index={2} className="p-6">
          <p className="section-label mb-4">About</p>
          <div className="space-y-4">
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
          className="p-6"
          variant="highlight"
        >
          <div className="flex gap-3 items-start mb-3">
            <span className="text-lg" role="img" aria-label="lightbulb">💡</span>
            <p className="section-label pt-1">Fun Fact</p>
          </div>
          <p className="text-sm text-white/75 leading-[1.75]">
            {region.content.funFact}
          </p>
        </GlassCard>
      </div>
    </div>
  );
}
