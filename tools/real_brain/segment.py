"""Step 1: label a real brain (ICBM 2009 MNI template, 0.5 mm) into the NeuroLens parts.

Inputs (public, from the NiiVue demo images):
  mni152hr.nii.gz              skull-stripped ICBM152 2009 template, 0.5 mm
  JulichBrainAtlas31_LH/RH     cytoarchitectonic atlas, used to split cortex into lobes
  atl-Anatom.nii.gz            cerebellar atlas (Diedrichsen), used for the cerebellum
Output: labels.nii.gz (uint8) with the part ids below.
"""
import sys, json, gzip, struct
import numpy as np, nibabel as nib
from scipy import ndimage as ndi
from nibabel.processing import resample_from_to

D = sys.argv[1] if len(sys.argv) > 1 else "/tmp/real"
PARTS = ["", "Frontal_L", "Frontal_R", "Parietal_L", "Parietal_R", "Temporal_L", "Temporal_R",
         "Occipital_L", "Occipital_R", "Cerebellum", "Brainstem", "WhiteMatter", "DeepGrey", "Ventricles"]
ID = {n: i for i, n in enumerate(PARTS)}

t1 = nib.load(f"{D}/mni152hr.nii.gz"); img = np.asanyarray(t1.dataobj).astype(np.float32)
aff = t1.affine; vox = 0.5

# --- brain mask, grey and white matter by intensity (GM peak ~168, WM peak ~208, CSF < 80)
sm = ndi.gaussian_filter(img, 0.6)
brain = sm > 105
brain = ndi.binary_opening(brain, iterations=1)
lab, n = ndi.label(brain); sizes = ndi.sum(brain, lab, range(1, n + 1)); brain = lab == (1 + int(np.argmax(sizes)))
solid = ndi.binary_fill_holes(brain)          # brain with small enclosed gaps filled
# a smooth envelope (sulci closed) to find what lies deep inside: ventricles and deep grey matter
small = ndi.zoom(solid.astype(np.uint8), 0.5, order=0)
ball = np.linalg.norm(np.indices((13, 13, 13)) - 6, axis=0) <= 6
env = ndi.binary_fill_holes(ndi.binary_closing(np.pad(small, 8), ball))[8:-8, 8:-8, 8:-8]
env = ndi.zoom(env.astype(np.uint8), 2, order=0)[:img.shape[0], :img.shape[1], :img.shape[2]]
env = np.pad(env, [(0, img.shape[i] - env.shape[i]) for i in range(3)]) > 0
wm = (sm > 190) & brain

# --- lobes from the Julich atlas (nearest labelled cortex, on a 1 mm grid)
def mz3_labels(path):
    b = gzip.open(path).read(); nskip = struct.unpack("<I", b[12:16])[0]
    return json.loads(b[16:16 + nskip])["labels"]
names = mz3_labels(f"{D}/JulichBrainAtlas31_LH.mz3")
RULES = [("occipital", ["hOc", "V1", "V2", "LOC", "Cuneus", "LingG", "CalcS"]),
         ("parietal", ["PostCG", "PostCS", "IPL", "SPL", "IPS", "POperc", "hPO1", "PFop", "PFcm"]),
         ("temporal", ["STG", "STS", "HESCHL", "FusG", "PhG", "OTS", "CoS", "Hippocampus", "Amygdala",
                       "Entorhinal", "Piriform", "TeI", "Te ", "Insula"]),
         ("frontal", ["PreCG", "SFG", "MFG", "IFG", "IFS", "SFS", "PreCS", "OFC", "FPole", "Frontal Operculum",
                      "SMA", "ACC", "sACC", "pACC", "Area 33", "Area 25"])]
SKIP = ["Thalamus", "Metathalamus", "Basal Forebrain", "Striatum", "Pallidum", "Midbrain", "Subthalamus",
        "Cerebellum", "GapMap"]
lobe_of = {}
for i, nm in enumerate(names):
    if not nm or any(s in nm for s in SKIP): continue
    for lobe, keys in RULES:
        if any(k in nm for k in keys): lobe_of[i] = lobe; break
print("mapped atlas areas:", len(lobe_of), "of", len(names) - 1)

ref1 = nib.Nifti1Image(np.zeros((157, 197, 165), np.uint8), nib.load(f"{D}/JulichBrainAtlas31_LH.nii.gz").affine)
seed = np.zeros(ref1.shape, np.uint8)   # 1..8 = lobe x hemisphere
for hemi, f in (("L", "JulichBrainAtlas31_LH.nii.gz"), ("R", "JulichBrainAtlas31_RH.nii.gz")):
    a = np.asanyarray(nib.load(f"{D}/{f}").dataobj)
    for i, lobe in lobe_of.items():
        seed[a == i] = ID[f"{lobe.capitalize()}_{hemi}"]
dist, (ix, iy, iz) = ndi.distance_transform_edt(seed == 0, return_indices=True)
near1 = seed[ix, iy, iz]
near = np.asanyarray(resample_from_to(nib.Nifti1Image(near1, ref1.affine), t1, order=0).dataobj).astype(np.uint8)

# hemisphere by the midline: keep left/right honest even where the atlas is far away
ijk = np.indices(img.shape, dtype=np.float32)
X = aff[0, 0] * ijk[0] + aff[0, 3]; Y = aff[1, 1] * ijk[1] + aff[1, 3]; Z = aff[2, 2] * ijk[2] + aff[2, 3]
del ijk
lobe_kind = (near + 1) // 2        # 1 frontal, 2 parietal, 3 temporal, 4 occipital
hemi_lab = np.where(X < 0, 0, 1)   # MNI: negative x = left
lobes = np.where(lobe_kind > 0, (lobe_kind - 1) * 2 + 1 + hemi_lab, 0).astype(np.uint8)

# --- cerebellum from the cerebellar atlas (any region), brainstem by position
cb = nib.load(f"{D}/atl-Anatom.nii.gz"); cbd = np.asanyarray(cb.dataobj)
cbm = np.zeros(cbd.shape, np.uint8)
for ch in cbd.dtype.names: cbm |= (cbd[ch] > 0)
cbm = np.squeeze(cbm)
cbm = np.asanyarray(resample_from_to(nib.Nifti1Image(cbm.astype(np.uint8), cb.affine), t1, order=0).dataobj) > 0
cbm = ndi.binary_dilation(cbm, iterations=4) & solid & (Z < 0) & (Y < -35)
stem = solid & ~cbm & (np.abs(X) < 15) & (Y > -48) & (Y < -8) & (Z < -6)
stem |= solid & ~cbm & (np.abs(X) < 13) & (Z < -40)      # medulla
# keep only the part of the "stem" box that joins the medulla (drop medial temporal bits)
lab, n = ndi.label(stem); keep = np.unique(lab[stem & (Z < -40)]); stem = np.isin(lab, keep[keep > 0])

# --- deep grey matter (thalamus, caudate, putamen) and ventricles
dout = ndi.distance_transform_edt(env, sampling=vox)
deep = brain & ~wm & (sm > 150) & (dout > 20) & (np.abs(X) < 34) & (Z > -14) & (Z < 26) & ~cbm & ~stem
deep = ndi.binary_opening(deep, iterations=2)
lab, n = ndi.label(deep); sizes = ndi.sum(deep, lab, range(1, n + 1))
deep = np.isin(lab, 1 + np.where(sizes > 4000)[0])
vent = env & ~brain & (sm < 110) & (dout > 12)
lab, n = ndi.label(vent); sizes = ndi.sum(vent, lab, range(1, n + 1))
vent = np.isin(lab, 1 + np.where(sizes > 600)[0])

outer = np.zeros(img.shape, np.uint8)            # solid parts that make the outside (lobes include their white matter)
solid = solid | vent
cereb = solid & ~cbm & ~stem
outer[cereb] = lobes[cereb]
outer[cbm] = ID["Cerebellum"]; outer[stem] = ID["Brainstem"]
inner = np.zeros(img.shape, np.uint8)            # parts nested inside them
inner[wm & (cereb | cbm)] = ID["WhiteMatter"]
inner[deep] = ID["DeepGrey"]; inner[vent] = ID["Ventricles"]
nib.save(nib.Nifti1Image(outer, aff), f"{D}/outer.nii.gz"); nib.save(nib.Nifti1Image(inner, aff), f"{D}/inner.nii.gz")
for i, n in enumerate(PARTS[1:], 1):
    v = (outer == i).sum() if i <= 10 else (inner == i).sum()
    print(f"{n:12s} {int(v * vox**3 / 1000):6d} cm3")
json.dump(PARTS, open(f"{D}/labels.json", "w"))
