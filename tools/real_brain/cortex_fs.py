"""Step 2b: a sharper, real-looking cortex from the FreeSurfer fsaverage brain.

The ICBM template (step 1-2) is an average of 152 brains, so its grooves (sulci) are blurred.
FreeSurfer's fsaverage surfaces are built by lining brains up along their folds, so the
gyri and sulci stay deep and crisp. This step:
  * loads the fsaverage5 pial (outer grey matter) and white (grey/white border) surfaces,
    which ship with the nilearn Python package;
  * fits them onto the template brain (similarity, then affine iterative closest point);
  * smooths them with one Loop subdivision;
  * splits the pial surface into the eight lobes using the template's lobe labels;
  * writes, into the parts folder:
      Frontal_L ... Occipital_R  open lobe surfaces (what you see), with groove shading
      Cortex_L, Cortex_R        closed pial surfaces of each hemisphere (grey cut faces only)
      WhiteMatter               closed white surfaces + the cerebellum's white core (arbor vitae)
Coordinates stay in MNI millimetres, like the other parts.
"""
import sys, os, json
import numpy as np, nibabel as nib, trimesh, nilearn
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes

D = sys.argv[1] if len(sys.argv) > 1 else "/tmp/real"
OUT = f"{D}/parts"
FS = os.path.join(os.path.dirname(nilearn.__file__), "datasets", "data", "fsaverage5")
PARTS = json.load(open(f"{D}/labels.json"))
LOBES = PARTS[1:9]
rng = np.random.default_rng(3)

def gii(name): return nib.load(os.path.join(FS, name)).darrays

# ---------- load both hemispheres (pial and white share the same triangles)
hemi = {}
for h, side in (("left", "L"), ("right", "R")):
    p = gii(f"pial_{h}.gii.gz"); w = gii(f"white_{h}.gii.gz")
    hemi[side] = dict(pial=p[0].data.astype(np.float64), white=w[0].data.astype(np.float64),
                      faces=p[1].data.astype(np.int64), sulc=gii(f"sulc_{h}.gii.gz")[0].data.astype(np.float64))

# ---------- fit fsaverage onto the template cortex (target = the template lobe surfaces)
tgt = np.concatenate([np.load(f"{OUT}/{n}.npz")["verts"] for n in LOBES if os.path.exists(f"{OUT}/{n}.npz")])
tree = cKDTree(tgt)
src = np.concatenate([hemi[s]["pial"] for s in "LR"])
M = np.eye(4)                                         # fsaverage is already in (MNI305) millimetres
d0, _ = tree.query(src); print("start, mean distance %.2f mm" % d0.mean())
def apply(M, v): return (M @ np.c_[v, np.ones(len(v))].T)[:3].T
for _ in range(15):                                   # affine refinement, trimmed least squares
    cur = apply(M, src); d, j = tree.query(cur)
    ok = d < np.percentile(d, 85)
    A, *_ = np.linalg.lstsq(np.c_[cur[ok], np.ones(ok.sum())], tgt[j[ok]], rcond=None)
    step = np.eye(4); step[:3, :] = A.T; M = step @ M
d, _ = tree.query(apply(M, src)); print("affine fit, mean distance %.2f mm, 90%% within %.2f mm" % (d.mean(), np.percentile(d, 90)))
np.save(f"{D}/fs2mni.npy", M)

# ---------- smooth: one Loop subdivision of pial and white with the same topology
def loop(v, f):
    m = trimesh.Trimesh(v, f, process=False)
    vv, ff = trimesh.remesh.subdivide_loop(m.vertices, m.faces, iterations=1)
    return vv, ff
outer_img = nib.load(f"{D}/outer.nii.gz"); lab = np.asanyarray(outer_img.dataobj); aff = outer_img.affine; inv = np.linalg.inv(aff)
lobe_mask = (lab >= 1) & (lab <= 8)
_, near = ndi.distance_transform_edt(~lobe_mask, return_indices=True)     # nearest lobe voxel for every voxel

GREY = np.array([0.80, 0.63, 0.59]); SULCUS = np.array([0.50, 0.32, 0.31])
patches = {n: [] for n in LOBES}; closed_pial, closed_white = {}, []
for s in "LR":
    H = hemi[s]
    pv, ff = loop(apply(M, H["pial"]), H["faces"])
    wv, _ = loop(apply(M, H["white"]), H["faces"])
    # sulcal depth on the finer mesh: carry the coarse values over by nearest original vertex
    _, k = cKDTree(apply(M, H["pial"])).query(pv); sulc = H["sulc"][k]
    # light Taubin smoothing keeps the shape but removes facets
    for v in (pv, wv):
        m = trimesh.Trimesh(v, ff, process=False); trimesh.smoothing.filter_taubin(m, lamb=0.5, nu=-0.53, iterations=6); v[:] = m.vertices
    # lobe label per vertex: the template's lobe at (or nearest to) that point, then a majority smoothing
    ijk = np.round((inv @ np.c_[pv, np.ones(len(pv))].T)[:3]).astype(int)
    ijk = np.clip(ijk.T, 0, np.array(lab.shape) - 1).T
    ni = near[:, ijk[0], ijk[1], ijk[2]]
    L = lab[ni[0], ni[1], ni[2]].astype(int)
    want = (1, 3, 5, 7) if s == "L" else (2, 4, 6, 8)        # keep each hemisphere's own lobes
    L = np.where(np.isin(L, want), L, 0)
    edges = trimesh.Trimesh(pv, ff, process=False).edges_unique
    for _ in range(10):
        votes = np.zeros((len(pv), 9))
        np.add.at(votes, (edges[:, 0], L[edges[:, 1]]), 1); np.add.at(votes, (edges[:, 1], L[edges[:, 0]]), 1)
        votes[np.arange(len(pv)), L] += 1.5; votes[:, 0] = 0
        L = votes.argmax(1)
    # colour: pink-grey crowns, darker grooves, faint mottling
    t = np.clip((sulc + 0.25) / 1.3, 0, 1)[:, None] ** 0.9
    col = GREY * (1 - t) + SULCUS * t
    col *= 1 + 0.05 * (rng.random((len(pv), 1)) - 0.5)
    depth = np.clip((sulc + 0.2) * 9.0, 0, 14)                 # rough mm below the outer envelope (for vessel tracing)
    fl = np.array([np.bincount(L[f], minlength=9).argmax() for f in ff])
    for li in want:
        sel = ff[fl == li]
        if not len(sel): continue
        used = np.unique(sel); remap = -np.ones(len(pv), int); remap[used] = np.arange(len(used))
        patches[PARTS[li]] = dict(verts=pv[used], faces=remap[sel], colors=col[used], depth=depth[used])
    # closed surfaces for the cut faces only: the original (coarser) mesh is enough and keeps the website fast
    cp = trimesh.Trimesh(apply(M, H["pial"]), H["faces"], process=False); trimesh.smoothing.filter_taubin(cp, iterations=4)
    cw = trimesh.Trimesh(apply(M, H["white"]), H["faces"], process=False); trimesh.smoothing.filter_taubin(cw, iterations=4)
    closed_pial[s] = cp; closed_white.append(cw)
    print(s, "pial watertight", closed_pial[s].is_watertight, "volume %.0f cm3" % (closed_pial[s].volume / 1000),
          "| white volume %.0f cm3" % (closed_white[-1].volume / 1000))

def save(name, v, f, c, **extra):
    np.savez_compressed(f"{OUT}/{name}.npz", verts=np.asarray(v, np.float32), faces=np.asarray(f, np.int32),
                        colors=np.clip(np.asarray(c, np.float32), 0, 1), **extra)
    print(f"{name:12s} tris {len(f):7d}")

for n, P in patches.items():
    save(n, P["verts"], P["faces"], P["colors"], depth=P["depth"].astype(np.float32))
for s in "LR":
    m = closed_pial[s]; save(f"Cortex_{s}", m.vertices, m.faces, np.tile(GREY, (len(m.vertices), 1)))

# ---------- white matter: both cerebral white surfaces (the cerebellum's white core is added by allen_parts.py)
wm = trimesh.util.concatenate(closed_white)
save("WhiteMatter", wm.vertices, wm.faces, np.tile([0.94, 0.90, 0.83], (len(wm.vertices), 1)))

