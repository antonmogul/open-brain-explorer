import * as THREE from "three";
import type { RegionMap } from "@/lib/brain-geometry";

export type ExtractedRegion = {
  geometry: THREE.BufferGeometry;
  centroid: THREE.Vector3;
};

/**
 * Extract faces belonging to a region from a hemisphere's non-indexed geometry.
 * Returns a new BufferGeometry containing only those faces, plus the centroid
 * (used to position the piece relative to the full brain).
 */
export function extractRegionGeometry(
  sourceGeometry: THREE.BufferGeometry,
  regionMap: RegionMap,
  regionId: string,
  hemisphere: "left" | "right",
): ExtractedRegion | null {
  const faceIndices = regionMap[regionId]?.[hemisphere];
  if (!faceIndices || faceIndices.length === 0) return null;

  const srcPos = sourceGeometry.attributes.position;
  const srcNormal = sourceGeometry.attributes.normal;
  const vertexCount = faceIndices.length * 3;

  const positions = new Float32Array(vertexCount * 3);
  const normals = new Float32Array(vertexCount * 3);

  let sumX = 0, sumY = 0, sumZ = 0;

  for (let i = 0; i < faceIndices.length; i++) {
    const faceIdx = faceIndices[i];
    for (let v = 0; v < 3; v++) {
      const srcVertIdx = faceIdx * 3 + v;
      const dstVertIdx = i * 3 + v;

      const x = srcPos.getX(srcVertIdx);
      const y = srcPos.getY(srcVertIdx);
      const z = srcPos.getZ(srcVertIdx);

      positions[dstVertIdx * 3] = x;
      positions[dstVertIdx * 3 + 1] = y;
      positions[dstVertIdx * 3 + 2] = z;

      sumX += x;
      sumY += y;
      sumZ += z;

      if (srcNormal) {
        normals[dstVertIdx * 3] = srcNormal.getX(srcVertIdx);
        normals[dstVertIdx * 3 + 1] = srcNormal.getY(srcVertIdx);
        normals[dstVertIdx * 3 + 2] = srcNormal.getZ(srcVertIdx);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  if (srcNormal) {
    geometry.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  } else {
    geometry.computeVertexNormals();
  }

  const totalVerts = faceIndices.length * 3;
  const centroid = new THREE.Vector3(
    sumX / totalVerts,
    sumY / totalVerts,
    sumZ / totalVerts,
  );

  return { geometry, centroid };
}

/**
 * Extract region faces from BOTH hemispheres and merge into one geometry.
 * Used for regions that span both hemispheres (most cortical regions).
 */
export function extractRegionFromBothHemispheres(
  leftGeometry: THREE.BufferGeometry,
  rightGeometry: THREE.BufferGeometry,
  regionMap: RegionMap,
  regionId: string,
): ExtractedRegion | null {
  const leftResult = extractRegionGeometry(leftGeometry, regionMap, regionId, "left");
  const rightResult = extractRegionGeometry(rightGeometry, regionMap, regionId, "right");

  if (!leftResult && !rightResult) return null;
  if (!leftResult) return rightResult;
  if (!rightResult) return leftResult;

  const merged = mergeBufferGeometries(leftResult.geometry, rightResult.geometry);
  const centroid = new THREE.Vector3()
    .addVectors(leftResult.centroid, rightResult.centroid)
    .multiplyScalar(0.5);

  return { geometry: merged, centroid };
}

function mergeBufferGeometries(
  a: THREE.BufferGeometry,
  b: THREE.BufferGeometry,
): THREE.BufferGeometry {
  const aPos = a.attributes.position;
  const bPos = b.attributes.position;
  const aNorm = a.attributes.normal;
  const bNorm = b.attributes.normal;

  const totalVerts = aPos.count + bPos.count;
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);

  positions.set(new Float32Array(aPos.array), 0);
  positions.set(new Float32Array(bPos.array), aPos.count * 3);

  if (aNorm && bNorm) {
    normals.set(new Float32Array(aNorm.array), 0);
    normals.set(new Float32Array(bNorm.array), aNorm.count * 3);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(normals, 3));

  return geometry;
}
