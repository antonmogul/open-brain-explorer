"use client";

import { useBrainNavigation } from "@/hooks/useBrainNavigation";
import { TOUR_ORDER } from "@/data/regions";

export default function TourControls() {
  const { tourIndex, tourPrev, tourNext, isTransitioning } =
    useBrainNavigation();

  if (tourIndex === null) return null;

  const isFirst = tourIndex === 0;
  const isLast = tourIndex === TOUR_ORDER.length - 1;

  return (
    <div className="flex items-center gap-4">
      {/* Previous */}
      <button
        onClick={tourPrev}
        disabled={isFirst || isTransitioning}
        className="w-10 h-10 rounded-full glass flex items-center justify-center
          transition-opacity duration-300 cursor-pointer
          disabled:opacity-20 disabled:cursor-default
          hover:bg-white/10"
        aria-label="Previous region"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          <path
            d="M11 14L6 9L11 4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {/* Progress dots */}
      <div className="flex gap-1.5">
        {TOUR_ORDER.map((_, i) => (
          <div
            key={i}
            className="w-1.5 h-1.5 rounded-full transition-all duration-300"
            style={{
              background:
                i === tourIndex
                  ? "rgba(255,255,255,0.9)"
                  : i < tourIndex
                    ? "rgba(255,255,255,0.35)"
                    : "rgba(255,255,255,0.15)",
              transform: i === tourIndex ? "scale(1.4)" : "scale(1)",
            }}
          />
        ))}
      </div>

      {/* Next */}
      <button
        onClick={tourNext}
        disabled={isLast || isTransitioning}
        className="w-10 h-10 rounded-full glass flex items-center justify-center
          transition-opacity duration-300 cursor-pointer
          disabled:opacity-20 disabled:cursor-default
          hover:bg-white/10"
        aria-label="Next region"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          <path
            d="M7 4L12 9L7 14"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  );
}
