"""Step 2: turn the labelled real brain into smooth, closed surface meshes with colours.

Reads outer.nii.gz / inner.nii.gz from segment.py and writes one .npz per part
(verts in MNI millimetres, faces, per-vertex colours 0..1) into OUT.
Lobes are slightly dilated into each other so the outer surface has no cracks.
Sulcal depth darkens the colour inside the grooves, like a real brain.
"""
import sys, os
import numpy as np, nibabel as nib
from scipy import ndimage as ndi
from skimage.measure import marching_cubes
import fast_simplification

D = sys.argv[1] if len(sys.argv) > 1 else "/tmp/real"
OUT = sys.argv[2] if len(sys.argv) > 2 else f"{D}/parts"
os.makedirs(OUT, exist_ok=True)
import json
PARTS = json.load(open(f"{D}/labels.json"))
t1 = nib.load(f"{D}/outer.nii.gz"); aff = t1.affine
outer = np.asanyarray(t1.dataobj); inner = np.asanyarray(nib.load(f"{D}/inner.nii.gz").dataobj)
img = np.asanyarray(nib.load(f"{D}/mni152hr.nii.gz").dataobj).astype(np.float32)

# sulcal depth: distance below a smooth envelope of the whole brain (crowns of gyri ~ 0 mm)
solid = outer > 0
small = ndi.zoom(solid.astype(np.uint8), 0.5, order=0)
ball = np.linalg.norm(np.indices((11, 11, 11)) - 5, axis=0) <= 5
env = ndi.binary_closing(np.pad(small, 8), ball)[8:-8, 8:-8, 8:-8]
depth_s = ndi.distance_transform_edt(env, sampling=1.0)          # mm (1 mm grid)
def depth_at(v):                                               # v in MNI mm
    ijk = (np.linalg.inv(aff) @ np.c_[v, np.ones(len(v))].T)[:3].T / 2.0
    return ndi.map_coordinates(depth_s, ijk.T, order=1, mode="nearest")

TARGET = {"Frontal": 38000, "Parietal": 30000, "Temporal": 30000, "Occipital": 18000, "Cerebellum": 46000,
          "Brainstem": 9000, "WhiteMatter": 90000, "DeepGrey": 16000, "Ventricles": 12000}
GREY = np.array([0.80, 0.62, 0.58]); SULCUS = np.array([0.45, 0.27, 0.26])      # fresh cortex, pinkish grey
COL = {"Cerebellum": (np.array([0.74, 0.55, 0.52]), np.array([0.40, 0.24, 0.24])),
       "Brainstem": (np.array([0.86, 0.76, 0.70]), np.array([0.62, 0.50, 0.46])),
       "WhiteMatter": (np.array([0.93, 0.89, 0.82]),) * 2, "DeepGrey": (np.array([0.70, 0.56, 0.52]),) * 2,
       "Ventricles": (np.array([0.70, 0.82, 0.90]),) * 2}

def surface(mask, sigma=0.8, name=""):
    idx = np.argwhere(mask); lo = np.maximum(idx.min(0) - 4, 0); hi = idx.max(0) + 5
    sub = mask[lo[0]:hi[0], lo[1]:hi[1], lo[2]:hi[2]].astype(np.float32)
    sub = np.pad(sub, 3)
    f = ndi.gaussian_filter(sub, sigma)
    v, faces, _, _ = marching_cubes(f, 0.5)
    v = v - 3 + lo
    v = (aff @ np.c_[v, np.ones(len(v))].T)[:3].T                  # voxel -> MNI mm
    # keep the largest pieces only (drop floating crumbs)
    import trimesh
    m = trimesh.Trimesh(v, faces, process=True)
    comps = m.split(only_watertight=False)
    comps = sorted(comps, key=lambda c: -len(c.faces))
    big = [c for c in comps if len(c.faces) > max(400, 0.01 * len(comps[0].faces))]
    m = trimesh.util.concatenate(big)
    key = next((k for k in TARGET if name.startswith(k)), name)
    tgt = TARGET.get(key, 20000)
    if len(m.faces) > tgt:
        import pymeshlab
        ms = pymeshlab.MeshSet(); ms.add_mesh(pymeshlab.Mesh(m.vertices, m.faces))
        ms.meshing_decimation_quadric_edge_collapse(targetfacenum=int(tgt), preservetopology=True, preservenormal=True,
                                                    qualitythr=0.4, optimalplacement=True, planarquadric=True)
        ms.meshing_repair_non_manifold_edges(); ms.meshing_close_holes(maxholesize=60)
        mm = ms.current_mesh(); m = trimesh.Trimesh(mm.vertex_matrix(), mm.face_matrix(), process=True)
    # orient every closed piece outwards (needed for the solid cut faces on the website)
    parts = m.split(only_watertight=False)
    for p in parts:
        trimesh.repair.fix_winding(p)
        if p.volume < 0: p.invert()
    m = trimesh.util.concatenate(parts)
    return m

for pid, name in enumerate(PARTS):
    if not name: continue
    if pid <= 10:
        mask = outer == pid
        if pid <= 8:                         # lobes: grow 1 voxel into neighbouring lobes (no cracks)
            mask = ndi.binary_dilation(mask, iterations=1) & solid
    else:
        mask = inner == pid
        if name == "WhiteMatter": mask = ndi.binary_opening(mask, iterations=1)
    m = surface(mask, 0.9 if pid > 10 else 0.8, name)
    v = m.vertices.astype(np.float32)
    key = next((k for k in COL if name.startswith(k)), None)
    a, b = COL.get(key, (GREY, SULCUS))
    d = depth_at(v) if pid <= 10 else np.zeros(len(v))
    t = np.clip(d / 7.0, 0, 1)[:, None] ** 0.8
    rng = np.random.default_rng(pid)
    c = a * (1 - t) + b * t
    c *= (1 + 0.05 * (rng.random((len(v), 1)) - 0.5))           # slight mottling
    np.savez_compressed(f"{OUT}/{name}.npz", verts=v, faces=m.faces.astype(np.int32), colors=np.clip(c, 0, 1).astype(np.float32))
    print(f"{name:12s} tris {len(m.faces):6d} watertight {m.is_watertight} volume {m.volume/1000:7.1f} cm3")
np.save(f"{D}/env_depth.npy", depth_s)
