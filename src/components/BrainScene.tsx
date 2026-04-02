"use client";

import { Suspense, useRef, useEffect } from "react";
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
      const homePos = new THREE.Vector3(0, 8, 75);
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
      maxDistance={120}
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
        position: [0, 8, 75],
        fov: 45,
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
