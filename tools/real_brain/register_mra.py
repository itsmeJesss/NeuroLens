"""Step 3a: bring the real MR angiogram (chris_MRA) into the template's space.

MRA -> same person's T1 (rigid, mutual information), then T1 -> MNI template (affine).
Writes mra2mni.tfm (SimpleITK transform, LPS physical coordinates) and a check image.
"""
import sys
import numpy as np, SimpleITK as sitk
from scipy import ndimage as ndi

D = sys.argv[1] if len(sys.argv) > 1 else "/tmp/real"
rd = lambda f: sitk.Cast(sitk.ReadImage(f"{D}/{f}"), sitk.sitkFloat32)
t1, mra, mni = rd("chris_t1.nii.gz"), rd("chris_MRA.nii.gz"), rd("mni152.nii.gz")

def reg(fixed, moving, tx, iters=(200, 100, 60), shrink=(4, 2, 1), smooth=(2, 1, 0), mask=None):
    R = sitk.ImageRegistrationMethod()
    R.SetMetricAsMattesMutualInformation(48)
    R.SetMetricSamplingStrategy(R.RANDOM); R.SetMetricSamplingPercentage(0.15, 7)
    if mask is not None: R.SetMetricFixedMask(mask)
    R.SetInterpolator(sitk.sitkLinear)
    R.SetOptimizerAsRegularStepGradientDescent(2.0, 1e-4, iters[0], relaxationFactor=0.6)
    R.SetOptimizerScalesFromPhysicalShift()
    R.SetShrinkFactorsPerLevel(list(shrink)); R.SetSmoothingSigmasPerLevel(list(smooth))
    R.SetInitialTransform(tx, inPlace=False)
    out = R.Execute(fixed, moving)
    print("  metric", round(R.GetMetricValue(), 4), "stop:", R.GetOptimizerStopConditionDescription()[:60])
    return out

# T1 brain only (simple skull strip: threshold, erode, largest piece, dilate back)
a = sitk.GetArrayFromImage(t1)
m = a > np.percentile(a[a > 10], 35)
m = ndi.binary_erosion(m, iterations=4)
lab, n = ndi.label(m); m = lab == (1 + np.argmax(ndi.sum(m, lab, range(1, n + 1))))
m = ndi.binary_fill_holes(ndi.binary_dilation(m, iterations=4))
t1b = sitk.GetImageFromArray((a * m).astype(np.float32)); t1b.CopyInformation(t1)
print("T1 brain volume (cm3):", round(m.sum() * np.prod(t1.GetSpacing()) / 1000))

print("MRA -> T1 (rigid)")
init = sitk.CenteredTransformInitializer(t1, mra, sitk.Euler3DTransform(), sitk.CenteredTransformInitializerFilter.GEOMETRY)
r1 = reg(t1, mra, init)
print("T1 -> MNI (affine)")
init2 = sitk.CenteredTransformInitializer(mni, t1b, sitk.AffineTransform(3), sitk.CenteredTransformInitializerFilter.MOMENTS)
r2 = reg(mni, t1b, init2, iters=(300, 150, 80))
# composite: a point in MNI -> T1 -> MRA
comp = sitk.CompositeTransform([r2, r1])
sitk.WriteTransform(r2, f"{D}/mni2t1.tfm"); sitk.WriteTransform(r1, f"{D}/t12mra.tfm")
# check: MRA resampled into MNI space
res = sitk.Resample(mra, mni, comp, sitk.sitkLinear, 0.0)
sitk.WriteImage(res, f"{D}/mra_in_mni.nii.gz")
t1r = sitk.Resample(t1b, mni, r2, sitk.sitkLinear, 0.0); sitk.WriteImage(t1r, f"{D}/t1_in_mni.nii.gz")
print("done")
