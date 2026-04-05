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
import { REGION_MAP } from "@/data/regions";
import type { RegionMap } from "@/lib/brain-geometry";
import { CSS_EASINGS } from "@/lib/easing";

type BrainExplorerInnerProps = {
  regionMap: RegionMap;
};

function BrainExplorerInner({ regionMap }: BrainExplorerInnerProps) {
  const { selectedRegion } = useBrainNavigation();
  const [leftGeometry, setLeftGeometry] = useState<THREE.BufferGeometry | null>(null);
  const [rightGeometry, setRightGeometry] = useState<THREE.BufferGeometry | null>(null);

  const region = selectedRegion ? REGION_MAP[selectedRegion] : null;

  useEffect(() => {
    if (region) {
      document.documentElement.style.setProperty("--region-color", region.color);
      document.documentElement.style.setProperty("--region-color-dim", `${region.color}60`);
    } else {
      document.documentElement.style.setProperty("--region-color", "transparent");
      document.documentElement.style.setProperty("--region-color-dim", "rgba(25, 25, 50, 0.25)");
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
      {/* Abstract colour background that shifts with region */}
      <div className="region-bg" />

      <Header />

      {/* Main layout — persistent 75/25 split */}
      <div className="absolute inset-0 z-0 flex">
        {/* Left: 3D viewport — always ~75% */}
        <div
          className="relative h-full transition-all duration-1000"
          style={{
            width: selectedRegion ? "60%" : "75%",
            transitionTimingFunction: CSS_EASINGS.calmMove,
          }}
        >
          {/* Full brain — fades when region selected */}
          <div
            className="absolute inset-0 transition-opacity duration-800"
            style={{
              opacity: selectedRegion ? 0.12 : 1,
              transitionTimingFunction: CSS_EASINGS.calmFade,
            }}
          >
            <BrainScene
              regionMap={regionMap}
              onLeftGeometryReady={handleLeftGeometry}
              onRightGeometryReady={handleRightGeometry}
            />
          </div>

          {/* Isolated region piece + label */}
          {selectedRegion && (
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="flex-1" />

              <IsolatedRegion
                regionId={selectedRegion}
                leftGeometry={leftGeometry}
                rightGeometry={rightGeometry}
                regionMap={regionMap}
              />

              {/* Region name */}
              <div className="text-center mt-2 animate-slide-up" style={{ animationDelay: "200ms" }}>
                <h2
                  className="font-display text-2xl md:text-3xl tracking-tight"
                  style={{ color: region?.color }}
                >
                  {region?.name}
                </h2>
                <p className="text-xs text-white/35 mt-1.5 font-light tracking-wider uppercase">
                  {region?.subtitle}
                </p>
              </div>

              <div className="flex-1" />
            </div>
          )}
        </div>

        {/* Right: Sidebar — always visible */}
        <div
          className="h-full transition-all duration-1000 overflow-hidden flex flex-col"
          style={{
            width: selectedRegion ? "40%" : "25%",
            transitionTimingFunction: CSS_EASINGS.calmMove,
          }}
        >
          <div className="flex-1 overflow-hidden p-5 pt-20">
            {selectedRegion ? <RegionPanel /> : <RegionNav />}
          </div>
        </div>
      </div>

      <RegionLabel />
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
