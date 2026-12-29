"""Align the angiography subject (chris_t1 / chris_MRA) to the ICBM 2009 template.

Finds a 9-parameter affine (shift, rotation, scale) that best matches chris_t1 to the
template inside the template's brain mask (normalised cross-correlation), then saves it
as mra_to_mni.npy: a 4x4 matrix taking chris scanner mm to template (MNI) mm.
"""
import sys, numpy as np, nibabel as nib
from scipy import ndimage as ndi, optimize

SRC = sys.argv[1] if len(sys.argv) > 1 else "/tmp/brain_src"
T = nib.load(f"{SRC}/ICBM2009asym.nii.gz"); t = np.asanyarray(T.dataobj).astype(np.float32)
C = nib.load(f"{SRC}/chris_t1.nii.gz"); c = np.asanyarray(C.dataobj).astype(np.float32)

# work at 3 mm on a grid in template mm space
step = 3.0
ii = np.mgrid[0:t.shape[0]:step, 0:t.shape[1]:step, 0:t.shape[2]:step].reshape(3, -1)
xyz = (T.affine[:3, :3] @ ii + T.affine[:3, 3:4])                    # template mm
tv = ndi.map_coordinates(ndi.gaussian_filter(t, 1.5), ii, order=1)
mask = ndi.map_coordinates(ndi.binary_dilation(t > 40, iterations=4).astype(np.float32), ii, order=0) > 0.5
xyz, tv = xyz[:, mask], tv[mask]
cs = ndi.gaussian_filter(c, 1.5 / 0.88)
Cinv = np.linalg.inv(C.affine)

def rot(a, b, g):
    ca, sa, cb, sb, cg, sg = np.cos(a), np.sin(a), np.cos(b), np.sin(b), np.cos(g), np.sin(g)
    Rx = np.array([[1, 0, 0], [0, ca, -sa], [0, sa, ca]]); Ry = np.array([[cb, 0, sb], [0, 1, 0], [-sb, 0, cb]])
    Rz = np.array([[cg, -sg, 0], [sg, cg, 0], [0, 0, 1]]); return Rz @ Ry @ Rx

def mat(p):                     # template mm -> chris mm
    M = np.eye(4); M[:3, :3] = rot(*p[3:6]) @ np.diag(np.exp(p[6:9])); M[:3, 3] = p[:3]; return M

def cost(p):
    M = mat(p); q = M[:3, :3] @ xyz + M[:3, 3:4]
    vox = Cinv[:3, :3] @ q + Cinv[:3, 3:4]
    cv = ndi.map_coordinates(cs, vox, order=1, cval=0)
    a, b = tv - tv.mean(), cv - cv.mean()
    return -float((a * b).sum() / (np.sqrt((a * a).sum() * (b * b).sum()) + 1e-9))

p0 = np.zeros(9)
best = optimize.minimize(cost, p0, method="Powell", options={"maxiter": 4000, "xtol": 1e-3, "ftol": 1e-5})
print("NCC start", -cost(p0), "-> end", -best.fun)
print("params", np.round(best.x, 3))
M = mat(best.x)                 # template -> chris
np.save(f"{SRC}/mra_to_mni.npy", np.linalg.inv(M))
print(np.round(np.linalg.inv(M), 3))
