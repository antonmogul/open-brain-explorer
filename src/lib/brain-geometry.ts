import * as THREE from "three";
import { REGION_MAP } from "@/data/regions";

export type ColorSettings = {
  sulcalMin: number;
  sulcalContrast: number;
  brainGray: number;
  hoverIntensity: number;
  dimmedMultiplier: number;
};

export type RegionMap = Record<
  string,
  { left: number[]; right: number[] }
>;

/**
 * Build a reverse lookup: face index → region ID for a given hemisphere.
 */
export function buildFaceToRegionMap(
  regionMap: RegionMap,
  hemisphere: "left" | "right"
): Map<number, string> {
  const faceToRegion = new Map<number, string>();
  for (const [regionId, hemispheres] of Object.entries(regionMap)) {
    const faces = hemispheres[hemisphere] || [];
    for (const faceIdx of faces) {
      faceToRegion.set(faceIdx, regionId);
    }
  }
  return faceToRegion;
}

/**
 * Compute the per-vertex colour buffer for a brain hemisphere mesh.
 *
 * Each face has 3 vertices. In non-indexed geometry, we have faceCount * 3 vertices.
 * In indexed geometry, we colour vertices by their face membership.
 *
 * @param geometry       The BufferGeometry of the hemisphere mesh
 * @param faceToRegion   Map from face index to region ID
 * @param hoveredRegion  Currently hovered region ID (or null)
 * @param selectedRegion Currently selected region ID (or null)
 * @param faceNormalsY   Pre-computed Y component of each face normal (for sulcal shading)
 * @param colorSettings  Runtime color settings from the controls panel
 * @returns Float32Array of RGB values (3 per vertex)
 */
export function computeFaceColors(
  geometry: THREE.BufferGeometry,
  faceToRegion: Map<number, string>,
  hoveredRegion: string | null,
  selectedRegion: string | null,
  faceNormalsY: Float32Array | null,
  colorSettings: ColorSettings
): Float32Array {
  const { brainGray, hoverIntensity, dimmedMultiplier, sulcalMin, sulcalContrast } = colorSettings;
  const defaultColor: [number, number, number] = [brainGray, brainGray, brainGray];

  const index = geometry.index;
  const positionCount = geometry.attributes.position.count;

  if (index) {
    const faceCount = index.count / 3;
    const colors = new Float32Array(positionCount * 3);
    const vertexFaceMap = new Map<number, number>();

    for (let f = 0; f < faceCount; f++) {
      const i0 = index.getX(f * 3);
      const i1 = index.getX(f * 3 + 1);
      const i2 = index.getX(f * 3 + 2);
      vertexFaceMap.set(i0, f);
      vertexFaceMap.set(i1, f);
      vertexFaceMap.set(i2, f);
    }

    for (let v = 0; v < positionCount; v++) {
      const faceIdx = vertexFaceMap.get(v);
      const color = getFaceColor(
        faceIdx !== undefined ? faceIdx : -1,
        faceToRegion,
        hoveredRegion,
        selectedRegion,
        defaultColor,
        hoverIntensity,
        dimmedMultiplier
      );
      colors[v * 3] = color[0];
      colors[v * 3 + 1] = color[1];
      colors[v * 3 + 2] = color[2];
    }

    return colors;
  } else {
    const faceCount = positionCount / 3;
    const colors = new Float32Array(positionCount * 3);

    for (let f = 0; f < faceCount; f++) {
      // Sulcal depth shading: blend region/default color with normal-based brightness
      const normalY = faceNormalsY ? faceNormalsY[f] : 0.5;
      const sulcalBrightness = sulcalMin + Math.max(0, normalY) * sulcalContrast;
      const sulcalGray = Math.min(0.95, Math.max(0.2, sulcalBrightness));

      const baseColor = getFaceColor(
        f, faceToRegion, hoveredRegion, selectedRegion,
        defaultColor, hoverIntensity, dimmedMultiplier
      );

      for (let v = 0; v < 3; v++) {
        const idx = (f * 3 + v) * 3;
        colors[idx] = baseColor[0] * sulcalGray / brainGray;
        colors[idx + 1] = baseColor[1] * sulcalGray / brainGray;
        colors[idx + 2] = baseColor[2] * sulcalGray / brainGray;
      }
    }

    return colors;
  }
}

/**
 * Get the colour for a single face based on current navigation state.
 */
function getFaceColor(
  faceIdx: number,
  faceToRegion: Map<number, string>,
  hoveredRegion: string | null,
  selectedRegion: string | null,
  defaultColor: [number, number, number],
  hoverIntensity: number,
  dimmedMultiplier: number
): [number, number, number] {
  const regionId = faceToRegion.get(faceIdx);

  if (selectedRegion) {
    if (regionId === selectedRegion) {
      const region = REGION_MAP[regionId];
      return region ? region.colorRgb : defaultColor;
    } else {
      return [
        defaultColor[0] * dimmedMultiplier,
        defaultColor[1] * dimmedMultiplier,
        defaultColor[2] * dimmedMultiplier,
      ];
    }
  }

  if (hoveredRegion && regionId === hoveredRegion) {
    const region = REGION_MAP[regionId];
    if (region) {
      return [
        region.colorRgb[0] * hoverIntensity +
          defaultColor[0] * (1 - hoverIntensity),
        region.colorRgb[1] * hoverIntensity +
          defaultColor[1] * (1 - hoverIntensity),
        region.colorRgb[2] * hoverIntensity +
          defaultColor[2] * (1 - hoverIntensity),
      ];
    }
  }

  return [...defaultColor];
}

/**
 * Find which region a face belongs to via raycasting hit.
 */
export function getRegionFromFaceIndex(
  faceIndex: number,
  faceToRegion: Map<number, string>
): string | null {
  return faceToRegion.get(faceIndex) || null;
}
