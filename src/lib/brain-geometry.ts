import * as THREE from "three";
import {
  DEFAULT_COLOR_RGB,
  DIMMED_MULTIPLIER,
  HOVER_INTENSITY,
  REGION_MAP,
} from "@/data/regions";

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
 * @param geometry     The BufferGeometry of the hemisphere mesh
 * @param faceToRegion Map from face index to region ID
 * @param hoveredRegion Currently hovered region ID (or null)
 * @param selectedRegion Currently selected region ID (or null)
 * @returns Float32Array of RGB values (3 per vertex)
 */
export function computeFaceColors(
  geometry: THREE.BufferGeometry,
  faceToRegion: Map<number, string>,
  hoveredRegion: string | null,
  selectedRegion: string | null
): Float32Array {
  const index = geometry.index;
  const positionCount = geometry.attributes.position.count;

  // For indexed geometry, we need to convert to non-indexed to have per-face colours
  // But we can also use a vertex colour approach where each vertex gets coloured by its face
  // Since vertices may be shared, we need non-indexed geometry for true per-face colouring

  if (index) {
    // Indexed geometry: each face is 3 indices into the vertex buffer
    const faceCount = index.count / 3;
    const colors = new Float32Array(positionCount * 3);

    // Track which colour each vertex gets (last face wins for shared vertices)
    // For clean per-face colours, the geometry should be non-indexed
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
        selectedRegion
      );
      colors[v * 3] = color[0];
      colors[v * 3 + 1] = color[1];
      colors[v * 3 + 2] = color[2];
    }

    return colors;
  } else {
    // Non-indexed: every 3 vertices = one face
    const faceCount = positionCount / 3;
    const colors = new Float32Array(positionCount * 3);

    for (let f = 0; f < faceCount; f++) {
      const color = getFaceColor(f, faceToRegion, hoveredRegion, selectedRegion);
      for (let v = 0; v < 3; v++) {
        const idx = (f * 3 + v) * 3;
        colors[idx] = color[0];
        colors[idx + 1] = color[1];
        colors[idx + 2] = color[2];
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
  selectedRegion: string | null
): [number, number, number] {
  const regionId = faceToRegion.get(faceIdx);

  if (selectedRegion) {
    // A region is selected
    if (regionId === selectedRegion) {
      // Full colour for selected region
      const region = REGION_MAP[regionId];
      return region ? region.colorRgb : DEFAULT_COLOR_RGB;
    } else {
      // Dim everything else
      return [
        DEFAULT_COLOR_RGB[0] * DIMMED_MULTIPLIER,
        DEFAULT_COLOR_RGB[1] * DIMMED_MULTIPLIER,
        DEFAULT_COLOR_RGB[2] * DIMMED_MULTIPLIER,
      ];
    }
  }

  if (hoveredRegion && regionId === hoveredRegion) {
    // Hover glow at 60% intensity
    const region = REGION_MAP[regionId];
    if (region) {
      return [
        region.colorRgb[0] * HOVER_INTENSITY +
          DEFAULT_COLOR_RGB[0] * (1 - HOVER_INTENSITY),
        region.colorRgb[1] * HOVER_INTENSITY +
          DEFAULT_COLOR_RGB[1] * (1 - HOVER_INTENSITY),
        region.colorRgb[2] * HOVER_INTENSITY +
          DEFAULT_COLOR_RGB[2] * (1 - HOVER_INTENSITY),
      ];
    }
  }

  // Default grey
  return [...DEFAULT_COLOR_RGB];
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
