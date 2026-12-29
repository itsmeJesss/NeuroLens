"""Step 3b: blood vessels and the pituitary gland.

* Arteries at the base of the brain (circle of Willis, carotid, basilar, middle/anterior/posterior
  cerebral arteries) come from a real MR angiogram (chris_MRA), moved into template space.
* Surface arteries and veins are traced along the sulci of the real cortex, in the pattern of the
  middle, anterior and posterior cerebral arteries and the superficial cerebral veins.
* The dural venous sinuses (superior sagittal, straight, transverse, sigmoid) follow the brain's outline.
Writes Arteries.npz, Veins.npz and PituitaryRegion.npz next to the other parts (MNI millimetres).
"""
import sys, os, json
import numpy as np, nibabel as nib, SimpleITK as sitk, trimesh
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes

D = sys.argv[1] if len(sys.argv) > 1 else "/tmp/real"
OUT = f"{D}/parts"
rng = np.random.default_rng(7)
outer_img = nib.load(f"{D}/outer.nii.gz"); aff = outer_img.affine; outer = np.asanyarray(outer_img.dataobj)
depth_s = np.load(f"{D}/env_depth.npy")                      # 1 mm grid, same origin as outer (zoom 0.5)
inv = np.linalg.inv(aff)
def depth_at(p):
    ijk = (inv @ np.c_[p, np.ones(len(p))].T)[:3] / 2.0
    return ndi.map_coordinates(depth_s, ijk, order=1, mode="nearest")

# ---------- cortex surface for tracing: all lobes together
verts, norms, deps = [], [], []
for n in ["Frontal_L", "Frontal_R", "Parietal_L", "Parietal_R", "Temporal_L", "Temporal_R", "Occipital_L", "Occipital_R"]:
    z = np.load(f"{OUT}/{n}.npz"); m = trimesh.Trimesh(z["verts"], z["faces"], process=False)
    verts.append(m.vertices); norms.append(m.vertex_normals)
    deps.append(depth_at(m.vertices))            # depth below the brain's smooth outer envelope (mm)
V = np.concatenate(verts); N = np.concatenate(norms)
# smooth normals (local average) so vessels lie over the grooves rather than following every wiggle
tree = cKDTree(V)
_, nb = tree.query(V, k=24); Ns = N[nb].mean(1); Ns /= np.linalg.norm(Ns, axis=1, keepdims=True)
DV = np.concatenate(deps)

def snap(p):
    _, i = tree.query(p); return i

def trace(start, target, steps=60, step=2.2, prefer_sulci=True, jitter=0.35):
    i = snap(start); p = V[i]; path = [i]; d = None
    for _ in range(steps):
        n = Ns[i]; want = target - V[i]
        if np.linalg.norm(want) < 4: break
        want = want - n * (want @ n); want /= (np.linalg.norm(want) + 1e-9)
        if d is None: d = want
        best, bi = -1e9, None
        for ang in np.linspace(-0.9, 0.9, 9):
            axis = n; c, s = np.cos(ang), np.sin(ang)
            dd = d * c + np.cross(axis, d) * s + axis * (axis @ d) * (1 - c)
            dd = dd - n * (dd @ n); dd /= (np.linalg.norm(dd) + 1e-9)
            j = snap(V[i] + dd * step)
            if j in path[-6:]: continue
            score = 1.4 * (dd @ want) + 0.6 * (dd @ d) + (0.22 * min(DV[j], 6) if prefer_sulci else 0) + jitter * rng.standard_normal()
            if score > best: best, bi, bd = score, j, dd
        if bi is None: break
        d = bd; i = bi; path.append(i)
    return path

def lift(path, r):
    """Raise traced points from the groove floor towards the brain's outer envelope."""
    p = V[path]; n = Ns[path]; dep = DV[path]
    lift_by = np.clip(dep * 0.92, 0, 16) + r * 0.9          # rest on the surface, bridging the grooves (as in the arachnoid)
    medial = (np.abs(p[:, 0]) < 14) & (np.abs(n[:, 0]) > 0.55)       # inner (medial) surface: lie flat, don't cross the midline
    lift_by[medial] = r * 0.9 + 0.3
    return p + n * lift_by[:, None]

def smooth_line(p, it=2):
    for _ in range(it):
        q = [p[0]]
        for a, b in zip(p[:-1], p[1:]): q += [0.75 * a + 0.25 * b, 0.25 * a + 0.75 * b]
        q.append(p[-1]); p = np.array(q)
    return p

def tube(pts, r0, r1, seg=None):
    seg = seg or (8 if r0 >= 0.9 else 6)
    pts = smooth_line(np.asarray(pts, float))
    if len(pts) < 2: return None
    keep = [0]
    for k in range(1, len(pts)):
        if np.linalg.norm(pts[k] - pts[keep[-1]]) > max(1.0, 1.6 * r0): keep.append(k)
    pts = pts[keep]
    if len(pts) < 2: return None
    T = np.gradient(pts, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-9
    a = np.array([0, 0, 1.0]) if abs(T[0][2]) < 0.9 else np.array([1.0, 0, 0])
    Nn = np.cross(T[0], a); Nn /= np.linalg.norm(Nn)
    rings, Ncur = [], Nn
    for k in range(len(pts)):
        Ncur = Ncur - T[k] * (Ncur @ T[k]); Ncur /= np.linalg.norm(Ncur) + 1e-9
        B = np.cross(T[k], Ncur); t = k / (len(pts) - 1); r = r0 + (r1 - r0) * t
        ang = np.linspace(0, 2 * np.pi, seg, endpoint=False)
        rings.append(pts[k] + r * (np.cos(ang)[:, None] * Ncur + np.sin(ang)[:, None] * B))
    vv = np.concatenate(rings + [pts[:1], pts[-1:]]); L = len(pts); f = []
    for k in range(L - 1):
        for s in range(seg):
            a0, a1 = k * seg + s, k * seg + (s + 1) % seg; b0, b1 = a0 + seg, a1 + seg
            f += [[a0, b0, a1], [a1, b0, b1]]
    c0, c1 = L * seg, L * seg + 1
    for s in range(seg):
        f.append([c0, (s + 1) % seg, s])
        f.append([c1, (L - 1) * seg + s, (L - 1) * seg + (s + 1) % seg])
    m = trimesh.Trimesh(vv, np.array(f), process=True)
    if m.volume < 0: m.invert()
    return m

def tree_vessels(origin, targets, r_main, r_branch, branch_p=0.7, steps=70):
    meshes = []
    for tg in targets:
        tg = np.array(tg, float)
        path = trace(np.array(origin, float), tg, steps=steps)
        pts = lift(path, r_main)
        m = tube(pts, r_main, r_main * 0.45); meshes += [m] if m is not None else []
        # side branches leaving the main vessel
        for k in range(6, len(path) - 6, 9):
            if rng.random() > branch_p: continue
            side = np.cross(Ns[path[k]], V[path[min(k + 2, len(path) - 1)]] - V[path[k - 2]])
            side /= np.linalg.norm(side) + 1e-9
            if rng.random() < 0.5: side = -side
            sub_t = V[path[k]] + side * rng.uniform(18, 32) + (tg - V[path[k]]) * 0.25
            sp = trace(V[path[k]], sub_t, steps=18, jitter=0.5)
            m = tube(lift(sp, r_branch), r_branch, r_branch * 0.4); meshes += [m] if m is not None else []
    return meshes

arteries, veins = [], []
# ---------- surface vessels: meandering shortest paths over each hemisphere's outer envelope
# The envelope is the cortex with its grooves closed (like the arachnoid membrane), so vessels lie on top
# of the folds and bridge the sulci, as they do in a real brain.
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
def envelope(side):
    z = np.load(f"{OUT}/Cortex_{side}.npz"); m = trimesh.Trimesh(z["verts"], z["faces"], process=False)
    lo = m.bounds[0] - 8; pitch = 1.0
    shape = np.ceil((m.bounds[1] + 8 - lo) / pitch).astype(int)
    vox = m.voxelized(pitch).fill()
    grid = np.zeros(shape, bool); idx = np.round((vox.points - lo) / pitch).astype(int)
    idx = idx[(idx >= 0).all(1) & (idx < shape).all(1)]; grid[tuple(idx.T)] = True
    ball = np.linalg.norm(np.indices((9, 9, 9)) - 4, axis=0) <= 4
    grid = ndi.binary_closing(grid, ball, iterations=1)
    f = ndi.gaussian_filter(grid.astype(np.float32), 1.0)
    vv, ff, _, _ = marching_cubes(f, 0.5); vv = vv * pitch + lo
    e = trimesh.Trimesh(vv, ff, process=True)
    e = sorted(e.split(only_watertight=False), key=lambda c: -len(c.faces))[0]
    trimesh.smoothing.filter_taubin(e, iterations=8)
    return e
ENV = {}
for side in "LR":
    e = envelope(side); ed = e.edges_unique; w = e.edges_unique_length
    ENV[side] = dict(mesh=e, V=e.vertices, N=e.vertex_normals, ed=ed, w=w, tree=cKDTree(e.vertices))
    print("envelope", side, len(e.faces), "tris")
def path_on(side, p0, p1, meander=0.55):
    E = ENV[side]; n = len(E["V"])
    w = E["w"] * (1 + meander * rng.random(len(E["w"])))          # random costs -> natural wiggles
    G = coo_matrix((np.r_[w, w], (np.r_[E["ed"][:, 0], E["ed"][:, 1]], np.r_[E["ed"][:, 1], E["ed"][:, 0]])), shape=(n, n)).tocsr()
    a = E["tree"].query(p0)[1]; b = E["tree"].query(p1)[1]
    _, pred = dijkstra(G, indices=a, return_predecessors=True)
    out = [b]
    while out[-1] != a and pred[out[-1]] >= 0: out.append(pred[out[-1]])
    return np.array(out[::-1])
def vessel(side, p0, p1, r0, r1, branches=0, br_len=(14, 26), br_r=0.5):
    E = ENV[side]; ids = path_on(side, p0, p1)
    if len(ids) < 3: return []
    pts = E["V"][ids] + E["N"][ids] * (r0 * 0.6)
    out = [tube(pts, r0, r1)]
    for _ in range(branches):
        k = int(rng.integers(len(ids) // 6, max(len(ids) // 6 + 1, len(ids) * 5 // 6)))
        q = E["V"][ids[k]]; nrm = E["N"][ids[k]]
        t = np.cross(nrm, E["V"][ids[min(k + 3, len(ids) - 1)]] - E["V"][ids[max(k - 3, 0)]]); t /= np.linalg.norm(t) + 1e-9
        tgt = q + t * (1 if rng.random() < 0.5 else -1) * rng.uniform(*br_len) + (np.array(p1) - q) * 0.15
        sub = path_on(side, q, tgt, 0.8)
        if len(sub) > 3:
            out.append(tube(E["V"][sub] + E["N"][sub] * (br_r * 0.6), br_r, br_r * 0.45))
    return [m for m in out if m is not None]

for side, sx in (("L", -1), ("R", 1)):
    X = lambda p: np.array([sx * abs(p[0]), p[1], p[2]], float)
    syl = X([46, 4, -6])                                          # where the middle cerebral artery leaves the Sylvian fissure
    for t in [[34, 46, 24], [44, 26, 40], [48, 4, 52], [46, -20, 60], [44, -46, 54], [48, -66, 34], [56, -56, 6],
              [60, -36, -8], [58, -14, -16], [50, 14, -24]]:
        arteries += vessel(side, syl, X(t), 0.85, 0.35, branches=3)
    # anterior and posterior cerebral artery branches reaching over the top and back edges
    for t in [[14, 60, 30], [12, 40, 56], [10, 10, 70], [10, -24, 72], [12, -56, 60]]:
        arteries += vessel(side, X([8, 50, 6]) if t[1] > 0 else X([8, -60, 40]), X(t), 0.6, 0.3, branches=1)
    for t in [[22, -96, 4], [36, -80, -10], [44, -60, -18]]:
        arteries += vessel(side, X([24, -50, -16]), X(t), 0.7, 0.3, branches=2)
    # superficial cerebral veins running up to the superior sagittal sinus
    for y in (46, 30, 14, -2, -18, -34, -50, -66, -80):
        z0 = 6 if -60 < y < 30 else 14
        veins += vessel(side, X([58 if -60 < y < 30 else 48, y, z0]), X([8, y - 10, 70 if -56 < y < 24 else 56]), 1.1, 0.7, branches=2, br_r=0.55)
    veins += vessel(side, X([54, -28, 4]), X([44, 12, -18]), 1.2, 0.8, branches=2)          # superficial middle cerebral vein
    veins += vessel(side, X([56, -30, 2]), X([46, -78, -14]), 1.0, 0.7, branches=1)         # vein of Labbe

# ---------- dural venous sinuses along the brain's outline
env_mid = depth_s.shape
solid = outer > 0
def top_of_midline(y):
    j = int(round((inv @ [0, y, 0, 1])[1]))
    i0 = int(round((inv @ [-3, 0, 0, 1])[0])); i1 = int(round((inv @ [3, 0, 0, 1])[0]))
    col = solid[min(i0, i1):max(i0, i1) + 1, j, :].any(0)
    k = np.where(col)[0]
    return None if not len(k) else (aff @ [0, 0, k.max(), 1])[2]
sss = []
for y in np.arange(62, -96, -3.0):
    z = top_of_midline(y)
    if z is not None: sss.append([0, y, z + 3.5])
# bend down behind the occipital poles to the confluence of sinuses
sss += [[0, -101, 8], [0, -104, -4], [0, -101, -14]]
veins.append(tube(sss, 2.2, 4.2, seg=12))
conf = np.array([0, -101.0, -14])
for sx in (-1, 1):
    tr = [conf, [sx * 18, -102, -18], [sx * 34, -94, -22], [sx * 46, -80, -26], [sx * 52, -64, -32], [sx * 48, -54, -42], [sx * 42, -44, -52]]
    veins.append(tube(tr, 3.8, 3.0, seg=12))
veins.append(tube([[0, -40, 4], [0, -48, 2], [0, -62, -2], [0, -80, -8], conf], 1.6, 2.6, seg=10))   # straight sinus

# ---------- arteries at the base from the real angiogram
mra = nib.load(f"{D}/chris_MRA.nii.gz"); a = np.asanyarray(mra.dataobj).astype(np.float32)
a = ndi.gaussian_filter(a, 0.5)
thr = np.percentile(a, 99.35)
mask = a > thr
lab, n = ndi.label(mask); sizes = ndi.sum(mask, lab, range(1, n + 1))
keep = 1 + np.argsort(sizes)[::-1][:12]; keep = [k for k in keep if sizes[k - 1] > 1500]
mask = np.isin(lab, keep)
f = ndi.gaussian_filter(np.pad(mask.astype(np.float32), 2), 0.7)
vv, ff, _, _ = marching_cubes(f, 0.5); vv = vv - 2
ras = (mra.affine @ np.c_[vv, np.ones(len(vv))].T)[:3].T
r1 = sitk.ReadTransform(f"{D}/t12mra.tfm"); r2 = sitk.ReadTransform(f"{D}/mni2t1.tfm")
i1, i2 = r1.GetInverse(), r2.GetInverse()
lps = ras * [-1, -1, 1]
# the template's file has different qform/sform origins: go through voxel indices to stay in the sform (MNI) frame
mni_s = sitk.ReadImage(f"{D}/mni152.nii.gz"); mni_aff = nib.load(f"{D}/mni152.nii.gz").affine
idx = np.array([mni_s.TransformPhysicalPointToContinuousIndex(i2.TransformPoint(i1.TransformPoint(tuple(map(float, p))))) for p in lps])
out = (mni_aff @ np.c_[idx, np.ones(len(idx))].T)[:3].T
m = trimesh.Trimesh(out, ff, process=True)
parts = [p for p in m.split(only_watertight=False) if len(p.faces) > 300]
# drop pieces outside the head region of the template (fat, skin)
cen_ok = []
print("pieces", len(parts), [np.round(p.centroid).tolist() for p in parts[:8]], len(m.faces))
for p in parts:
    c = p.centroid; ijk = np.round(inv @ [*c, 1])[:3].astype(int)
    inside = all(0 <= ijk[d] < outer.shape[d] for d in range(3))
    if inside and abs(c[0]) < 70 and -60 < c[1] < 50 and -60 < c[2] < 30: cen_ok.append(p)
base = trimesh.util.concatenate(cen_ok)
import pymeshlab
ms = pymeshlab.MeshSet(); ms.add_mesh(pymeshlab.Mesh(base.vertices, base.faces))
ms.meshing_decimation_quadric_edge_collapse(targetfacenum=40000, preservetopology=True)
mm = ms.current_mesh(); base = trimesh.Trimesh(mm.vertex_matrix(), mm.face_matrix(), process=True)
for p in base.split(only_watertight=False):
    pass
arteries.append(base)
print("angiogram arteries:", len(cen_ok), "pieces", len(base.faces), "tris")

def save(name, meshes, color):
    meshes = [m for m in meshes if m is not None and len(m.faces)]
    m = trimesh.util.concatenate(meshes)
    c = np.tile(color, (len(m.vertices), 1)).astype(np.float32)
    c *= 1 + 0.06 * (rng.random((len(c), 1)) - 0.5)
    np.savez_compressed(f"{OUT}/{name}.npz", verts=m.vertices.astype(np.float32), faces=m.faces.astype(np.int32), colors=np.clip(c, 0, 1))
    print(f"{name:12s} tris {len(m.faces):6d} pieces {len(meshes)}")

save("Arteries", arteries, np.array([0.70, 0.12, 0.10]))
save("Veins", veins, np.array([0.28, 0.20, 0.42]))

# ---------- pituitary gland on its stalk, below the hypothalamus
# gland in the sella turcica, hanging from the hypothalamus on the infundibulum (approximate MNI position)
gl = trimesh.creation.icosphere(4, 1.0); gl.apply_scale([6.5, 5.0, 3.8]); gl.apply_translation([0, 1.0, -30])
stalk = tube([[0, -4, -11], [0, -3, -18], [0, -1.5, -24], [0, 0.5, -27.5]], 1.5, 1.2)
zlow = -17
pit = trimesh.util.concatenate([gl, stalk])
np.savez_compressed(f"{OUT}/PituitaryRegion.npz", verts=pit.vertices.astype(np.float32), faces=pit.faces.astype(np.int32),
                    colors=np.tile([0.86, 0.60, 0.52], (len(pit.vertices), 1)).astype(np.float32))
print("pituitary at z", round(zlow - 13, 1))
