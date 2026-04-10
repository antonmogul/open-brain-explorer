"use client";

import { useState, useEffect, useCallback } from "react";
import type * as THREE from "three";
import { BrainNavigationProvider, useBrainNavigation } from "@/hooks/useBrainNavigation";
import { BrainSettingsProvider } from "@/hooks/useBrainSettings";
import BrainScene from "./BrainScene";
import BrainControls from "./BrainControls";
import IsolatedRegion from "./IsolatedRegion";
import RegionPanel from "./RegionPanel";
import RegionLabel from "./RegionLabel";
import RegionNav from "./RegionNav";
import Header from "./Header";
import { REGION_MAP } from "@/data/regions";
import type { RegionMap } from "@/lib/brain-geometry";
import { CSS_EASINGS } from "@/lib/easing";

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    setIsDesktop(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return isDesktop;
}

type BrainExplorerInnerProps = {
  regionMap: RegionMap;
};

function BrainExplorerInner({ regionMap }: BrainExplorerInnerProps) {
  const { selectedRegion } = useBrainNavigation();
  const isDesktop = useIsDesktop();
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

  // Desktop: percentage-based widths with animation. Mobile: full width, CSS handles it.
  const viewportStyle = isDesktop
    ? { width: selectedRegion ? "60%" : "75%", transitionTimingFunction: CSS_EASINGS.calmMove }
    : {};
  const sidebarStyle = isDesktop
    ? { width: selectedRegion ? "40%" : "25%", transitionTimingFunction: CSS_EASINGS.calmMove }
    : {};

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden">
      <div className="region-bg" />

      <Header />

      {/* Stacked on mobile, side-by-side on desktop */}
      <div className="absolute inset-0 z-0 flex flex-col md:flex-row">
        {/* 3D viewport */}
        <div
          className="relative h-[45dvh] md:h-full w-full md:w-auto shrink-0 transition-all duration-1000"
          style={viewportStyle}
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

          {/* Controls — hidden on mobile */}
          <div className="hidden md:block">
            <BrainControls />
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

              {/* Region name — hidden on mobile (shown in panel instead) */}
              <div className="hidden md:block text-center mt-2 animate-slide-up" style={{ animationDelay: "200ms" }}>
                <h2
                  className="font-display text-3xl tracking-tight"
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

        {/* Sidebar */}
        <div
          className="flex-1 md:flex-none md:h-full transition-all duration-1000 overflow-hidden flex flex-col"
          style={sidebarStyle}
        >
          <div className="flex-1 overflow-hidden p-4 pt-2 md:p-5 md:pt-20">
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
    <BrainSettingsProvider>
      <BrainNavigationProvider>
        <BrainExplorerInner regionMap={regionMap} />
      </BrainNavigationProvider>
    </BrainSettingsProvider>
  );
}
