"use client";

import { useRef, useEffect, useMemo, useCallback } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { ThreeEvent } from "@react-three/fiber";
import { useBrainNavigation } from "@/hooks/useBrainNavigation";
import { useBrainSettings } from "@/hooks/useBrainSettings";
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
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);
  const { hoveredRegion, selectedRegion, hoverRegion, selectRegion } =
    useBrainNavigation();
  const { settings } = useBrainSettings();

  const faceToRegion = useMemo(
    () => buildFaceToRegionMap(regionMap, hemisphere),
    [regionMap, hemisphere]
  );

  // Store face normals separately so we can recompute sulcal colors without recomputing geometry
  const { geometry, faceNormalsY } = useMemo(() => {
    let geo: THREE.BufferGeometry | null = null;
    scene.traverse((child) => {
      if (child instanceof THREE.Mesh && child.geometry) {
        geo = child.geometry.clone();
      }
    });

    if (!geo) return { geometry: null, faceNormalsY: null };

    const nonIndexed = (geo as THREE.BufferGeometry).index
      ? (geo as THREE.BufferGeometry).toNonIndexed()
      : (geo as THREE.BufferGeometry);

    // Compute face normals
    const pos = nonIndexed.attributes.position;
    const posCount = pos.count;
    const colors = new Float32Array(posCount * 3);
    const faceNormals = new Float32Array(posCount * 3);
    const normalsY = new Float32Array(posCount / 3);
    const v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
    const edge1 = new THREE.Vector3(), edge2 = new THREE.Vector3(), normal = new THREE.Vector3();

    for (let f = 0; f < posCount; f += 3) {
      v0.set(pos.getX(f), pos.getY(f), pos.getZ(f));
      v1.set(pos.getX(f+1), pos.getY(f+1), pos.getZ(f+1));
      v2.set(pos.getX(f+2), pos.getY(f+2), pos.getZ(f+2));
      edge1.subVectors(v1, v0);
      edge2.subVectors(v2, v0);
      normal.crossVectors(edge1, edge2).normalize();

      normalsY[f / 3] = normal.y;

      for (let i = 0; i < 3; i++) {
        faceNormals[(f+i)*3] = normal.x;
        faceNormals[(f+i)*3+1] = normal.y;
        faceNormals[(f+i)*3+2] = normal.z;
      }

      // Initial sulcal coloring (will be recomputed when settings change)
      const brightness = 0.55 + Math.max(0, normal.y) * 0.40;
      const gray = Math.min(0.95, Math.max(0.45, brightness));
      for (let i = 0; i < 3; i++) {
        colors[(f+i)*3] = gray;
        colors[(f+i)*3+1] = gray;
        colors[(f+i)*3+2] = gray;
      }
    }
    nonIndexed.setAttribute("normal", new THREE.BufferAttribute(faceNormals, 3));
    nonIndexed.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return { geometry: nonIndexed, faceNormalsY: normalsY };
  }, [scene]);

  // Notify parent of the geometry for region extraction
  useEffect(() => {
    if (geometry && onGeometryReady) {
      onGeometryReady(geometry);
    }
  }, [geometry, onGeometryReady]);

  // Update colours when hover/selection/settings change
  useEffect(() => {
    if (!geometry || !meshRef.current) return;

    const colors = computeFaceColors(
      geometry,
      faceToRegion,
      hoveredRegion,
      selectedRegion,
      faceNormalsY,
      {
        sulcalMin: settings.sulcalMin,
        sulcalContrast: settings.sulcalContrast,
        brainGray: settings.brainGray,
        hoverIntensity: settings.hoverIntensity,
        dimmedMultiplier: settings.dimmedMultiplier,
      }
    );

    const colorAttr = geometry.attributes.color as THREE.BufferAttribute;
    colorAttr.array.set(colors);
    colorAttr.needsUpdate = true;
  }, [geometry, faceToRegion, faceNormalsY, hoveredRegion, selectedRegion, settings]);

  // Update material when settings change
  useEffect(() => {
    if (!materialRef.current) return;
    materialRef.current.roughness = settings.roughness;
    materialRef.current.metalness = settings.metalness;
    materialRef.current.flatShading = settings.flatShading;
    materialRef.current.needsUpdate = true;
  }, [settings.roughness, settings.metalness, settings.flatShading]);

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
        ref={materialRef}
        vertexColors
        roughness={settings.roughness}
        metalness={settings.metalness}
        side={THREE.DoubleSide}
        flatShading={settings.flatShading}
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
  return (
    <group>
      {/* Orientation is baked into GLB files (fsaverage → Three.js lateral view) */}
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
