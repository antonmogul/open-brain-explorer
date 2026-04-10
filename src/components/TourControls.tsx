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
    <div className="flex items-center gap-5">
      <button
        onClick={tourPrev}
        disabled={isFirst || isTransitioning}
        className="w-11 h-11 md:w-9 md:h-9 rounded-full glass-pill flex items-center justify-center
          cursor-pointer disabled:opacity-15 disabled:cursor-default
          hover:bg-white/10 transition-all duration-300"
        aria-label="Previous region"
      >
        <svg width="14" height="14" viewBox="0 0 18 18" fill="none">
          <path d="M11 14L6 9L11 4" stroke="currentColor" strokeWidth="1.5"
            strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <div className="flex gap-2">
        {TOUR_ORDER.map((_, i) => (
          <div
            key={i}
            className="rounded-full transition-all duration-500"
            style={{
              width: i === tourIndex ? 18 : 6,
              height: 6,
              background:
                i === tourIndex
                  ? "rgba(255,255,255,0.8)"
                  : i < tourIndex
                    ? "rgba(255,255,255,0.3)"
                    : "rgba(255,255,255,0.1)",
            }}
          />
        ))}
      </div>

      <button
        onClick={tourNext}
        disabled={isLast || isTransitioning}
        className="w-11 h-11 md:w-9 md:h-9 rounded-full glass-pill flex items-center justify-center
          cursor-pointer disabled:opacity-15 disabled:cursor-default
          hover:bg-white/10 transition-all duration-300"
        aria-label="Next region"
      >
        <svg width="14" height="14" viewBox="0 0 18 18" fill="none">
          <path d="M7 4L12 9L7 14" stroke="currentColor" strokeWidth="1.5"
            strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );
}
