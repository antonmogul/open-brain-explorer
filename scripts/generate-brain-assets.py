#!/usr/bin/env python3
"""
Generate brain mesh assets for Open Brain Explorer.

Fetches fsaverage6 pial surface meshes and Destrieux atlas from nilearn,
maps atlas labels to 11 simplified brain regions, and exports:
  - brain-left.glb   (left hemisphere pial surface)
  - brain-right.glb  (right hemisphere pial surface)
  - region-map.json  (face indices per region per hemisphere)

Dependencies: pip install nilearn nibabel trimesh numpy
"""

import json
import os
import sys
import warnings

import numpy as np
from scipy.spatial import cKDTree

warnings.filterwarnings("ignore")

try:
    import nilearn.datasets
    import nibabel as nib
    import trimesh
except ImportError as e:
    print(f"Missing dependency: {e}")
    print("Install with: pip install nilearn nibabel trimesh numpy scipy")
    sys.exit(1)

# Output directory
OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "public", "models")
os.makedirs(OUT_DIR, exist_ok=True)

# ── Destrieux label index → 11-region mapping ───────────────────────────────
# Indices match the labels from fetch_atlas_surf_destrieux()
# We map each Destrieux region to one of our 11 simplified brain regions.

DESTRIEUX_TO_REGION = {
    # Prefrontal Cortex — frontal lobe executive areas
    1: "prefrontal-cortex",     # G_and_S_frontomargin
    5: "prefrontal-cortex",     # G_and_S_transv_frontopol
    6: "prefrontal-cortex",     # G_and_S_cingul-Ant
    7: "prefrontal-cortex",     # G_and_S_cingul-Mid-Ant
    13: "prefrontal-cortex",    # G_front_inf-Orbital
    15: "prefrontal-cortex",    # G_front_middle
    16: "prefrontal-cortex",    # G_front_sup
    24: "prefrontal-cortex",    # G_orbital
    31: "prefrontal-cortex",    # G_rectus
    32: "prefrontal-cortex",    # G_subcallosal
    53: "prefrontal-cortex",    # S_front_inf
    54: "prefrontal-cortex",    # S_front_middle
    55: "prefrontal-cortex",    # S_front_sup
    63: "prefrontal-cortex",    # S_orbital_lateral
    64: "prefrontal-cortex",    # S_orbital_med-olfact
    65: "prefrontal-cortex",    # S_orbital-H_Shaped
    71: "prefrontal-cortex",    # S_suborbital

    # Motor Cortex — precentral gyrus and nearby
    3: "motor-cortex",          # G_and_S_paracentral
    29: "motor-cortex",         # G_precentral
    69: "motor-cortex",         # S_precentral-inf-part
    70: "motor-cortex",         # S_precentral-sup-part
    46: "motor-cortex",         # S_central

    # Somatosensory Cortex — postcentral and parietal
    28: "somatosensory-cortex", # G_postcentral
    68: "somatosensory-cortex", # S_postcentral
    27: "somatosensory-cortex", # G_parietal_sup
    25: "somatosensory-cortex", # G_pariet_inf-Angular
    30: "somatosensory-cortex", # G_precuneus
    57: "somatosensory-cortex", # S_intrapariet_and_P_trans
    72: "somatosensory-cortex", # S_subparietal
    47: "somatosensory-cortex", # S_cingul-Marginalis

    # Broca's Area — inferior frontal (opercular + triangular) [LEFT ONLY]
    12: "brocas-area",          # G_front_inf-Opercular
    14: "brocas-area",          # G_front_inf-Triangul
    4: "brocas-area",           # G_and_S_subcentral

    # Wernicke's Area — superior temporal + supramarginal [LEFT ONLY]
    34: "wernickes-area",       # G_temp_sup-Lateral
    36: "wernickes-area",       # G_temp_sup-Plan_tempo
    26: "wernickes-area",       # G_pariet_inf-Supramar
    56: "wernickes-area",       # S_interm_prim-Jensen
    74: "wernickes-area",       # S_temporal_sup

    # Visual Cortex — occipital regions
    2: "visual-cortex",         # G_and_S_occipital_inf
    11: "visual-cortex",        # G_cuneus
    19: "visual-cortex",        # G_occipital_middle
    20: "visual-cortex",        # G_occipital_sup
    22: "visual-cortex",        # G_oc-temp_med-Lingual
    43: "visual-cortex",        # Pole_occipital
    45: "visual-cortex",        # S_calcarine
    58: "visual-cortex",        # S_oc_middle_and_Lunatus
    59: "visual-cortex",        # S_oc_sup_and_transversal
    60: "visual-cortex",        # S_occipital_ant
    66: "visual-cortex",        # S_parieto_occipital
    62: "visual-cortex",        # S_oc-temp_med_and_Lingual

    # Auditory Cortex — transverse temporal + insular
    33: "auditory-cortex",      # G_temp_sup-G_T_transv
    35: "auditory-cortex",      # G_temp_sup-Plan_polar
    75: "auditory-cortex",      # S_temporal_transverse
    17: "auditory-cortex",      # G_Ins_lg_and_S_cent_ins
    18: "auditory-cortex",      # G_insular_short
    48: "auditory-cortex",      # S_circular_insula_ant
    49: "auditory-cortex",      # S_circular_insula_inf
    50: "auditory-cortex",      # S_circular_insula_sup
    38: "auditory-cortex",      # G_temporal_middle
    73: "auditory-cortex",      # S_temporal_inf

    # Hippocampus — parahippocampal (surface proxy for deep structure)
    23: "hippocampus",          # G_oc-temp_med-Parahip
    51: "hippocampus",          # S_collat_transv_ant
    52: "hippocampus",          # S_collat_transv_post
    67: "hippocampus",          # S_pericallosal

    # Amygdala — temporal pole + fusiform (surface proxies)
    44: "amygdala",             # Pole_temporal
    21: "amygdala",             # G_oc-temp_lat-fusifor
    61: "amygdala",             # S_oc-temp_lat
    37: "amygdala",             # G_temporal_inf

    # Remaining cingulate regions
    8: "prefrontal-cortex",     # G_and_S_cingul-Mid-Post
    9: "somatosensory-cortex",  # G_cingul-Post-dorsal
    10: "somatosensory-cortex", # G_cingul-Post-ventral

    # Lateral fissure regions
    39: "brocas-area",          # Lat_Fis-ant-Horizont
    40: "brocas-area",          # Lat_Fis-ant-Vertical
    41: "wernickes-area",       # Lat_Fis-post
}


def main():
    print("=" * 60)
    print("Open Brain Explorer — Asset Generation")
    print("=" * 60)

    # Fetch data
    print("\nFetching fsaverage6 surface meshes...")
    fsaverage = nilearn.datasets.fetch_surf_fsaverage(mesh="fsaverage6")

    print("Fetching Destrieux atlas (fsaverage5 resolution)...")
    atlas = nilearn.datasets.fetch_atlas_surf_destrieux()

    # Also fetch fsaverage5 for atlas-to-mesh resampling
    print("Fetching fsaverage5 for atlas coordinate reference...")
    fsaverage5 = nilearn.datasets.fetch_surf_fsaverage(mesh="fsaverage5")

    region_map = {}

    # First pass: compute the combined center of both hemispheres
    # so we can center them together (preserving their natural separation)
    all_verts = []
    for hemi in ["left", "right"]:
        pial_gii = nib.load(fsaverage[f"pial_{hemi}"])
        all_verts.append(pial_gii.darrays[0].data)
    combined_center = np.concatenate(all_verts, axis=0).mean(axis=0)
    print(f"  Combined center: {combined_center}")

    # Compute a single scale factor from the combined bounding box
    all_centered = np.concatenate(all_verts, axis=0) - combined_center
    combined_extents = all_centered.max(axis=0) - all_centered.min(axis=0)
    scale = 50.0 / max(combined_extents)
    print(f"  Combined extents: {combined_extents}, scale: {scale:.4f}")

    for hemisphere in ["left", "right"]:
        print(f"\n--- {hemisphere.upper()} HEMISPHERE ---")

        # Load high-res pial surface
        pial_gii = nib.load(fsaverage[f"pial_{hemisphere}"])
        vertices = pial_gii.darrays[0].data.copy()
        faces = pial_gii.darrays[1].data
        print(f"  Mesh: {len(vertices)} vertices, {len(faces)} faces")

        # Load fsaverage5 mesh for atlas coordinate reference
        atlas_mesh_path = fsaverage5[f"pial_{hemisphere}"]
        atlas_gii = nib.load(atlas_mesh_path)
        atlas_vertices = atlas_gii.darrays[0].data

        # Get atlas vertex labels (at fsaverage5 resolution)
        atlas_labels_5 = atlas[f"map_{hemisphere}"]
        print(f"  Atlas: {len(atlas_labels_5)} labels (fsaverage5), resampling to {len(vertices)} vertices...")

        # Resample atlas labels from fsaverage5 to fsaverage6 using nearest-neighbor
        tree = cKDTree(atlas_vertices)
        _, nearest_idx = tree.query(vertices)
        vertex_labels = atlas_labels_5[nearest_idx]
        print(f"  Resampled: {len(vertex_labels)} vertex labels")

        # Convert vertex labels to face labels (majority vote)
        face_labels = np.zeros(len(faces), dtype=vertex_labels.dtype)
        for i in range(len(faces)):
            tri_labels = vertex_labels[faces[i]]
            unique, counts = np.unique(tri_labels, return_counts=True)
            face_labels[i] = unique[np.argmax(counts)]

        # Map to our 11 regions
        for face_idx, label_id in enumerate(face_labels):
            label_id = int(label_id)

            # Skip unknown / medial wall
            if label_id == 0 or label_id == 42:
                continue

            region_id = DESTRIEUX_TO_REGION.get(label_id)
            if region_id is None:
                continue

            # For right hemisphere, Broca's and Wernicke's are left-only
            if hemisphere == "right":
                if region_id == "brocas-area":
                    region_id = "prefrontal-cortex"
                elif region_id == "wernickes-area":
                    region_id = "auditory-cortex"

            if region_id not in region_map:
                region_map[region_id] = {"left": [], "right": []}
            region_map[region_id][hemisphere].append(face_idx)

        # Count mapped faces
        hemi_total = sum(
            len(region_map[r][hemisphere])
            for r in region_map
        )
        print(f"  Mapped: {hemi_total}/{len(faces)} faces to regions")

        # Export GLB
        mesh = trimesh.Trimesh(vertices=vertices.copy(), faces=faces.copy())
        # Centre using COMBINED center (preserves hemisphere separation)
        mesh.vertices -= combined_center
        # Scale using COMBINED scale factor (both hemispheres same scale)
        mesh.vertices *= scale

        # Bake orientation for Three.js:
        # fsaverage coords: X=left-right (+X = right), Y=anterior-posterior, Z=superior-inferior
        # Three.js expects: X=right, Y=up, Z=toward camera
        # For lateral view (camera looking at the OUTER/lateral surface):
        #   new_x = -Y (anterior points right on screen)
        #   new_y = Z  (superior points up)
        #   new_z = X  (lateral surface faces camera — +X is right side)
        verts = mesh.vertices.copy()
        mesh.vertices[:, 0] = -verts[:, 1]  # X ← -Y
        mesh.vertices[:, 1] = verts[:, 2]   # Y ← Z
        mesh.vertices[:, 2] = verts[:, 0]   # Z ← X (flipped to show lateral)
        print(f"  Baked orientation: fsaverage → Three.js lateral view")

        glb_path = os.path.join(OUT_DIR, f"brain-{hemisphere}.glb")
        mesh.export(glb_path, file_type="glb")
        size_kb = os.path.getsize(glb_path) / 1024
        print(f"  Exported: {glb_path} ({size_kb:.0f} KB)")

    # Ensure cerebellum and brain-stem have entries (subcortical — not on cortical surface)
    # We create empty entries; the frontend will handle these as special cases
    for region_id in ["cerebellum", "brain-stem"]:
        if region_id not in region_map:
            region_map[region_id] = {"left": [], "right": []}

    # Convert face index lists to sorted lists for cleaner JSON
    for region_id in region_map:
        for hemi in ["left", "right"]:
            region_map[region_id][hemi] = sorted(region_map[region_id][hemi])

    # Export region map
    region_map_path = os.path.join(OUT_DIR, "region-map.json")
    with open(region_map_path, "w") as f:
        json.dump(region_map, f)
    size_kb = os.path.getsize(region_map_path) / 1024
    print(f"\nExported: {region_map_path} ({size_kb:.0f} KB)")

    # Summary
    print("\n" + "=" * 60)
    print("REGION SUMMARY:")
    print("-" * 60)
    for region_id in sorted(region_map.keys()):
        hemispheres = region_map[region_id]
        left_count = len(hemispheres.get("left", []))
        right_count = len(hemispheres.get("right", []))
        total = left_count + right_count
        print(f"  {region_id:30s}  L={left_count:5d}  R={right_count:5d}  Total={total:5d}")
    print("=" * 60)

    total_faces = sum(
        len(h.get("left", [])) + len(h.get("right", []))
        for h in region_map.values()
    )
    print(f"Total mapped faces: {total_faces}")
    print("Done!")


if __name__ == "__main__":
    main()
