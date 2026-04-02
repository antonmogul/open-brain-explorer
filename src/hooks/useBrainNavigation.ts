"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import React from "react";

export type BrainNavigationState = {
  hoveredRegion: string | null;
  selectedRegion: string | null;
  isTransitioning: boolean;
};

export type BrainNavigationActions = {
  hoverRegion: (id: string | null) => void;
  selectRegion: (id: string | null) => void;
  goHome: () => void;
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
      // Allow time for camera animation
      setTimeout(() => {
        setIsTransitioning(false);
      }, 900);
    },
    [isTransitioning]
  );

  const goHome = useCallback(() => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setSelectedRegion(null);
    setHoveredRegion(null);
    setTimeout(() => {
      setIsTransitioning(false);
    }, 700);
  }, [isTransitioning]);

  const value: BrainNavigationContextType = {
    hoveredRegion,
    selectedRegion,
    isTransitioning,
    hoverRegion,
    selectRegion,
    goHome,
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
