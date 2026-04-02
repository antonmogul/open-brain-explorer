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
};

function HemisphereMesh({
  url,
  hemisphere,
  regionMap,
  position = [0, 0, 0],
}: HemisphereMeshProps) {
  const { scene } = useGLTF(url);
  const meshRef = useRef<THREE.Mesh>(null);
  const { hoveredRegion, selectedRegion, hoverRegion, selectRegion } =
    useBrainNavigation();

  // Build the face→region lookup once
  const faceToRegion = useMemo(
    () => buildFaceToRegionMap(regionMap, hemisphere),
    [regionMap, hemisphere]
  );

  // Extract geometry from the loaded GLB
  const geometry = useMemo(() => {
    let geo: THREE.BufferGeometry | null = null;
    scene.traverse((child) => {
      if (child instanceof THREE.Mesh && child.geometry) {
        geo = child.geometry.clone();
      }
    });

    if (!geo) return null;

    // Convert to non-indexed geometry for proper per-face colouring
    const nonIndexed = (geo as THREE.BufferGeometry).index
      ? (geo as THREE.BufferGeometry).toNonIndexed()
      : (geo as THREE.BufferGeometry);

    // Initialize colour attribute with default grey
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

  // Handle pointer events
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
      />
    </mesh>
  );
}

type BrainModelProps = {
  regionMap: RegionMap;
};

export default function BrainModel({ regionMap }: BrainModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const { selectedRegion } = useBrainNavigation();

  // Slow auto-rotation when no region is selected
  useFrame((_, delta) => {
    if (groupRef.current && !selectedRegion) {
      groupRef.current.rotation.y += delta * 0.15; // ~6 seconds per revolution
    }
  });

  return (
    <group ref={groupRef} rotation={[0, 0, 0]}>
      <HemisphereMesh
        url="/models/brain-left.glb"
        hemisphere="left"
        regionMap={regionMap}
      />
      <HemisphereMesh
        url="/models/brain-right.glb"
        hemisphere="right"
        regionMap={regionMap}
      />
    </group>
  );
}

// Preload the brain models
useGLTF.preload("/models/brain-left.glb");
useGLTF.preload("/models/brain-right.glb");
