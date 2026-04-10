"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import React from "react";

export type BrainSettings = {
  // Material
  roughness: number;
  metalness: number;
  flatShading: boolean;

  // Sulcal depth shading
  sulcalMin: number;
  sulcalContrast: number;

  // Lighting
  ambientIntensity: number;
  mainLightIntensity: number;

  // Colors
  brainGray: number;
  hoverIntensity: number;
  dimmedMultiplier: number;
};

export const DEFAULT_SETTINGS: BrainSettings = {
  roughness: 0.85,
  metalness: 0.0,
  flatShading: true,
  sulcalMin: 0.55,
  sulcalContrast: 0.40,
  ambientIntensity: 0.35,
  mainLightIntensity: 1.2,
  brainGray: 0.78,
  hoverIntensity: 0.6,
  dimmedMultiplier: 0.3,
};

type BrainSettingsContextType = {
  settings: BrainSettings;
  updateSetting: <K extends keyof BrainSettings>(key: K, value: BrainSettings[K]) => void;
  resetSettings: () => void;
};

const BrainSettingsContext = createContext<BrainSettingsContextType | null>(null);

export function BrainSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<BrainSettings>(DEFAULT_SETTINGS);

  const updateSetting = useCallback(
    <K extends keyof BrainSettings>(key: K, value: BrainSettings[K]) => {
      setSettings((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, []);

  const value: BrainSettingsContextType = {
    settings,
    updateSetting,
    resetSettings,
  };

  return React.createElement(
    BrainSettingsContext.Provider,
    { value },
    children
  );
}

export function useBrainSettings(): BrainSettingsContextType {
  const context = useContext(BrainSettingsContext);
  if (!context) {
    throw new Error(
      "useBrainSettings must be used within a BrainSettingsProvider"
    );
  }
  return context;
}
