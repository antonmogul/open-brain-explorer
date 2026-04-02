# Brain Explorer Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the brain explorer with glass-morphism UI, dynamic gradient backgrounds, region break-away 3D interaction, and guided sequential tour.

**Architecture:** Three-state app (home, hover, region-selected) with a split layout on selection: left column shows the isolated spinning region piece + title, right column shows glass info cards. Tour navigation enables sequential region-to-region transitions with cinematic Calm-style animations. Region geometry is extracted at runtime from existing face-index mapping.

**Tech Stack:** Next.js 16, React 19, Three.js 0.183, React Three Fiber 9, React Three Drei 10, Tailwind CSS 4, TypeScript 5.9

---

## File Structure

### New Files
- `src/components/GlassCard.tsx` — Reusable glass-morphism card component
- `src/components/TourControls.tsx` — Prev/next arrows + progress indicator
- `src/components/IsolatedRegion.tsx` — The break-away region 3D piece with its own spin controls
- `src/lib/easing.ts` — Calm-style easing functions for Three.js animations
- `src/lib/extract-region.ts` — Extract region geometry from hemisphere meshes

### Modified Files
- `src/app/globals.css` — Glass card CSS, animation curves as custom properties, gradient background
- `src/components/BrainExplorer.tsx` — New split layout (left 3D column / right cards column)
- `src/components/BrainModel.tsx` — Break-away animation, dim-on-select, scale/reposition
- `src/components/BrainScene.tsx` — Handle isolated region rendering, adjust camera/lighting
- `src/components/Header.tsx` — Simplify to "Parts of the Brain" + back button
- `src/components/RegionLabel.tsx` — Glass styling update
- `src/components/RegionNav.tsx` — Glass pill redesign, horizontal scroll
- `src/components/RegionPanel.tsx` — Complete rewrite as glass card stack
- `src/hooks/useBrainNavigation.ts` — Add tour state, next/prev, tour order
- `src/data/regions.ts` — Add TOUR_ORDER array

---

## Task 1: Animation Easing Utilities

**Files:**
- Create: `src/lib/easing.ts`

- [ ] **Step 1: Create the easing module**

```typescript
// src/lib/easing.ts

/**
 * Calm-style easing functions for Three.js animations.
 * Designed to feel organic and meditative — gentle acceleration,
 * smooth coast, soft landing.
 */

/** Camera moves, brain repositioning, region return flight */
export function calmMove(t: number): number {
  // cubic-bezier(0.25, 0.1, 0.25, 1.0) approximation
  return t < 0.5
    ? 4 * t * t * t
    : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** Background fades, opacity transitions, card reveals */
export function calmFade(t: number): number {
  // cubic-bezier(0.4, 0.0, 0.2, 1.0) — Material Design's standard curve
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return t < 0.5
    ? 2 * t * t
    : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

/** Region piece arriving — gentle overshoot then settle */
export function calmSpring(t: number): number {
  // cubic-bezier(0.34, 1.56, 0.64, 1.0) approximation
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const c4 = (2 * Math.PI) / 4.5;
  return t < 0.5
    ? (1 - Math.cos(t * Math.PI)) / 2
    : 1 + (Math.cos((1 - t) * c4) * Math.pow(1 - t, 1.5)) * 0.15;
}

/** CSS cubic-bezier values for use in style attributes */
export const CSS_EASINGS = {
  calmMove: 'cubic-bezier(0.25, 0.1, 0.25, 1.0)',
  calmFade: 'cubic-bezier(0.4, 0.0, 0.2, 1.0)',
  calmSpring: 'cubic-bezier(0.34, 1.56, 0.64, 1.0)',
} as const;

/** Standard durations in ms */
export const DURATIONS = {
  backgroundTransition: 800,
  brainReposition: 1000,
  regionBreakAway: 900,
  regionReassembly: 700,
  cardSlideIn: 600,
  cardStagger: 80,
  cardSlideOut: 300,
  hoverHighlight: 400,
  navPillHover: 250,
  tourTransitionTotal: 2200,
} as const;

/**
 * Animate a value from 0 to 1 over a duration, calling onUpdate each frame.
 * Returns a cancel function.
 */
export function animate(
  duration: number,
  easingFn: (t: number) => number,
  onUpdate: (easedT: number) => void,
  onComplete?: () => void,
): () => void {
  const startTime = performance.now();
  let rafId: number;
  let cancelled = false;

  const tick = (now: number) => {
    if (cancelled) return;
    const elapsed = now - startTime;
    const rawT = Math.min(elapsed / duration, 1);
    const easedT = easingFn(rawT);
    onUpdate(easedT);
    if (rawT < 1) {
      rafId = requestAnimationFrame(tick);
    } else {
      onComplete?.();
    }
  };

  rafId = requestAnimationFrame(tick);

  return () => {
    cancelled = true;
    cancelAnimationFrame(rafId);
  };
}
```

- [ ] **Step 2: Verify it compiles**

Run: `npx tsc --noEmit src/lib/easing.ts 2>&1 || echo "Check errors"`

- [ ] **Step 3: Commit**

```bash
git add src/lib/easing.ts
git commit -m "feat: add Calm-style easing utilities for animations"
```

---

## Task 2: Region Geometry Extraction

**Files:**
- Create: `src/lib/extract-region.ts`

- [ ] **Step 1: Create the extraction module**

This module extracts the faces belonging to a specific region from the full hemisphere geometry, creating a standalone BufferGeometry that can be rendered independently (the "break-away" piece).

```typescript
// src/lib/extract-region.ts
import * as THREE from "three";
import type { RegionMap } from "@/lib/brain-geometry";

export type ExtractedRegion = {
  geometry: THREE.BufferGeometry;
  centroid: THREE.Vector3;
};

/**
 * Extract faces belonging to a region from a hemisphere's non-indexed geometry.
 * Returns a new BufferGeometry containing only those faces, plus the centroid
 * (used to position the piece relative to the full brain).
 */
export function extractRegionGeometry(
  sourceGeometry: THREE.BufferGeometry,
  regionMap: RegionMap,
  regionId: string,
  hemisphere: "left" | "right",
): ExtractedRegion | null {
  const faceIndices = regionMap[regionId]?.[hemisphere];
  if (!faceIndices || faceIndices.length === 0) return null;

  const srcPos = sourceGeometry.attributes.position;
  const srcNormal = sourceGeometry.attributes.normal;
  const vertexCount = faceIndices.length * 3; // 3 vertices per face

  const positions = new Float32Array(vertexCount * 3);
  const normals = new Float32Array(vertexCount * 3);

  let sumX = 0, sumY = 0, sumZ = 0;

  for (let i = 0; i < faceIndices.length; i++) {
    const faceIdx = faceIndices[i];
    for (let v = 0; v < 3; v++) {
      const srcVertIdx = faceIdx * 3 + v;
      const dstVertIdx = i * 3 + v;

      const x = srcPos.getX(srcVertIdx);
      const y = srcPos.getY(srcVertIdx);
      const z = srcPos.getZ(srcVertIdx);

      positions[dstVertIdx * 3] = x;
      positions[dstVertIdx * 3 + 1] = y;
      positions[dstVertIdx * 3 + 2] = z;

      sumX += x;
      sumY += y;
      sumZ += z;

      if (srcNormal) {
        normals[dstVertIdx * 3] = srcNormal.getX(srcVertIdx);
        normals[dstVertIdx * 3 + 1] = srcNormal.getY(srcVertIdx);
        normals[dstVertIdx * 3 + 2] = srcNormal.getZ(srcVertIdx);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  if (srcNormal) {
    geometry.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  } else {
    geometry.computeVertexNormals();
  }

  const totalVerts = faceIndices.length * 3;
  const centroid = new THREE.Vector3(
    sumX / totalVerts,
    sumY / totalVerts,
    sumZ / totalVerts,
  );

  return { geometry, centroid };
}

/**
 * Extract region faces from BOTH hemispheres and merge into one geometry.
 * Used for regions that span both hemispheres (most cortical regions).
 */
export function extractRegionFromBothHemispheres(
  leftGeometry: THREE.BufferGeometry,
  rightGeometry: THREE.BufferGeometry,
  regionMap: RegionMap,
  regionId: string,
): ExtractedRegion | null {
  const leftResult = extractRegionGeometry(leftGeometry, regionMap, regionId, "left");
  const rightResult = extractRegionGeometry(rightGeometry, regionMap, regionId, "right");

  if (!leftResult && !rightResult) return null;
  if (!leftResult) return rightResult;
  if (!rightResult) return leftResult;

  // Merge both geometries
  const merged = mergeBufferGeometries(leftResult.geometry, rightResult.geometry);
  const centroid = new THREE.Vector3()
    .addVectors(leftResult.centroid, rightResult.centroid)
    .multiplyScalar(0.5);

  return { geometry: merged, centroid };
}

function mergeBufferGeometries(
  a: THREE.BufferGeometry,
  b: THREE.BufferGeometry,
): THREE.BufferGeometry {
  const aPos = a.attributes.position;
  const bPos = b.attributes.position;
  const aNorm = a.attributes.normal;
  const bNorm = b.attributes.normal;

  const totalVerts = aPos.count + bPos.count;
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);

  positions.set(new Float32Array(aPos.array), 0);
  positions.set(new Float32Array(bPos.array), aPos.count * 3);

  if (aNorm && bNorm) {
    normals.set(new Float32Array(aNorm.array), 0);
    normals.set(new Float32Array(bNorm.array), aNorm.count * 3);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(normals, 3));

  return geometry;
}
```

- [ ] **Step 2: Verify it compiles**

Run: `npx tsc --noEmit`

- [ ] **Step 3: Commit**

```bash
git add src/lib/extract-region.ts
git commit -m "feat: add region geometry extraction for break-away effect"
```

---

## Task 3: Tour State in Navigation Hook

**Files:**
- Modify: `src/hooks/useBrainNavigation.ts`
- Modify: `src/data/regions.ts`

- [ ] **Step 1: Add TOUR_ORDER to regions data**

Add to the end of `src/data/regions.ts`:

```typescript
/** Tour order: evolutionary importance, front-to-back */
export const TOUR_ORDER: string[] = [
  "prefrontal-cortex",
  "brocas-area",
  "wernickes-area",
  "motor-cortex",
  "somatosensory-cortex",
  "visual-cortex",
  "auditory-cortex",
  "hippocampus",
  "amygdala",
  "cerebellum",
  "brain-stem",
];
```

- [ ] **Step 2: Rewrite useBrainNavigation with tour support**

Replace the full contents of `src/hooks/useBrainNavigation.ts`:

```typescript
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
  /** Index into TOUR_ORDER, or null if no tour active */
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
      // Set tour index if this region is in the tour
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
    if (nextIdx >= TOUR_ORDER.length) return; // already at end
    setIsTransitioning(true);
    setTourIndex(nextIdx);
    setSelectedRegion(TOUR_ORDER[nextIdx]);
    setHoveredRegion(null);
    setTimeout(() => setIsTransitioning(false), 2200);
  }, [isTransitioning, tourIndex]);

  const tourPrev = useCallback(() => {
    if (isTransitioning || tourIndex === null) return;
    const prevIdx = tourIndex - 1;
    if (prevIdx < 0) return; // already at start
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
```

- [ ] **Step 3: Verify it compiles**

Run: `npx tsc --noEmit`

- [ ] **Step 4: Commit**

```bash
git add src/data/regions.ts src/hooks/useBrainNavigation.ts
git commit -m "feat: add tour state and navigation to brain hook"
```

---

## Task 4: CSS Foundation — Glass Styles & Animation Curves

**Files:**
- Modify: `src/app/globals.css`

- [ ] **Step 1: Rewrite globals.css**

Replace the full contents of `src/app/globals.css`:

```css
@import "tailwindcss";

:root {
  --background: #0a0a0f;
  --foreground: #ededed;

  /* Calm-style easing curves */
  --ease-calm-move: cubic-bezier(0.25, 0.1, 0.25, 1.0);
  --ease-calm-fade: cubic-bezier(0.4, 0.0, 0.2, 1.0);
  --ease-calm-spring: cubic-bezier(0.34, 1.56, 0.64, 1.0);

  /* Region background gradient — set dynamically via JS */
  --region-color: transparent;
  --region-color-dim: transparent;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html,
body {
  height: 100%;
  overflow: hidden;
  background: var(--background);
  color: var(--foreground);
  font-family:
    "Inter",
    -apple-system,
    BlinkMacSystemFont,
    "Segoe UI",
    Roboto,
    sans-serif;
}

/* Dynamic gradient background — transitions when region is selected */
body::before {
  content: "";
  position: fixed;
  inset: 0;
  background: radial-gradient(
    ellipse at 50% 40%,
    var(--region-color-dim, rgba(30, 30, 50, 0.3)) 0%,
    var(--background) 70%
  );
  transition: background 800ms var(--ease-calm-fade);
  pointer-events: none;
  z-index: 0;
}

/* Glass card base */
.glass {
  background: rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
}

.glass-strong {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 16px;
}

/* Glass pill (for nav items) */
.glass-pill {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 9999px;
  transition:
    background 250ms var(--ease-calm-fade),
    border-color 250ms var(--ease-calm-fade),
    transform 250ms var(--ease-calm-fade),
    box-shadow 250ms var(--ease-calm-fade);
}

.glass-pill:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: translateY(-1px);
}

/* Card enter/exit animations */
@keyframes cardSlideIn {
  from {
    opacity: 0;
    transform: translateY(24px) scale(0.97);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes cardSlideOut {
  from {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
  to {
    opacity: 0;
    transform: translateY(-12px) scale(0.98);
  }
}

.card-enter {
  animation: cardSlideIn 600ms var(--ease-calm-fade) both;
}

/* Custom scrollbar for panels */
.panel-scroll::-webkit-scrollbar {
  width: 4px;
}
.panel-scroll::-webkit-scrollbar-track {
  background: transparent;
}
.panel-scroll::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.12);
  border-radius: 2px;
}
.panel-scroll::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.2);
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/globals.css
git commit -m "feat: add glass-morphism CSS and Calm easing custom properties"
```

---

## Task 5: GlassCard Component

**Files:**
- Create: `src/components/GlassCard.tsx`

- [ ] **Step 1: Create the component**

```tsx
// src/components/GlassCard.tsx
"use client";

import type { ReactNode } from "react";

type GlassCardProps = {
  children: ReactNode;
  regionColor?: string;
  /** Stagger index for entrance animation delay */
  index?: number;
  className?: string;
  variant?: "default" | "highlight";
};

export default function GlassCard({
  children,
  regionColor,
  index = 0,
  className = "",
  variant = "default",
}: GlassCardProps) {
  const borderColor = regionColor
    ? `${regionColor}30`
    : "rgba(255, 255, 255, 0.1)";

  const bgColor =
    variant === "highlight" && regionColor
      ? `${regionColor}12`
      : variant === "highlight"
        ? "rgba(255, 255, 255, 0.08)"
        : "rgba(255, 255, 255, 0.06)";

  return (
    <div
      className={`glass card-enter ${className}`}
      style={{
        borderColor,
        background: bgColor,
        animationDelay: `${index * 80}ms`,
      }}
    >
      {children}
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/GlassCard.tsx
git commit -m "feat: add reusable GlassCard component"
```

---

## Task 6: TourControls Component

**Files:**
- Create: `src/components/TourControls.tsx`

- [ ] **Step 1: Create the component**

```tsx
// src/components/TourControls.tsx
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
```

- [ ] **Step 2: Commit**

```bash
git add src/components/TourControls.tsx
git commit -m "feat: add tour prev/next controls with progress dots"
```

---

## Task 7: IsolatedRegion 3D Component

**Files:**
- Create: `src/components/IsolatedRegion.tsx`

- [ ] **Step 1: Create the component**

This renders the extracted region piece as a standalone spinnable 3D object.

```tsx
// src/components/IsolatedRegion.tsx
"use client";

import { useRef, useMemo, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { extractRegionFromBothHemispheres } from "@/lib/extract-region";
import type { RegionMap } from "@/lib/brain-geometry";
import { REGION_MAP } from "@/data/regions";

type IsolatedRegionMeshProps = {
  regionId: string;
  leftGeometry: THREE.BufferGeometry | null;
  rightGeometry: THREE.BufferGeometry | null;
  regionMap: RegionMap;
  color: string;
};

function IsolatedRegionMesh({
  regionId,
  leftGeometry,
  rightGeometry,
  regionMap,
  color,
}: IsolatedRegionMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [isUserInteracting, setIsUserInteracting] = useState(false);
  const interactionTimeout = useRef<ReturnType<typeof setTimeout>>();

  const extracted = useMemo(() => {
    if (!leftGeometry || !rightGeometry) return null;
    return extractRegionFromBothHemispheres(
      leftGeometry,
      rightGeometry,
      regionMap,
      regionId,
    );
  }, [leftGeometry, rightGeometry, regionMap, regionId]);

  // Center the geometry on its own centroid so it rotates around its center
  const centeredGeometry = useMemo(() => {
    if (!extracted) return null;
    const geo = extracted.geometry.clone();
    geo.translate(-extracted.centroid.x, -extracted.centroid.y, -extracted.centroid.z);
    geo.computeBoundingSphere();
    return geo;
  }, [extracted]);

  // Auto-rotate slowly when user isn't dragging
  useFrame((_, delta) => {
    if (meshRef.current && !isUserInteracting) {
      meshRef.current.rotation.y += delta * 0.3;
    }
  });

  if (!centeredGeometry) return null;

  // Scale to fit nicely — compute bounding sphere and normalize
  const scale = centeredGeometry.boundingSphere
    ? 12 / centeredGeometry.boundingSphere.radius
    : 1;

  return (
    <>
      <mesh ref={meshRef} geometry={centeredGeometry} scale={scale}>
        <meshStandardMaterial
          color={color}
          roughness={0.5}
          metalness={0.1}
          side={THREE.DoubleSide}
        />
      </mesh>
      <OrbitControls
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.05}
        onStart={() => {
          setIsUserInteracting(true);
          clearTimeout(interactionTimeout.current);
        }}
        onEnd={() => {
          interactionTimeout.current = setTimeout(
            () => setIsUserInteracting(false),
            2000,
          );
        }}
      />
    </>
  );
}

type IsolatedRegionProps = {
  regionId: string;
  leftGeometry: THREE.BufferGeometry | null;
  rightGeometry: THREE.BufferGeometry | null;
  regionMap: RegionMap;
};

export default function IsolatedRegion({
  regionId,
  leftGeometry,
  rightGeometry,
  regionMap,
}: IsolatedRegionProps) {
  const region = REGION_MAP[regionId];
  if (!region) return null;

  return (
    <div className="w-full aspect-square max-w-[360px] mx-auto">
      <Canvas
        camera={{ position: [0, 0, 28], fov: 40 }}
        style={{ background: "transparent" }}
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 2]}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[-3, 5, 4]} intensity={0.8} />
        <directionalLight position={[3, -2, -3]} intensity={0.3} />
        <IsolatedRegionMesh
          regionId={regionId}
          leftGeometry={leftGeometry}
          rightGeometry={rightGeometry}
          regionMap={regionMap}
          color={region.color}
        />
      </Canvas>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/IsolatedRegion.tsx
git commit -m "feat: add IsolatedRegion 3D component for break-away display"
```

---

## Task 8: Header Redesign

**Files:**
- Modify: `src/components/Header.tsx`

- [ ] **Step 1: Rewrite Header.tsx**

Replace the full contents:

```tsx
// src/components/Header.tsx
"use client";

import { useBrainNavigation } from "@/hooks/useBrainNavigation";

export default function Header() {
  const { selectedRegion, goHome } = useBrainNavigation();

  return (
    <header className="fixed top-0 left-0 right-0 z-20 pointer-events-none">
      <div className="px-6 py-5 flex items-center justify-between">
        {selectedRegion ? (
          <button
            onClick={goHome}
            className="pointer-events-auto flex items-center gap-2 text-sm text-white/60
              hover:text-white transition-colors duration-300 cursor-pointer glass-pill px-4 py-2"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M10 12L6 8L10 4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Back
          </button>
        ) : (
          <h1 className="text-lg font-semibold tracking-wide text-white/80">
            Parts of the Brain
          </h1>
        )}
      </div>
    </header>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/Header.tsx
git commit -m "feat: simplify header to title only with glass back button"
```

---

## Task 9: RegionNav Glass Pill Redesign

**Files:**
- Modify: `src/components/RegionNav.tsx`

- [ ] **Step 1: Rewrite RegionNav.tsx**

Replace the full contents:

```tsx
// src/components/RegionNav.tsx
"use client";

import { useBrainNavigation } from "@/hooks/useBrainNavigation";
import { REGIONS } from "@/data/regions";

export default function RegionNav() {
  const {
    selectedRegion,
    hoveredRegion,
    hoverRegion,
    selectRegion,
    startTour,
  } = useBrainNavigation();

  // Hide nav when a region is selected (the detail view takes over)
  if (selectedRegion) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-20 pointer-events-none">
      <div className="px-4 pb-6 pt-16"
        style={{
          background:
            "linear-gradient(to top, rgba(10, 10, 15, 0.85) 0%, rgba(10, 10, 15, 0.4) 50%, transparent 100%)",
        }}
      >
        <nav className="flex gap-2.5 overflow-x-auto justify-center pb-1 max-w-6xl mx-auto pointer-events-auto">
          {/* Start Tour pill */}
          <button
            onClick={startTour}
            className="glass-pill px-4 py-2 text-xs md:text-sm whitespace-nowrap cursor-pointer
              shrink-0 text-white/70 hover:text-white font-medium"
          >
            Start Tour
          </button>

          {/* Divider */}
          <div className="w-px h-8 bg-white/10 shrink-0 self-center" />

          {REGIONS.map((region) => {
            const isHovered = hoveredRegion === region.id;

            return (
              <button
                key={region.id}
                onClick={() => selectRegion(region.id)}
                onMouseEnter={() => hoverRegion(region.id)}
                onMouseLeave={() => hoverRegion(null)}
                className="glass-pill px-4 py-2 text-xs md:text-sm whitespace-nowrap cursor-pointer shrink-0
                  flex items-center gap-2"
                style={{
                  color: isHovered ? region.color : "rgba(255,255,255,0.6)",
                  borderColor: isHovered
                    ? `${region.color}30`
                    : "rgba(255, 255, 255, 0.08)",
                  background: isHovered
                    ? `${region.color}12`
                    : "rgba(255, 255, 255, 0.05)",
                }}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0 transition-colors duration-300"
                  style={{
                    background: isHovered ? region.color : "rgba(255,255,255,0.25)",
                  }}
                />
                {region.name}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/RegionNav.tsx
git commit -m "feat: redesign RegionNav with glass pills and start tour"
```

---

## Task 10: RegionLabel Glass Update

**Files:**
- Modify: `src/components/RegionLabel.tsx`

- [ ] **Step 1: Update RegionLabel with glass styling**

Replace the full contents:

```tsx
// src/components/RegionLabel.tsx
"use client";

import { useBrainNavigation } from "@/hooks/useBrainNavigation";
import { REGION_MAP } from "@/data/regions";

export default function RegionLabel() {
  const { hoveredRegion, selectedRegion } = useBrainNavigation();

  // Only show label on hover when no region is selected
  if (!hoveredRegion || selectedRegion) return null;

  const region = REGION_MAP[hoveredRegion];
  if (!region) return null;

  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
      <div
        className="glass px-5 py-3 text-center"
        style={{
          borderColor: `${region.color}30`,
        }}
      >
        <p className="text-sm font-medium text-white/90">{region.name}</p>
        <p className="text-xs text-white/50 mt-0.5">{region.subtitle}</p>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/RegionLabel.tsx
git commit -m "feat: update RegionLabel with glass styling"
```

---

## Task 11: RegionPanel Rewrite as Glass Card Stack

**Files:**
- Modify: `src/components/RegionPanel.tsx`

- [ ] **Step 1: Rewrite RegionPanel as glass card layout**

Replace the full contents:

```tsx
// src/components/RegionPanel.tsx
"use client";

import { useBrainNavigation } from "@/hooks/useBrainNavigation";
import { REGION_MAP } from "@/data/regions";
import GlassCard from "./GlassCard";
import TourControls from "./TourControls";

export default function RegionPanel() {
  const { selectedRegion, tourIndex } = useBrainNavigation();

  const region = selectedRegion ? REGION_MAP[selectedRegion] : null;

  if (!region) return null;

  return (
    <div className="h-full overflow-y-auto panel-scroll py-8 px-6 lg:px-8">
      {/* Region title */}
      <div className="mb-6 card-enter">
        <h2
          className="text-3xl md:text-4xl font-bold leading-tight"
          style={{ color: region.color }}
        >
          {region.name}
        </h2>
        <p className="text-base text-white/50 mt-1 italic">
          {region.subtitle}
        </p>
      </div>

      {/* Location card */}
      <GlassCard regionColor={region.color} index={0} className="p-5 mb-4">
        <div className="flex gap-3">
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
      </GlassCard>

      {/* Key Functions card */}
      <GlassCard regionColor={region.color} index={1} className="p-5 mb-4">
        <h3 className="text-xs uppercase tracking-widest text-white/40 font-semibold mb-3">
          Key Functions
        </h3>
        <ul className="space-y-2">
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
      </GlassCard>

      {/* Description card */}
      <GlassCard regionColor={region.color} index={2} className="p-5 mb-4">
        <div className="space-y-4">
          {region.content.description.split("\n\n").map((paragraph, i) => (
            <p
              key={i}
              className="text-sm text-white/70 leading-relaxed"
            >
              {paragraph}
            </p>
          ))}
        </div>
      </GlassCard>

      {/* Fun Fact card */}
      <GlassCard
        regionColor={region.color}
        index={3}
        className="p-5 mb-6"
        variant="highlight"
      >
        <p className="text-xs uppercase tracking-widest text-white/40 font-semibold mb-2">
          Fun Fact
        </p>
        <p className="text-sm text-white/80 leading-relaxed">
          {region.content.funFact}
        </p>
      </GlassCard>

      {/* Tour controls */}
      {tourIndex !== null && (
        <div className="flex justify-center mt-4 mb-8 card-enter" style={{ animationDelay: "320ms" }}>
          <TourControls />
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/RegionPanel.tsx
git commit -m "feat: rewrite RegionPanel as glass card stack with tour controls"
```

---

## Task 12: BrainModel — Expose Geometries & Handle Dim State

**Files:**
- Modify: `src/components/BrainModel.tsx`

- [ ] **Step 1: Rewrite BrainModel to expose hemisphere geometries and support dim state**

Replace the full contents:

```tsx
// src/components/BrainModel.tsx
"use client";

import { useRef, useEffect, useMemo, useCallback } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { ThreeEvent, useFrame } from "@react-three/fiber";
import { useBrainNavigation } from "@/hooks/useBrainNavigation";
import {
  buildFaceToRegionMap,
  computeFaceColors,
  getRegionFromFaceIndex,
  type RegionMap,
} from "@/lib/brain-geometry";

type HemisphereMeshProps = {
  url: string;
  hemisphere: "left" | "right";
  regionMap: RegionMap;
  position?: [number, number, number];
  onGeometryReady?: (geo: THREE.BufferGeometry) => void;
};

function HemisphereMesh({
  url,
  hemisphere,
  regionMap,
  position = [0, 0, 0],
  onGeometryReady,
}: HemisphereMeshProps) {
  const { scene } = useGLTF(url);
  const meshRef = useRef<THREE.Mesh>(null);
  const { hoveredRegion, selectedRegion, hoverRegion, selectRegion } =
    useBrainNavigation();

  const faceToRegion = useMemo(
    () => buildFaceToRegionMap(regionMap, hemisphere),
    [regionMap, hemisphere]
  );

  const geometry = useMemo(() => {
    let geo: THREE.BufferGeometry | null = null;
    scene.traverse((child) => {
      if (child instanceof THREE.Mesh && child.geometry) {
        geo = child.geometry.clone();
      }
    });

    if (!geo) return null;

    const nonIndexed = (geo as THREE.BufferGeometry).index
      ? (geo as THREE.BufferGeometry).toNonIndexed()
      : (geo as THREE.BufferGeometry);

    const posCount = nonIndexed.attributes.position.count;
    const colors = new Float32Array(posCount * 3);
    for (let i = 0; i < posCount; i++) {
      colors[i * 3] = 0.78;
      colors[i * 3 + 1] = 0.78;
      colors[i * 3 + 2] = 0.78;
    }
    nonIndexed.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    nonIndexed.computeVertexNormals();
    return nonIndexed;
  }, [scene]);

  // Notify parent of the geometry for region extraction
  useEffect(() => {
    if (geometry && onGeometryReady) {
      onGeometryReady(geometry);
    }
  }, [geometry, onGeometryReady]);

  // Update colours when hover/selection changes
  useEffect(() => {
    if (!geometry || !meshRef.current) return;

    const colors = computeFaceColors(
      geometry,
      faceToRegion,
      hoveredRegion,
      selectedRegion
    );

    const colorAttr = geometry.attributes.color as THREE.BufferAttribute;
    colorAttr.array.set(colors);
    colorAttr.needsUpdate = true;
  }, [geometry, faceToRegion, hoveredRegion, selectedRegion]);

  const onPointerMove = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      if (e.faceIndex != null) {
        const region = getRegionFromFaceIndex(e.faceIndex, faceToRegion);
        hoverRegion(region);
      }
    },
    [faceToRegion, hoverRegion]
  );

  const onPointerOut = useCallback(() => {
    hoverRegion(null);
  }, [hoverRegion]);

  const onClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      if (e.faceIndex != null) {
        const region = getRegionFromFaceIndex(e.faceIndex, faceToRegion);
        if (region) {
          selectRegion(region);
        }
      }
    },
    [faceToRegion, selectRegion]
  );

  if (!geometry) return null;

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      position={position}
      onPointerMove={onPointerMove}
      onPointerOut={onPointerOut}
      onClick={onClick}
    >
      <meshStandardMaterial
        vertexColors
        roughness={0.65}
        metalness={0.05}
        side={THREE.DoubleSide}
        transparent
      />
    </mesh>
  );
}

type BrainModelProps = {
  regionMap: RegionMap;
  onLeftGeometryReady?: (geo: THREE.BufferGeometry) => void;
  onRightGeometryReady?: (geo: THREE.BufferGeometry) => void;
};

export default function BrainModel({
  regionMap,
  onLeftGeometryReady,
  onRightGeometryReady,
}: BrainModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const { selectedRegion } = useBrainNavigation();

  // Slow auto-rotation when no region is selected
  useFrame((_, delta) => {
    if (groupRef.current && !selectedRegion) {
      groupRef.current.rotation.y += delta * 0.15;
    }
  });

  return (
    <group ref={groupRef} rotation={[0, 0, 0]}>
      <HemisphereMesh
        url="/models/brain-left.glb"
        hemisphere="left"
        regionMap={regionMap}
        onGeometryReady={onLeftGeometryReady}
      />
      <HemisphereMesh
        url="/models/brain-right.glb"
        hemisphere="right"
        regionMap={regionMap}
        onGeometryReady={onRightGeometryReady}
      />
    </group>
  );
}

useGLTF.preload("/models/brain-left.glb");
useGLTF.preload("/models/brain-right.glb");
```

- [ ] **Step 2: Commit**

```bash
git add src/components/BrainModel.tsx
git commit -m "feat: expose hemisphere geometries from BrainModel for region extraction"
```

---

## Task 13: BrainScene — Lift Geometry State & Fix Squash

**Files:**
- Modify: `src/components/BrainScene.tsx`

- [ ] **Step 1: Rewrite BrainScene with geometry lifting and camera fix**

Replace the full contents:

```tsx
// src/components/BrainScene.tsx
"use client";

import { Suspense, useRef, useEffect, useCallback, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import BrainModel from "./BrainModel";
import { useBrainNavigation } from "@/hooks/useBrainNavigation";
import { REGION_MAP } from "@/data/regions";
import type { RegionMap } from "@/lib/brain-geometry";
import { animate, calmMove } from "@/lib/easing";

function CameraController() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { selectedRegion } = useBrainNavigation();
  const cancelRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!controlsRef.current) return;
    const controls = controlsRef.current;

    // Cancel any in-progress animation
    cancelRef.current?.();

    if (selectedRegion) {
      const region = REGION_MAP[selectedRegion];
      if (!region) return;

      const targetPos = new THREE.Vector3(...region.cameraPosition);
      const targetLookAt = new THREE.Vector3(...region.cameraTarget);
      const startPos = controls.object.position.clone();
      const startTarget = controls.target.clone();

      cancelRef.current = animate(1000, calmMove, (t) => {
        controls.object.position.lerpVectors(startPos, targetPos, t);
        controls.target.lerpVectors(startTarget, targetLookAt, t);
        controls.update();
      });
    } else {
      const homePos = new THREE.Vector3(0, 8, 50);
      const homeTarget = new THREE.Vector3(0, 0, 0);
      const startPos = controls.object.position.clone();
      const startTarget = controls.target.clone();

      cancelRef.current = animate(800, calmMove, (t) => {
        controls.object.position.lerpVectors(startPos, homePos, t);
        controls.target.lerpVectors(startTarget, homeTarget, t);
        controls.update();
      });
    }

    return () => { cancelRef.current?.(); };
  }, [selectedRegion]);

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      enableZoom={true}
      minDistance={25}
      maxDistance={100}
      enableDamping
      dampingFactor={0.08}
    />
  );
}

function LoadingFallback() {
  return (
    <mesh>
      <sphereGeometry args={[8, 16, 16]} />
      <meshStandardMaterial color="#333" wireframe />
    </mesh>
  );
}

type BrainSceneProps = {
  regionMap: RegionMap;
  onLeftGeometryReady?: (geo: THREE.BufferGeometry) => void;
  onRightGeometryReady?: (geo: THREE.BufferGeometry) => void;
};

export default function BrainScene({
  regionMap,
  onLeftGeometryReady,
  onRightGeometryReady,
}: BrainSceneProps) {
  return (
    <Canvas
      camera={{
        position: [0, 8, 50],
        fov: 50,
        near: 0.1,
        far: 500,
      }}
      style={{ background: "transparent" }}
      gl={{ antialias: true, alpha: true }}
      dpr={[1, 2]}
    >
      {/* Lighting — slightly warmer for glass aesthetic */}
      <ambientLight intensity={0.5} />
      <directionalLight position={[-5, 8, 5]} intensity={0.9} />
      <directionalLight position={[5, -2, -5]} intensity={0.25} />
      <directionalLight position={[0, 10, -8]} intensity={0.15} />

      <CameraController />

      <Suspense fallback={<LoadingFallback />}>
        <BrainModel
          regionMap={regionMap}
          onLeftGeometryReady={onLeftGeometryReady}
          onRightGeometryReady={onRightGeometryReady}
        />
      </Suspense>
    </Canvas>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/BrainScene.tsx
git commit -m "feat: fix camera FOV/position for brain squash, use Calm easing"
```

---

## Task 14: BrainExplorer — New Split Layout with Background Gradient

**Files:**
- Modify: `src/components/BrainExplorer.tsx`

- [ ] **Step 1: Rewrite BrainExplorer with split layout and dynamic background**

Replace the full contents:

```tsx
// src/components/BrainExplorer.tsx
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
import { CSS_EASINGS, DURATIONS } from "@/lib/easing";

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
        `${region.color}25`,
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
              className="absolute inset-0 flex flex-col items-center justify-center"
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
```

- [ ] **Step 2: Verify the app compiles**

Run: `npx next build 2>&1 | tail -20`

- [ ] **Step 3: Commit**

```bash
git add src/components/BrainExplorer.tsx
git commit -m "feat: implement split layout with dynamic gradient background and isolated region display"
```

---

## Task 15: Integration Test & Polish

- [ ] **Step 1: Run dev server and verify all states work**

Run: `npm run dev`

Check:
1. Home state: brain rotates, "Parts of the Brain" title visible, glass pill nav at bottom
2. Hover: regions highlight, glass label appears
3. Click region: background gradient transitions, brain fades, isolated piece appears and spins, glass cards slide in on right
4. Tour: "Start Tour" begins at Prefrontal Cortex, prev/next arrows work, progress dots update
5. Back button returns to home

- [ ] **Step 2: Fix any TypeScript errors**

Run: `npx tsc --noEmit`

- [ ] **Step 3: Fix any lint errors**

Run: `npm run lint`

- [ ] **Step 4: Test responsive behaviour**

Check mobile viewport (< 768px): cards should stack vertically under the 3D piece rather than side-by-side.

- [ ] **Step 5: Final commit**

```bash
git add -A
git commit -m "fix: integration polish and responsive adjustments"
```
