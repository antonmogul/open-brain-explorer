"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import React from "react";
import { TOUR_ORDER } from "@/data/regions";

export type BrainNavigationState = {
  hoveredRegion: string | null;
  selectedRegion: string | null;
  isTransitioning: boolean;
  tourIndex: number | null;
};

export type BrainNavigationActions = {
  hoverRegion: (id: string | null) => void;
  selectRegion: (id: string | null) => void;
  goHome: () => void;
  startTour: () => void;
  tourNext: () => void;
  tourPrev: () => void;
};

type BrainNavigationContextType = BrainNavigationState &
  BrainNavigationActions;

const BrainNavigationContext = createContext<BrainNavigationContextType | null>(
  null
);

export function BrainNavigationProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [hoveredRegion, setHoveredRegion] = useState<string | null>(null);
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [tourIndex, setTourIndex] = useState<number | null>(null);

  const hoverRegion = useCallback(
    (id: string | null) => {
      if (!isTransitioning) {
        setHoveredRegion(id);
      }
    },
    [isTransitioning]
  );

  const selectRegion = useCallback(
    (id: string | null) => {
      if (isTransitioning) return;
      setIsTransitioning(true);
      setSelectedRegion(id);
      setHoveredRegion(null);
      if (id) {
        const idx = TOUR_ORDER.indexOf(id);
        setTourIndex(idx >= 0 ? idx : null);
      } else {
        setTourIndex(null);
      }
      setTimeout(() => setIsTransitioning(false), 2200);
    },
    [isTransitioning]
  );

  const goHome = useCallback(() => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setSelectedRegion(null);
    setHoveredRegion(null);
    setTourIndex(null);
    setTimeout(() => setIsTransitioning(false), 1000);
  }, [isTransitioning]);

  const startTour = useCallback(() => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setTourIndex(0);
    setSelectedRegion(TOUR_ORDER[0]);
    setHoveredRegion(null);
    setTimeout(() => setIsTransitioning(false), 2200);
  }, [isTransitioning]);

  const tourNext = useCallback(() => {
    if (isTransitioning || tourIndex === null) return;
    const nextIdx = tourIndex + 1;
    if (nextIdx >= TOUR_ORDER.length) return;
    setIsTransitioning(true);
    setTourIndex(nextIdx);
    setSelectedRegion(TOUR_ORDER[nextIdx]);
    setHoveredRegion(null);
    setTimeout(() => setIsTransitioning(false), 2200);
  }, [isTransitioning, tourIndex]);

  const tourPrev = useCallback(() => {
    if (isTransitioning || tourIndex === null) return;
    const prevIdx = tourIndex - 1;
    if (prevIdx < 0) return;
    setIsTransitioning(true);
    setTourIndex(prevIdx);
    setSelectedRegion(TOUR_ORDER[prevIdx]);
    setHoveredRegion(null);
    setTimeout(() => setIsTransitioning(false), 2200);
  }, [isTransitioning, tourIndex]);

  const value: BrainNavigationContextType = {
    hoveredRegion,
    selectedRegion,
    isTransitioning,
    tourIndex,
    hoverRegion,
    selectRegion,
    goHome,
    startTour,
    tourNext,
    tourPrev,
  };

  return React.createElement(
    BrainNavigationContext.Provider,
    { value },
    children
  );
}

export function useBrainNavigation(): BrainNavigationContextType {
  const context = useContext(BrainNavigationContext);
  if (!context) {
    throw new Error(
      "useBrainNavigation must be used within a BrainNavigationProvider"
    );
  }
  return context;
}
