"use client";

import { useRef, useMemo, useState } from "react";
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
  const interactionTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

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
    <div className="w-full aspect-square max-w-[200px] md:max-w-[360px] mx-auto">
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
