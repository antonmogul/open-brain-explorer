"use client";

import { useBrainSettings } from "@/hooks/useBrainSettings";

export default function SceneLighting() {
  const { settings } = useBrainSettings();

  return (
    <>
      <ambientLight intensity={settings.ambientIntensity} />
      <directionalLight position={[-4, 8, 8]} intensity={settings.mainLightIntensity} />
      <directionalLight position={[6, -3, -4]} intensity={settings.mainLightIntensity * 0.25} />
      <directionalLight position={[0, -5, 5]} intensity={settings.mainLightIntensity * 0.125} />
    </>
  );
}
