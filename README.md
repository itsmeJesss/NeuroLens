# NeuroLens

An explainable brain-tumour MRI classifier paired with a labelled, clickable 3D brain.

> ## Educational use only, not for diagnosis
> NeuroLens is a student project for learning about deep learning, explainability and
> brain anatomy. It is **not a medical device**, has not been clinically validated, and
> must not be used to diagnose, rule out or guide treatment of any condition.
> High accuracy on a public Kaggle dataset does not carry over to real scans from other
> hospitals, scanners or patients. Grad-CAM shows where the model *looked*, not where a
> tumour *is*. The highlighted 3D regions are a simplified map of where each tumour type
> *typically* arises; they are not derived from the scan. Anyone with health concerns
> should see a qualified doctor.

## What's in the folder

| Path | What it is |
|---|---|
| `blender/neurolens_blender.py` | One script that rebuilds the whole 3D side from scratch (brain, metadata, materials, lighting, renders, turntable, GLB export, `.blend` save) |
| `blender/neurolens.blend` | Saved scene; the script is also stored inside it as a Text block |
| `renders/` | `glioma.png`, `meningioma.png`, `pituitary.png`, `notumor.png`, `overview.png` (1024x1024, Eevee) |
| `turntable.mp4` | 120-frame 360° turntable |
| `web/index.html` + `web/brain.glb` | Three.js viewer |
| `NeuroLens_Classifier.ipynb` | Colab notebook: download data, fine-tune ResNet18, metrics, Grad-CAM |

## 1. 3D brain (Blender 4.2+ / 5.x)

```bash
blender --background --python blender/neurolens_blender.py -- --out ./neurolens_out
# skip the turntable:            add  --no-turntable
# split your own imported mesh:  add  --source "NameOfYourMesh"
```
Or open Blender, paste the script into the Text Editor and press Run.

* 11 parts, each its own object and collection: `Frontal_L/R`, `Parietal_L/R`, `Temporal_L/R`,
  `Occipital_L/R`, `Cerebellum`, `Brainstem`, `PituitaryRegion`. About 49k triangles in total, 1 unit wide,
  scale and rotation applied, origins at each part's centre.
* Orientation: +Z up, face toward −Y, the patient's **left** is +X (the renders show the left side).
* Custom properties on every object: `label`, `function`, `typical_tumor_types` (list), `is_cortex`, `glow`.
  They are exported as glTF `extras` and arrive in Three.js as `mesh.userData`.
* Materials are named after their objects (Principled BSDF). Emission Strength is driven by the
  object's `glow` property (0–1), so setting `obj["glow"] = 1` lights it up.
* In Blender's Python console, after running the script:
  ```python
  highlight(["Temporal_L", "Temporal_R"])   # red glow; everything else muted and ~35% transparent
  show_overview()                           # every part in its own colour
  ```
* The script never deletes objects it didn't create. Anything already in the scene, including an imported
  brain, is hidden. With `--source`, the imported mesh is copied, fitted to the layout and split by
  nearest region (two attempts at most). If that fails, the stylised brain is built instead.

## 2. Classifier (Google Colab)

1. Upload `NeuroLens_Classifier.ipynb` to Colab and set **Runtime → Change runtime type → T4 GPU**.
2. Run all cells. It downloads the Kaggle *Brain Tumor MRI Dataset*
   (`masoudnickparvar/brain-tumor-mri-dataset`) with `kagglehub`. If asked for credentials, use the
   optional `kaggle.json` cell.
3. Outputs (zipped at the end): `neurolens_resnet18.pt`, `metrics.json`, `confusion_matrix.png`,
   six `gradcam_*.png` plus `gradcam_grid.png`, and `sample_predictions.json`.

Notes:
* Switch to EfficientNet-B0 by setting `ARCH = "efficientnet_b0"`.
* Test images that are byte-identical to training images are removed before scoring, because this
  dataset contains duplicates that inflate accuracy. Report the cleaned number.
* Expect high accuracy on this dataset. Treat it as a benchmark result, not evidence of clinical usefulness.

## 3. Web viewer

```bash
cd web
python3 -m http.server 8000      # then open http://localhost:8000
```
(Opening `index.html` directly from disk blocks the file load. The page then asks you to pick `brain.glb`.)

* Drag to rotate, scroll to zoom, click a part (or its legend entry) to see its function and typical tumour types.
* **Predicted class** dropdown highlights regions: glioma → frontal + temporal lobes; meningioma → all
  cortical lobes; pituitary → pituitary region + brainstem; no tumour → nothing highlighted.
* **Mock prediction** produces random probabilities. **Load JSON** accepts the notebook's
  `sample_predictions.json`, which joins the two halves of the project.
* **Sliced view** cuts the brain into vertical slabs 1.5–2.5 cm thick (slider), either **coronal** (front to back)
  or **sagittal** (left to right). **Tray** lays every slice out face-on like a pathology tray. **In a row** keeps
  them in anatomical order with adjustable spacing. Cut faces are drawn solid (stencil capping).
  Click a slice number to view it face-on.
* **Tumour growth** (slider or ▶ Play growth) grows a **simulated white tumour** for the chosen class.
  Glioma starts in the left temporal lobe and stretches front to back. Meningioma presses in from the left parietal
  surface. Pituitary grows upward from the skull base. The tumour appears as a white cross-section in every slice
  it reaches, and the panel reports its widest size and which slices it spans.
* Scale: the model is drawn at 1 unit = 12 cm, so it is about 17 cm front to back like an adult brain.
  At 2 cm thickness that gives 9 coronal slices.
* The tumour's size, shape and spread are illustrative. They are not measured from any scan. Measuring real
  spread would need a 3D segmentation model (for example a U-Net trained on the BraTS dataset), not the
  2D classifier in the notebook.
* To connect a real model later, serve the `.pt` behind a small API (for example FastAPI) and call
  `usePrediction({predicted_class, probabilities}, "Model output")` with its response.

## Class → region map (simplified teaching map)

| Class | Regions highlighted | Why |
|---|---|---|
| glioma | Frontal_L/R, Temporal_L/R | Adult gliomas most often arise in the frontal and temporal lobes, but they can occur anywhere |
| meningioma | all eight lobes | They grow from the meninges covering the brain's surface |
| pituitary | PituitaryRegion, Brainstem | Sellar region at the skull base, close to the brainstem |
| notumor | none | — |

## Credits
Dataset: Masoud Nickparvar, *Brain Tumor MRI Dataset* (Kaggle), compiled from figshare, SARTAJ and Br35H.
Check the dataset page for its licence before publishing results.
