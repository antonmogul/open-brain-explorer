"use client";

import { useBrainNavigation } from "@/hooks/useBrainNavigation";
import { REGION_MAP } from "@/data/regions";

export default function RegionPanel() {
  const { selectedRegion, goHome } = useBrainNavigation();

  const region = selectedRegion ? REGION_MAP[selectedRegion] : null;

  return (
    <div
      className={`fixed top-0 right-0 h-full z-30 transition-transform duration-400 ease-out
        w-full md:w-[420px] lg:w-[440px]
        ${region ? "translate-x-0" : "translate-x-full"}`}
      style={{
        background: "rgba(10, 10, 15, 0.88)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
      }}
    >
      {region && (
        <div className="h-full overflow-y-auto panel-scroll p-8 pt-6">
          {/* Back button */}
          <button
            onClick={goHome}
            className="flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors mb-8 cursor-pointer"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              className="mt-px"
            >
              <path
                d="M10 12L6 8L10 4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Back to Brain
          </button>

          {/* Region name */}
          <h2
            className="text-3xl font-bold mb-1 leading-tight"
            style={{ color: region.color }}
          >
            {region.name}
          </h2>

          {/* Subtitle */}
          <p className="text-base text-white/50 italic mb-6">
            {region.subtitle}
          </p>

          {/* Divider */}
          <div
            className="h-px mb-6 opacity-30"
            style={{ background: region.color }}
          />

          {/* Location */}
          <div className="flex gap-3 mb-6">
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

          {/* Key Functions */}
          <h3 className="text-xs uppercase tracking-widest text-white/40 font-semibold mb-3">
            Key Functions
          </h3>
          <ul className="space-y-2 mb-8">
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

          {/* Description */}
          <div className="space-y-4 mb-8">
            {region.content.description.split("\n\n").map((paragraph, i) => (
              <p
                key={i}
                className="text-sm text-white/70 leading-relaxed"
              >
                {paragraph}
              </p>
            ))}
          </div>

          {/* Fun Fact */}
          <div
            className="rounded-lg p-4 mb-8"
            style={{
              background: `${region.color}10`,
              borderLeft: `3px solid ${region.color}40`,
            }}
          >
            <p className="text-xs uppercase tracking-widest text-white/40 font-semibold mb-2">
              Fun Fact
            </p>
            <p className="text-sm text-white/80 leading-relaxed">
              {region.content.funFact}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
