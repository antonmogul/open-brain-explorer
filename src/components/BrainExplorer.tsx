"use client";

import { BrainNavigationProvider } from "@/hooks/useBrainNavigation";
import BrainScene from "./BrainScene";
import RegionPanel from "./RegionPanel";
import RegionLabel from "./RegionLabel";
import RegionNav from "./RegionNav";
import Header from "./Header";
import type { RegionMap } from "@/lib/brain-geometry";

type BrainExplorerProps = {
  regionMap: RegionMap;
};

export default function BrainExplorer({ regionMap }: BrainExplorerProps) {
  return (
    <BrainNavigationProvider>
      <div className="relative w-full h-screen overflow-hidden">
        {/* Header / Title */}
        <Header />

        {/* 3D Brain Scene — fills the viewport */}
        <div className="absolute inset-0 z-0">
          <BrainScene regionMap={regionMap} />
        </div>

        {/* Hover label */}
        <RegionLabel />

        {/* Detail panel (slides from right) */}
        <RegionPanel />

        {/* Bottom nav */}
        <RegionNav />
      </div>
    </BrainNavigationProvider>
  );
}
