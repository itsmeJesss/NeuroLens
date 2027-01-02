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
| `web/index.html` | Friendly home page: 40-plus organs and glands grouped by body system (brain and nerves, head and neck, chest, digestive, urinary, reproductive and breast, glands, skin, bones and soft tissue, blood and lymph), with search and a benign/malignant colour key |
| `web/atlas.js` | The organ atlas: 37 extra organs and glands described as simple 3D shapes, each with benign and malignant conditions, growth models, size cut-offs, two-level study notes and sources |
| `web/explore.html` + `web/brain.glb` + `web/medinfo.js` | Organ explorer: condition, growth, size and diameter, view and slicing, study notes and a real case study (`explore.html#kidney` opens the kidney, and so on) |
| `web/scan.html` | **Scan Lab**: open a DICOM folder, NIfTI file, image stack, single photo or link; watch it rebuilt slice by slice (axial, coronal, sagittal and a 3D volume) and, for brain MRI, run the trained detector in the browser with a heat map |
| `web/model/` | Where the detector files from the notebook go (see `web/model/README.md`) |
| `web/ort/`, `web/vendor/` | onnxruntime-web 1.31.1 (runs the model in the browser) and dicomParser 1.8.21, both MIT |
| `NeuroLens_Classifier.ipynb` | Colab notebook: download data, fine-tune EfficientNet-B0 (or ResNet18), metrics, Grad-CAM, export for the website |

## 1. 3D brain (Blender 4.2+ / 5.x)

```bash
blender --background --python blender/neurolens_blender.py -- --out ./neurolens_out
# skip the turntable:            add  --no-turntable
# split your own imported mesh:  add  --source "NameOfYourMesh"
```
Or open Blender, paste the script into the Text Editor and press Run.

### Real-anatomy brain (what the website uses)

`web/brain.glb` is built from real brain data, not drawn by hand. The scripts in `tools/real_brain/`
turn open neuroimaging data into meshes, then Blender assembles them:

```bash
cd tools/real_brain
python3 segment.py && python3 mesh.py         # ICBM 2009 template + Julich atlas -> lobe labels
python3 cortex_fs.py                          # FreeSurfer fsaverage cortex (sharp folds), split into lobes
python3 allen_parts.py                        # Allen atlas: thalamus, basal ganglia, hippocampus, ventricles,
                                              #   corpus callosum, cerebellum (with folia), brainstem
python3 register_mra.py && python3 vessels.py # arteries from a real MR angiogram + surface arteries/veins, sinuses
blender --background --python ../../blender/neurolens_blender.py -- --real /tmp/real/parts --out ./out --no-turntable
```

* 21 parts, about 590k triangles, Draco-compressed GLB (2 MB). The website decodes it with three.js's DRACOLoader.
* Outside: eight cortical lobes with real gyri and sulci, cerebellum with folia, brainstem, pituitary,
  a network of red arteries (middle, anterior and posterior cerebral branches) and purple veins draining to the sinuses.
* Inside (seen when you slice, or by clicking an inner part): grey-matter ribbon, white matter with the
  cerebellar arbor vitae, corpus callosum, thalamus, basal ganglia, hippocampus and amygdala, ventricles.
* glTF extras add `layer`, `cap_color`, `no_cap` and `cap_only` so the slicer knows how to colour each cut face.

Materials aim for the look of a fresh specimen: light that soaks into the tissue and comes back reddish
(subsurface scattering in Blender, a shader stand-in on the web), a thin wet clear coat, blotchy colour,
and a fine web of capillaries over the brain's surface. Cut faces show grey and white matter with tiny
dots where small vessels were cut across.

The other organs are drawn in the browser. They now carry a fine wet-tissue surface texture, grainy cut faces,
and, where vessels show on the outside (heart, stomach, bowel, bladder, uterus, eye and others), a branching
network of small arteries and veins grown over the surface from where the blood supply enters.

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
3. Outputs (zipped at the end): `neurolens_<arch>.pt`, `metrics.json`, `confusion_matrix.png`,
   six `gradcam_*.png` plus `gradcam_grid.png`, and `sample_predictions.json`.
4. **For the website:** the export cell writes `neurolens_web_model.zip` (ONNX model that returns class scores
   and class activation maps, a base64 copy, `meta.json`, and three test images per class). Unzip it into
   `web/model/` and push; the Scan Lab's detector switches on by itself.

Notes:
* EfficientNet-B0 is the default because it is small enough (about 16 MB) to run in a browser. Set `ARCH = "resnet18"` to compare.
* Test images that are byte-identical to training images are removed before scoring, because this
  dataset contains duplicates that inflate accuracy. Report the cleaned number.
* Expect high accuracy on this dataset. Treat it as a benchmark result, not evidence of clinical usefulness.

## 3. Web viewer

```bash
cd web
python3 -m http.server 8000      # then open http://localhost:8000 (home page) and pick an organ
```
(Opening `index.html` directly from disk blocks the file load. The page then asks you to pick `brain.glb`.)

* **Organ:** Brain (the Blender model), Kidney, Liver, Lungs or Pancreas. The four non-brain organs are
  built in the page itself, with real-world proportions in centimetres and their key neighbours:
  kidney with cortex, pyramids, calyces/pelvis, ureter, renal artery and vein, and adrenal gland;
  liver split at the falciform ligament, with gallbladder, bile ducts, portal vein and IVC;
  both lungs with all five lobes separated along the oblique and horizontal fissures, plus the trachea and lobar bronchi;
  pancreas head (with uncinate process), body and tail, the main pancreatic duct, the common bile duct and the duodenal C-loop.
* **Study notes for medical students** (`web/medinfo.js`): hover over any part or mass for a quick card; click to pin
  the full notes in the sidebar. Parts cover anatomy, blood supply and clinical pearls. Conditions cover epidemiology,
  presentation, imaging, pathology, staging and management. The diameter readout adds a size-based staging hint
  (for example TNM size ranges, Milan criteria, micro- or macroadenoma). These are educational summaries: check them
  against textbooks and current guidelines.
* **Condition** for each organ:

  | Organ | Conditions | Mass type |
  |---|---|---|
  | Brain | Glioma, Meningioma, Pituitary tumour, No tumour | single tumour (matches the classifier's classes) |
  | Kidney | Kidney stones, Renal cell carcinoma | stones in the calyces/pelvis; tumour in the cortex |
  | Liver | Hepatocellular carcinoma, Liver metastases, Gallstones | single tumour; several masses; stones in the gallbladder |
  | Lungs | Lung nodule (adenocarcinoma), Central tumour (small cell), Lung metastases | single tumour; several nodules |
  | Pancreas | Adenocarcinoma (head), Neuroendocrine tumour (tail) | single tumour |

* **Growth stage** (slider or ▶ Play growth) grows the simulated mass from a few millimetres to full size.
  Metastases appear one after another; stones form, multiply and enlarge.
* **Measurements (exact for the model):**
  - **Greatest dimension in any direction**, found with a 3D caliper sweep. This is the measurement TNM staging uses, and the yellow ruler on the model marks it.
  - **Longest axial diameter**: the longest line in the horizontal plane, which is how CT/MRI reports and RECIST measure.
  - **Enclosed volume** of the mesh.
  - For metastases and stones, the largest one plus the count.
  - A **size-based staging note** checked against published sources (AJCC/IASLC 8th edition TNM for kidney, lung and pancreas; Milan and BCLC for HCC; micro/macro/giant pituitary adenoma; AUA guideline and passage-rate data for stones; the 3 cm gallstone cancer-risk threshold; ENETS/NCCN 2 cm rule for pancreatic NETs), with a link to each source.
* **Case studies:** each condition links to a real, published, de-identified case report (BMJ Case Reports, BMC Neurology, Cureus, SAGE Open Medical Case Reports and others), summarised as presentation, imaging and size, treatment, outcome and a teaching point, with the full citation and a link to the original.

* **Sliced view:** slabs 1.5–2.5 cm thick, cut **coronal** (front to back), **sagittal** (left to right) or
  **axial** (top to bottom). **Tray** lays every slice out face-on like a pathology tray; **In a row** keeps
  anatomical order. Cut faces are solid and coloured per part, for example kidney cortex, medulla and pelvis,
  and the mass shows as a white cross-section in every slice it reaches. The panel lists which slices contain it.
* The stage background is dark so the white masses stand out.
* Click any part, legend entry or the white mass to see what it is.
* **Brain only:** **Mock prediction** produces random probabilities, and **Load JSON** accepts the notebook's
  `sample_predictions.json`, which joins the two halves of the project. To connect a real model later, serve the
  `.pt` behind a small API (for example FastAPI) and call `usePrediction({predicted_class, probabilities}, "Model output")`.
* All organs, tumours and stones are stylised and simulated. Sizes and growth patterns are illustrative, not
  measured from any scan. Measuring a real tumour's extent would need a 3D segmentation model (for example a
  U-Net trained on the BraTS dataset for brain tumours), not the 2D classifier in the notebook.

## 4. Organs, glands and benign vs malignant

Every organ page (`explore.html#<organ>`, or `#<organ>/<condition>`) offers at least one benign and one malignant
condition, each marked with a badge: **Benign**, **Malignant (cancer)**, **In between / can be either** (e.g. GIST,
thymoma, phaeochromocytoma, giant cell tumour of bone) or **Not a tumour** (stones, reactive nodes, caruncle).

* 42 organs in total (the original 5 plus 37 from `atlas.js`), 104 conditions. The pituitary and pancreatic islets
  link to the existing brain and pancreas models.
* Size notes use the published cut-offs where size matters (AJCC 8 T categories, FIGO, ESE adrenal, ATA thyroid
  nodule, ENETS appendiceal NET, ESGAR gallbladder polyp, Miettinen GIST risk, COMS uveal melanoma). Where staging
  is by depth or spread instead, the note says so. Skin melanoma reports a simulated Breslow thickness.
* Small organs (under 10 cm) get proportionally thinner slices; larger ones keep the 1.5–2.5 cm range.
* Real patient case studies exist for the original conditions; cases for the new organs are still to come.

## 5. Scan Lab (`web/scan.html`)

* **Inputs:** uncompressed DICOM (a folder from a hospital CD, single- or multi-frame), NIfTI-1 (`.nii`, `.nii.gz`),
  a numbered stack of PNG/JPG slices, a single photo, or a direct link (only works if the host allows cross-site
  downloads; Google Drive and most portals don't). Compressed DICOM (JPEG / JPEG 2000) isn't decoded: convert with
  dcm2niix or 3D Slicer. Everything is read in the browser; nothing is uploaded.
* **Any brain MRI, even one picture:** the lab finds the head and brain, then the tumour (an unusually bright,
  one-sided area; symmetric bright areas such as CSF are down-weighted). It is image processing, not AI, so it works
  without the trained model. If it picks the wrong spot, “Mark the tumour myself” and one click regrows the outline.
  From a single picture, the 3D head is **estimated**: the picture is treated as the widest level of an egg-shaped head,
  and the tumour as a dome whose middle slice matches the picture, scaled by an assumed brain width (13.5 cm, editable).
  The tumour can then be grown from its core (“Watch it grow”), measured (greatest size, width, volume) and sliced into
  1.5–2.5 cm slabs. A real series (DICOM or NIfTI) gives the true 3D and the same tools.
* **Rebuild:** slices are sorted (DICOM: position along the slice normal, else instance number), rescaled,
  windowed (auto, or CT presets for soft tissue, brain, bone, lung) and filled in one at a time into the three
  planes and a ray-marched 3D volume (surface or MIP, optional cut at the current slice).
* **Detector:** brain MRI only. Up to 16 brain-containing axial slices are cropped to the head, resized to 224×224
  and classified; the 3 slices with the highest tumour probability are averaged. Heat maps are class activation
  maps from the last convolutional layer. CT, other body parts and the practice head are never classified.
  Results under 60% confidence are flagged as uninformative.
* **Limits:** one photo is one slice and can't be rebuilt into 3D. The dataset is 2D brain MRI with four classes
  (glioma, meningioma, pituitary, no tumour), so any other finding is forced into one of them. Not validated.
* **Reading level:** every page has a Simple / Med student switch. Med student adds "How it grows and spreads"
  for each condition, with figures from the linked studies and references to Robbins, the WHO Classification of
  Tumours (5th ed.), AJCC 8th edition (IASLC 9th for lung: size cut-offs unchanged) and EAU, EASL, BCLC, EANO,
  ENETS and NCCN guidance.

## Class → region map (simplified teaching map)

| Class | Regions highlighted | Why |
|---|---|---|
| glioma | Frontal_L/R, Temporal_L/R | Adult gliomas most often arise in the frontal and temporal lobes, but they can occur anywhere |
| meningioma | all eight lobes | They grow from the meninges covering the brain's surface |
| pituitary | PituitaryRegion, Brainstem | Sellar region at the skull base, close to the brainstem |
| notumor | none | — |

## Classroom mode (for school teachers)

`web/school.html` turns NeuroLens into a projector-ready teaching tool for government and public schools.

* **Four ready-made lessons** that follow the NCERT Class 10 Science textbook: *The human brain* (forebrain, midbrain,
  hindbrain, spinal cord, pituitary) and *Reflex action* (Control and Coordination), *Journey of food* (Life Processes: nutrition)
  and *The heart and double circulation* (Life Processes: transportation). Each lesson is 8 to 10 steps with **Next / Back**,
  big text for the class, and a **teacher's script** for every step (the script can be hidden from the projector).
  All wording lives in `web/lessons.js`, so teachers can edit it without touching the 3D code.
* **Animated processes**, not just parts (`web/school-scenes.js`): a signal running along the reflex arc and the hand pulling
  away; food moving down the canal with peristalsis, churning in the stomach, absorption into the blood and water taken back;
  blood flowing through the four chambers, lungs and body, changing from oxygen-poor to oxygen-rich, with beating chambers and valves.
  The brain lesson uses the real-anatomy brain, with the brainstem split into midbrain, pons and medulla.
* **Whole-class quiz with no student devices**: 5 questions per lesson on the big screen. Students hold up A/B/C/D cards
  (`web/cards.html` prints them, colour-matched to the screen) or raise hands. The 3D model stays neutral until the teacher shows the answer.
* **Phone as a remote** (`web/remote.html`, `web/classlink.js`): the screen shows a QR code and a 4-digit code. The teacher's phone gets
  Next/Back, turn and zoom, quiz controls, lesson picker, the teacher's script and the quiz answers. It pairs over WebRTC with PeerJS
  (both devices need internet to pair; nothing is stored). Two windows on the same computer also work, through BroadcastChannel.
  Presentation clickers and the keyboard work too (→ / Space next, ← back, Q quiz, A answer, R replay, F full screen, S hide script).
* **Works offline**: a service worker (`web/sw.js`) saves the site on the first visit, so it opens without internet afterwards.
  three.js, PeerJS and the QR library are bundled in `web/vendor/` instead of loading from a CDN. Older computers can use
  **light mode**, which loads `web/brain-lite.glb` (about 170k instead of 590k triangles). Change `VERSION` in `sw.js` when you release changes.
* **School mode** in the organ explorer (`explore.html?school=1`, or the School mode button): hides every disease, tumour,
  staging and case-study panel, filters disease words out of the part notes, and uses bigger labels. It is remembered on that computer.
* **Teacher's notes**: one click prints every step's script and every quiz with answers.
* No logins and no data about students.

## Biology chapter: The Circulatory System (`web/chapter.html`)

The first full ICSE Class 10 chapter (Unit 3, Chapter 7), a trial before the rest of the textbook. One page for
everyone: there are no accounts or roles, and progress is kept in the browser on that device (`localStorage`).

| Tab | What it does |
| --- | --- |
| Learn in 3D | 20 steps in three parts (blood, the heart, vessels and lymph), each with a 3D scene or diagram, key terms and teacher's notes |
| Watch it work | Blood through the heart, a slowed heartbeat with LUBB/DUP, the pacemaker signal, clotting, capillary exchange |
| Label the diagram | Drag or tap labels onto the heart, artery/vein and blood cells |
| Experiment | Blood smear, step by step, then find each kind of cell under a virtual microscope |
| Revise | Key numbers, tables, blood-group chart, cardiac-cycle timeline, flashcards |
| Test yourself | 10 auto-marked MCQs and 6 short answers with model answers and self-marking |

**Classroom mode** (button at the top right) turns the page into a projector view with the teacher's script,
keyboard or clicker control (→ / ← / Space, F for full screen, S for script) and the phone remote.

Files: `chapters/circulatory.js` (all the words, as data), `chapter.js` (page logic), `chapter-scenes.js` (blood cells,
vessels, clotting in 3D), `chapter-diagrams.js` (flat diagrams and label sets). The heart reuses `heartScene` from
`school-process.js`. All text and questions are written for NeuroLens; nothing is copied from the textbook.
A new chapter is a new file in `web/chapters/` with the same shape.

## Credits
Dataset: Masoud Nickparvar, *Brain Tumor MRI Dataset* (Kaggle), compiled from figshare, SARTAJ and Br35H.
Check the dataset page for its licence before publishing results or sample images.
Libraries: three.js (MIT), onnxruntime-web (MIT, Microsoft), dicomParser (MIT, Chris Hafey / Cornerstone), PeerJS (MIT), qrcode-generator (MIT, Kazuhiko Arase), glTF-Transform and meshoptimizer (MIT, used to make the light brain).

Brain anatomy data:
* FreeSurfer *fsaverage5* surfaces (Fischl et al.), as bundled with nilearn.
* Allen Human Reference Atlas, CC BY 4.0 (Ding et al. 2016, *J Comp Neurol*).
* ICBM 2009 MNI152 template (Fonov et al. 2011, McConnell Brain Imaging Centre).
* Julich-Brain cytoarchitectonic atlas (Amunts et al. 2020), used for lobe borders.
* `chris_MRA` / `chris_t1` sample scans from NiiVue (Chris Rorden, CC BY-NC 4.0), used for the base arteries.
Atlas and template files were taken from the niivue-demo-images repository.
