"use client";

import { useState } from "react";
import { useBrainSettings, DEFAULT_SETTINGS, type BrainSettings } from "@/hooks/useBrainSettings";

type SliderProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  settingKey: keyof BrainSettings;
};

function Slider({ label, value, min, max, step, settingKey }: SliderProps) {
  const { updateSetting } = useBrainSettings();

  return (
    <label className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] text-white/50 font-light tracking-wide">{label}</span>
        <span className="text-[10px] text-white/30 tabular-nums">{value.toFixed(2)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => updateSetting(settingKey, parseFloat(e.target.value))}
        className="brain-slider"
      />
    </label>
  );
}

function ToggleRow({
  label,
  value,
  settingKey,
}: {
  label: string;
  value: boolean;
  settingKey: keyof BrainSettings;
}) {
  const { updateSetting } = useBrainSettings();

  return (
    <label className="flex items-center justify-between cursor-pointer group">
      <span className="text-[11px] text-white/50 font-light tracking-wide group-hover:text-white/70 transition-colors">
        {label}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={value}
        onClick={() => updateSetting(settingKey, !value as never)}
        className="relative w-8 h-[18px] rounded-full transition-colors duration-200"
        style={{
          background: value ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.08)",
        }}
      >
        <span
          className="absolute top-[3px] w-3 h-3 rounded-full bg-white/80 transition-all duration-200"
          style={{ left: value ? "14px" : "3px" }}
        />
      </button>
    </label>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="section-label mt-3 mb-1.5 first:mt-0">{children}</div>
  );
}

export default function BrainControls() {
  const [isOpen, setIsOpen] = useState(false);
  const { settings, resetSettings } = useBrainSettings();

  return (
    <div className="absolute bottom-5 left-5 z-20">
      {/* Toggle button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="glass-pill px-3.5 py-2 text-[11px] text-white/50 hover:text-white/80
          flex items-center gap-2 cursor-pointer transition-colors duration-200"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M12 15a3 3 0 100-6 3 3 0 000 6z" />
          <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
        </svg>
        Controls
      </button>

      {/* Panel */}
      {isOpen && (
        <div
          className="glass-card absolute bottom-12 left-0 w-64 p-4 space-y-2
            animate-slide-up"
          style={{ animationDuration: "300ms" }}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-2">
            <span className="text-[13px] text-white/70 font-medium tracking-wide">
              Brain Controls
            </span>
            <button
              onClick={resetSettings}
              className="text-[10px] text-white/30 hover:text-white/60 cursor-pointer
                transition-colors duration-200 tracking-wide"
            >
              Reset
            </button>
          </div>

          {/* Material */}
          <SectionLabel>Material</SectionLabel>
          <Slider
            label="Roughness"
            settingKey="roughness"
            value={settings.roughness}
            min={0} max={1} step={0.05}
          />
          <Slider
            label="Metalness"
            settingKey="metalness"
            value={settings.metalness}
            min={0} max={1} step={0.05}
          />
          <ToggleRow
            label="Flat Shading"
            settingKey="flatShading"
            value={settings.flatShading}
          />

          {/* Surface */}
          <SectionLabel>Surface Detail</SectionLabel>
          <Slider
            label="Sulcal Base"
            settingKey="sulcalMin"
            value={settings.sulcalMin}
            min={0.2} max={0.8} step={0.05}
          />
          <Slider
            label="Fold Contrast"
            settingKey="sulcalContrast"
            value={settings.sulcalContrast}
            min={0} max={0.8} step={0.05}
          />

          {/* Lighting */}
          <SectionLabel>Lighting</SectionLabel>
          <Slider
            label="Ambient"
            settingKey="ambientIntensity"
            value={settings.ambientIntensity}
            min={0} max={1} step={0.05}
          />
          <Slider
            label="Main Light"
            settingKey="mainLightIntensity"
            value={settings.mainLightIntensity}
            min={0} max={3} step={0.1}
          />

          {/* Colors */}
          <SectionLabel>Colors</SectionLabel>
          <Slider
            label="Brain Gray"
            settingKey="brainGray"
            value={settings.brainGray}
            min={0.3} max={1} step={0.05}
          />
          <Slider
            label="Hover Intensity"
            settingKey="hoverIntensity"
            value={settings.hoverIntensity}
            min={0} max={1} step={0.05}
          />
          <Slider
            label="Dimmed Amount"
            settingKey="dimmedMultiplier"
            value={settings.dimmedMultiplier}
            min={0} max={1} step={0.05}
          />
        </div>
      )}
    </div>
  );
}
