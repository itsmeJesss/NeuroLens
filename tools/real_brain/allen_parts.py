"""Step 2c: deep brain structures, cerebellum and brainstem from the Allen Human Reference Atlas.

The Allen atlas (CC BY 4.0, Ding et al. 2016) labels every 0.5 mm voxel of the ICBM 2009 template
brain with one of 141 structures. Here the labels are grouped into the NeuroLens parts, turned into
smooth closed surfaces and saved (MNI millimetres) next to the other parts:

  Thalamus, BasalGanglia (caudate, putamen, globus pallidus, nucleus accumbens),
  Hippocampus (with the amygdala), Ventricles (lateral, third, fourth ventricles and aqueduct),
  CorpusCallosum, Cerebellum (with fine folia carved in), CerebellarWhite (arbor vitae, added to
  WhiteMatter), Brainstem (midbrain, pons, medulla).
"""
import sys, os, json
import numpy as np, nibabel as nib, trimesh, pymeshlab
from scipy import ndimage as ndi
from skimage.measure import marching_cubes

D = sys.argv[1] if len(sys.argv) > 1 else "/tmp/real"
A = sys.argv[2] if len(sys.argv) > 2 else "/tmp/atl"
OUT = f"{D}/parts"
img = nib.load(f"{A}/AllenAtlas.nii.gz"); lab = np.asanyarray(img.dataobj); aff = img.affine
names = json.load(open(f"{A}/AllenAtlas.json"))["labels"]
I = {n: i for i, n in enumerate(names)}
def ids(*keys): return [I[k] for k in keys]

GROUPS = {
    "Thalamus":       (ids("THM", "ANC", "LD", "MD", "Re", "LP", "Pul", "VA", "VL", "VPL", "VPM", "DLG", "MG", "CM", "Pf", "HN"),
                       (0.74, 0.58, 0.55), 16000, 0.9),
    "BasalGanglia":   (ids("CaH", "CaB", "CaT", "Pu", "NAC", "GPe", "GPi"), (0.71, 0.55, 0.52), 18000, 0.9),
    "Hippocampus":    (ids("HiH", "HiB", "HiT", "AMY", "AAA", "CEN", "La", "BL", "BM", "CoA", "CoP", "Me", "AHA"),
                       (0.78, 0.60, 0.56), 14000, 0.9),
    "Ventricles":     (ids("aLV", "bLV", "pLV", "iLV", "3V", "4V", "Aq", "xLV"), (0.70, 0.83, 0.92), 14000, 0.8),
    "CorpusCallosum": (ids("cc"), (0.95, 0.92, 0.86), 9000, 0.9),
    "Cerebellum":     (ids("CBL", "CBV", "CBPV", "HWM", "CbDN"), (0.76, 0.57, 0.53), 70000, 0.7),
    "CerebellarWhite": (ids("HWM", "CbDN"), (0.94, 0.90, 0.83), 16000, 0.9),
    "Brainstem":      (ids("MTg", "RN", "SN", "SC", "IC", "cpd", "scp", "PnBa", "PnTg", "MoPy", "MoTg", "IO", "icp", "mcp"),
                       (0.88, 0.80, 0.73), 22000, 0.9),
}

def surface(mask, sigma, target):
    idx = np.argwhere(mask); lo = np.maximum(idx.min(0) - 4, 0); hi = idx.max(0) + 5
    sub = np.pad(mask[lo[0]:hi[0], lo[1]:hi[1], lo[2]:hi[2]].astype(np.float32), 3)
    v, f, _, _ = marching_cubes(ndi.gaussian_filter(sub, sigma), 0.5)
    v = (aff @ np.c_[v - 3 + lo, np.ones(len(v))].T)[:3].T
    m = trimesh.Trimesh(v, f, process=True)
    comps = sorted(m.split(only_watertight=False), key=lambda c: -len(c.faces))
    m = trimesh.util.concatenate([c for c in comps if len(c.faces) > max(200, 0.01 * len(comps[0].faces))])
    if len(m.faces) > target:
        ms = pymeshlab.MeshSet(); ms.add_mesh(pymeshlab.Mesh(m.vertices, m.faces))
        ms.meshing_decimation_quadric_edge_collapse(targetfacenum=int(target), preservetopology=True, preservenormal=True,
                                                    qualitythr=0.4, optimalplacement=True)
        mm = ms.current_mesh(); m = trimesh.Trimesh(mm.vertex_matrix(), mm.face_matrix(), process=True)
    parts = m.split(only_watertight=False)
    for p in parts:
        trimesh.repair.fix_winding(p)
        if p.is_watertight and p.volume < 0: p.invert()
    return trimesh.util.concatenate(parts)

def folia(m):
    """Carve the cerebellum's fine parallel folds (folia): thin grooves running from side to side,
    about 2.5 mm apart, following arcs around the cerebellum's centre (seen from the side)."""
    v = m.vertices.copy(); n = m.vertex_normals.copy()
    c = v.mean(0) + np.array([0, 75.0, 6.0])                         # folds fan out from the front edge (where the peduncles enter)
    y, z = v[:, 1] - c[1], v[:, 2] - c[2]
    r = np.hypot(y, z); th = np.arctan2(z, y)
    wobble = 0.08 * np.sin(v[:, 0] * 0.11) + 0.05 * np.sin(v[:, 0] * 0.31 + 1.3)   # folia are not perfectly straight
    k = th * 90.0 / 2.3 + wobble * 3                                 # angle around a left-right axis, ~2.4 mm apart
    k += 1.2 * np.clip((np.abs(v[:, 0]) - 12) / 45, 0, 1) ** 2      # folds curve gently on the outer sides
    g = np.abs(np.sin(np.pi * k)) ** 6                               # narrow grooves
    v -= n * (g * 0.9)[:, None]
    return trimesh.Trimesh(v, m.faces, process=False), g

for name, (lids, col, target, sigma) in GROUPS.items():
    mask = np.isin(lab, lids)
    if name == "Cerebellum":
        mask = ndi.binary_closing(mask, iterations=2); sigma = 1.3
    m = surface(mask, sigma, target)
    g = np.zeros(len(m.vertices))
    if name == "Cerebellum":
        trimesh.smoothing.filter_taubin(m, iterations=12)                                   # smooth first, then carve
        m = trimesh.Trimesh(*trimesh.remesh.subdivide(m.vertices, m.faces), process=True)   # finer mesh for the grooves
        m, g = folia(m)
        ms = pymeshlab.MeshSet(); ms.add_mesh(pymeshlab.Mesh(m.vertices, m.faces, v_scalar_array=g))
        ms.meshing_decimation_quadric_edge_collapse(targetfacenum=110000, preservetopology=True, preservenormal=True)
        mm = ms.current_mesh(); m = trimesh.Trimesh(mm.vertex_matrix(), mm.face_matrix(), process=False)
        g = mm.vertex_scalar_array()
    rng = np.random.default_rng(len(name))
    c = np.tile(col, (len(m.vertices), 1)) * (1 - 0.35 * g[:, None])
    c *= 1 + 0.05 * (rng.random((len(c), 1)) - 0.5)
    np.savez_compressed(f"{OUT}/{name}.npz", verts=m.vertices.astype(np.float32), faces=m.faces.astype(np.int32),
                        colors=np.clip(c, 0, 1).astype(np.float32))
    print(f"{name:15s} tris {len(m.faces):6d} watertight {m.is_watertight} volume {abs(m.volume)/1000:6.1f} cm3")

# arbor vitae joins the cerebral white matter part
w = np.load(f"{OUT}/WhiteMatter.npz"); a = np.load(f"{OUT}/CerebellarWhite.npz")
cer_only = trimesh.Trimesh(w["verts"], w["faces"], process=False).split(only_watertight=False)
cer_only = sorted(cer_only, key=lambda p: -len(p.faces))[:2]                 # the two cerebral white surfaces from step 2b
wm = trimesh.util.concatenate(cer_only + [trimesh.Trimesh(a["verts"], a["faces"], process=False)])
np.savez_compressed(f"{OUT}/WhiteMatter.npz", verts=wm.vertices.astype(np.float32), faces=wm.faces.astype(np.int32),
                    colors=np.tile([0.94, 0.90, 0.83], (len(wm.vertices), 1)).astype(np.float32))
os.remove(f"{OUT}/CerebellarWhite.npz")
for old in ("DeepGrey.npz",):
    if os.path.exists(f"{OUT}/{old}"): os.remove(f"{OUT}/{old}")
print("WhiteMatter     tris", len(wm.faces))
