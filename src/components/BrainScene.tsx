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

function CameraController() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { selectedRegion } = useBrainNavigation();

  useEffect(() => {
    if (!controlsRef.current) return;

    const controls = controlsRef.current;

    if (selectedRegion) {
      const region = REGION_MAP[selectedRegion];
      if (region) {
        // Animate camera to region's camera position
        const targetPos = new THREE.Vector3(...region.cameraPosition);
        const targetLookAt = new THREE.Vector3(...region.cameraTarget);

        // Smooth animation using damping
        const startPos = controls.object.position.clone();
        const startTarget = controls.target.clone();
        const duration = 800;
        const startTime = Date.now();

        const animate = () => {
          const elapsed = Date.now() - startTime;
          const t = Math.min(elapsed / duration, 1);
          // Ease-out cubic
          const eased = 1 - Math.pow(1 - t, 3);

          controls.object.position.lerpVectors(startPos, targetPos, eased);
          controls.target.lerpVectors(startTarget, targetLookAt, eased);
          controls.update();

          if (t < 1) {
            requestAnimationFrame(animate);
          }
        };

        animate();
      }
    } else {
      // Return to home position
      const homePos = new THREE.Vector3(0, 10, 55);
      const homeTarget = new THREE.Vector3(0, 0, 0);

      const startPos = controls.object.position.clone();
      const startTarget = controls.target.clone();
      const duration = 600;
      const startTime = Date.now();

      const animate = () => {
        const elapsed = Date.now() - startTime;
        const t = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);

        controls.object.position.lerpVectors(startPos, homePos, eased);
        controls.target.lerpVectors(startTarget, homeTarget, eased);
        controls.update();

        if (t < 1) {
          requestAnimationFrame(animate);
        }
      };

      animate();
    }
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
};

export default function BrainScene({ regionMap }: BrainSceneProps) {
  return (
    <Canvas
      camera={{
        position: [0, 10, 55],
        fov: 45,
        near: 0.1,
        far: 500,
      }}
      style={{ background: "transparent" }}
      gl={{ antialias: true, alpha: true }}
      dpr={[1, 2]}
    >
      {/* Lighting */}
      <ambientLight intensity={0.5} />
      <directionalLight
        position={[-5, 8, 5]}
        intensity={0.8}
        castShadow={false}
      />
      <directionalLight
        position={[5, -2, -5]}
        intensity={0.2}
      />

      {/* Camera controls */}
      <CameraController />

      {/* Brain model */}
      <Suspense fallback={<LoadingFallback />}>
        <BrainModel regionMap={regionMap} />
      </Suspense>
    </Canvas>
  );
}
