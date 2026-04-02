"use client";

import { useState, useEffect, useCallback } from "react";
import * as THREE from "three";
import { BrainNavigationProvider, useBrainNavigation } from "@/hooks/useBrainNavigation";
import BrainScene from "./BrainScene";
import IsolatedRegion from "./IsolatedRegion";
import RegionPanel from "./RegionPanel";
import RegionLabel from "./RegionLabel";
import RegionNav from "./RegionNav";
import Header from "./Header";
import TourControls from "./TourControls";
import { REGION_MAP } from "@/data/regions";
import type { RegionMap } from "@/lib/brain-geometry";
import { CSS_EASINGS } from "@/lib/easing";

type BrainExplorerInnerProps = {
  regionMap: RegionMap;
};

function BrainExplorerInner({ regionMap }: BrainExplorerInnerProps) {
  const { selectedRegion, tourIndex } = useBrainNavigation();
  const [leftGeometry, setLeftGeometry] = useState<THREE.BufferGeometry | null>(null);
  const [rightGeometry, setRightGeometry] = useState<THREE.BufferGeometry | null>(null);

  const region = selectedRegion ? REGION_MAP[selectedRegion] : null;

  // Update CSS custom properties for background gradient
  useEffect(() => {
    if (region) {
      document.documentElement.style.setProperty(
        "--region-color",
        region.color,
      );
      document.documentElement.style.setProperty(
        "--region-color-dim",
        `${region.color}55`,
      );
    } else {
      document.documentElement.style.setProperty(
        "--region-color",
        "transparent",
      );
      document.documentElement.style.setProperty(
        "--region-color-dim",
        "rgba(30, 30, 50, 0.3)",
      );
    }
  }, [region]);

  const handleLeftGeometry = useCallback((geo: THREE.BufferGeometry) => {
    setLeftGeometry(geo);
  }, []);

  const handleRightGeometry = useCallback((geo: THREE.BufferGeometry) => {
    setRightGeometry(geo);
  }, []);

  return (
    <div className="relative w-full h-screen overflow-hidden">
      <Header />

      {/* Main content area */}
      <div className="absolute inset-0 z-0 flex">
        {/* Left column: 3D brain (full width when home, left portion when selected) */}
        <div
          className="relative h-full transition-all duration-1000"
          style={{
            width: selectedRegion ? "45%" : "100%",
            transitionTimingFunction: CSS_EASINGS.calmMove,
          }}
        >
          {/* Full brain scene — always present */}
          <div
            className="absolute inset-0 transition-opacity duration-700"
            style={{
              opacity: selectedRegion ? 0.15 : 1,
              transitionTimingFunction: CSS_EASINGS.calmFade,
            }}
          >
            <BrainScene
              regionMap={regionMap}
              onLeftGeometryReady={handleLeftGeometry}
              onRightGeometryReady={handleRightGeometry}
            />
          </div>

          {/* Isolated region piece — shown when selected */}
          {selectedRegion && (
            <div
              className="absolute inset-0 flex flex-col items-center justify-center pb-16"
            >
              <IsolatedRegion
                regionId={selectedRegion}
                leftGeometry={leftGeometry}
                rightGeometry={rightGeometry}
                regionMap={regionMap}
              />

              {/* Region name below the 3D piece */}
              <div className="text-center mt-4 card-enter">
                <div className="flex items-center justify-center gap-3 mb-1">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ background: region?.color }}
                  />
                  <h2
                    className="text-2xl md:text-3xl font-bold"
                    style={{ color: region?.color }}
                  >
                    {region?.name}
                  </h2>
                </div>
                <p className="text-sm text-white/50 italic">
                  {region?.subtitle}
                </p>
              </div>

              {/* Tour controls below region name */}
              {tourIndex !== null && (
                <div className="mt-6 card-enter" style={{ animationDelay: "200ms" }}>
                  <TourControls />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right column: Glass card info panel */}
        <div
          className="h-full transition-all duration-1000 overflow-hidden"
          style={{
            width: selectedRegion ? "55%" : "0%",
            opacity: selectedRegion ? 1 : 0,
            transitionTimingFunction: CSS_EASINGS.calmMove,
            background: selectedRegion ? "rgba(10, 10, 15, 0.4)" : "transparent",
          }}
        >
          <RegionPanel />
        </div>
      </div>

      {/* Hover label */}
      <RegionLabel />

      {/* Bottom nav (hidden when region selected) */}
      <RegionNav />
    </div>
  );
}

type BrainExplorerProps = {
  regionMap: RegionMap;
};

export default function BrainExplorer({ regionMap }: BrainExplorerProps) {
  return (
    <BrainNavigationProvider>
      <BrainExplorerInner regionMap={regionMap} />
    </BrainNavigationProvider>
  );
}
