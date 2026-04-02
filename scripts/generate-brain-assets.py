#!/usr/bin/env python3
"""
Generate brain mesh assets for Open Brain Explorer.

Fetches fsaverage5 pial surface meshes and Destrieux atlas from nilearn,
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

warnings.filterwarnings("ignore")

try:
    import nilearn.datasets
    import nibabel as nib
    import trimesh
except ImportError as e:
    print(f"Missing dependency: {e}")
    print("Install with: pip install nilearn nibabel trimesh numpy")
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
    print("\nFetching fsaverage5 surface meshes...")
    fsaverage = nilearn.datasets.fetch_surf_fsaverage(mesh="fsaverage5")

    print("Fetching Destrieux atlas...")
    atlas = nilearn.datasets.fetch_atlas_surf_destrieux()

    region_map = {}

    for hemisphere in ["left", "right"]:
        print(f"\n--- {hemisphere.upper()} HEMISPHERE ---")

        # Load mesh (GIfTI format)
        mesh_path = fsaverage[f"pial_{hemisphere}"]
        gii = nib.load(mesh_path)
        vertices = gii.darrays[0].data
        faces = gii.darrays[1].data
        print(f"  Mesh: {len(vertices)} vertices, {len(faces)} faces")

        # Get atlas vertex labels
        vertex_labels = atlas[f"map_{hemisphere}"]
        print(f"  Atlas: {len(vertex_labels)} vertex labels, {len(atlas['labels'])} region names")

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
        # Centre
        mesh.vertices -= mesh.vertices.mean(axis=0)
        # Scale to reasonable size for Three.js
        scale = 50.0 / max(mesh.extents)
        mesh.vertices *= scale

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
    print(f"Total mapped faces: {total_faces} / 40960 (2 x 20480)")
    print("Done!")


if __name__ == "__main__":
    main()
