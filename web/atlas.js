// NeuroLens organ atlas: every organ and gland beyond the original five.
// Each organ is described with simple shapes (in centimetres; +X = patient's left, +Y up, +Z front),
// conditions (with benign/malignant behaviour, a seed point and a growth model), and study notes at two
// reading levels. explore.html turns this into 3D organs you can grow, measure and slice.
// Sizes and thresholds are taken from the cited staging manuals and guidelines; all 3D shapes are stylised.

export const BEHAVIOUR = {
  B: { label: 'Benign', c: '#2f8f5b', bg: '#e3f4ea' },
  M: { label: 'Malignant (cancer)', c: '#c2412d', bg: '#fbe6e2' },
  E: { label: 'In between / can be either', c: '#b77a12', bg: '#fbf0d9' },
  N: { label: 'Not a tumour', c: '#5d6880', bg: '#eceff4' },
};

// Shape helpers
const blob = (at, r, o = {}) => ({ t: 'blob', at, r, ...o });
const tube = (pts, r, o = {}) => ({ t: 'tube', pts, r, ...o });
const box = (at, size, o = {}) => ({ t: 'box', at, size, ...o });
// Part: name, label, colour, cut-face colour, shape(s), options (mottle)
const part = (name, label, color, cap, geo, o = {}) => ({ name, label, color, cap, geo, ...o });
// Part notes: title, Med sub, Med key points, Simple sub, Simple key points
const P = (t, s, k, ss, sk) => ({ t, s, k, ss, sk });

const AC = 'https://www.cancer.org/cancer/types/';
const WHO_ST = ['WHO Classification of Soft Tissue and Bone Tumours, 5th ed. (2020)', ''];
const ROBBINS = ['Robbins & Cotran Pathologic Basis of Disease, 10th ed.', ''];

export const GROUPS = [
  { key: 'nervous', title: 'Brain, nerves and eyes', blurb: 'The control centre, its wiring and the eyes.', organs: ['brain', 'spinal', 'eye'] },
  { key: 'headneck', title: 'Head and neck', blurb: 'Mouth, throat, voice box and the glands that make saliva.', organs: ['mouth', 'throat', 'larynx', 'salivary'] },
  { key: 'chest', title: 'Chest', blurb: 'Breathing, the heart and what sits around them.', organs: ['lungs', 'trachea', 'pleura', 'thymus', 'heart'] },
  { key: 'digestive', title: 'Digestive system', blurb: 'From the food pipe to the back passage, plus the organs that help digest.', organs: ['oesophagus', 'stomach', 'smallbowel', 'appendix', 'colon', 'anus', 'liver', 'gallbladder', 'pancreas'] },
  { key: 'urinary', title: 'Urinary system', blurb: 'Making, carrying and storing urine.', organs: ['kidney', 'ureter', 'bladder', 'urethra'] },
  { key: 'reproductive', title: 'Reproductive organs and breast', blurb: 'Female and male reproductive organs, and the breast.', organs: ['breast', 'ovary', 'tube', 'uterus', 'cervix', 'vulva', 'prostate', 'testis', 'penis'] },
  { key: 'glands', title: 'Glands (hormone-making)', blurb: 'Small glands that release hormones into the blood.', organs: ['thyroid', 'parathyroid', 'adrenal', 'link:pituitary', 'link:islets'] },
  { key: 'skin', title: 'Skin', blurb: 'The body’s largest organ.', organs: ['skin'] },
  { key: 'msk', title: 'Bones, muscles and soft tissue', blurb: 'Bone, fat, muscle, nerves and blood vessels.', organs: ['bone', 'softtissue'] },
  { key: 'blood', title: 'Blood and lymph', blurb: 'Lymph nodes and the bone marrow that makes blood.', organs: ['lymph', 'marrow'] },
];

// Cards that open a condition of an existing organ
export const LINKS = {
  pituitary: { label: 'Pituitary gland', href: 'explore.html#brain/pituitary', theme: ['#6f55ad', '#efe9fb'],
    blurb: 'The pea-sized “master gland” under the brain. Opens the brain model on pituitary tumours.', tags: [['Pituitary adenoma', 'B']] },
  islets: { label: 'Pancreatic islets', href: 'explore.html#pancreas/tail', theme: ['#9c6a34', '#fcefdc'],
    blurb: 'Hormone cells (insulin, glucagon) inside the pancreas. Opens the pancreas on neuroendocrine tumours.', tags: [['Neuroendocrine tumour', 'M']] },
};

// Behaviour of the conditions on the original five organs (and a benign example added to four of them)
export const BEHAV_EXISTING = {
  'brain/glioma': ['M'], 'brain/meningioma': ['B', 'Usually benign (about 80% are WHO grade 1)'], 'brain/pituitary': ['B', 'Benign (pituitary adenoma)'],
  'kidney/stones': ['N'], 'kidney/rcc': ['M'], 'kidney/aml': ['B'],
  'liver/hcc': ['M'], 'liver/mets': ['M', 'Cancer spread from elsewhere'], 'liver/gallstones': ['N'], 'liver/haemangioma': ['B'],
  'lungs/adeno': ['M'], 'lungs/central': ['M'], 'lungs/mets': ['M', 'Cancer spread from elsewhere'], 'lungs/hamartoma': ['B'],
  'pancreas/head': ['M'], 'pancreas/tail': ['M', 'Malignant, usually slow-growing'], 'pancreas/serous': ['B'],
};

export const ATLAS = {};
export const EXTRA = {};      // benign examples for the original organs

// ======================================================================================
// BRAIN, NERVES AND EYES
// ======================================================================================
ATLAS.spinal = {
  label: 'Spinal cord', theme: ['#5b5fc7', '#e8e9fb'], axis: 'axial', view: [0.6, 0.25, 1],
  blurb: 'The cable of nerves inside your backbone, carrying messages to and from the brain.',
  note: 'Segment of the thoracic spine (about 13 cm): cord, dural sac, nerve roots, vertebral bodies and discs.',
  parts: [
    part('Cord', 'Spinal cord', 0xe9dcc4, 0xd8c39c, tube([[0, 6.6, -1.6], [0, 0, -1.6], [0, -6.6, -1.6]], 0.5, { aspect: 0.8 })),
    part('Dura', 'Dura and spinal canal', 0x9fb6c9, 0xbcd0e0, tube([[0, 6.8, -1.6], [0, 0, -1.6], [0, -6.8, -1.6]], 0.85, { aspect: 0.9 })),
    part('Roots', 'Nerve roots', 0xf0d676, 0xe7c44c, [-3, 0, 3].flatMap(y => [-1, 1].map(s =>
      tube([[s * 0.55, y, -1.6], [s * 1.6, y - 0.4, -1.3], [s * 2.8, y - 0.9, -0.9]], [0.22, 0.17], { rad: 12, seg: 16 })))),
    part('Vertebrae', 'Vertebral bodies', 0xe3d6b8, 0xd2bf93, [-4.5, -1.5, 1.5, 4.5].map((y, i) => blob([0, y, 1.6], [1.9, 1.15, 1.45], { bump: 0.02, ph: i }))),
    part('Discs', 'Intervertebral discs', 0x9fc0d8, 0x7da6c6, [-3, 0, 3].map(y => blob([0, y, 1.6], [1.8, 0.33, 1.35], { bump: 0.01, detail: 10 }))),
  ],
  conditions: {
    schwannoma: { label: 'Schwannoma (nerve root)', b: 'B', parts: ['Roots'], growth: { kind: 'tumour', seed: [1.4, 1.4, -1.4], r0: 0.2, r1: 1.3, stretch: [1.2, 0.9, 0.9], drift: [0.5, 0, 0], blob: 2 } },
    ependymoma: { label: 'Ependymoma (inside the cord)', b: 'E', bn: 'Usually low grade (WHO 2), can recur', parts: ['Cord'], growth: { kind: 'tumour', seed: [0, -1.2, -1.6], r0: 0.15, r1: 0.95, stretch: [0.42, 2.0, 0.36], blob: 4 } },
    mets: { label: 'Spinal metastasis', b: 'M', bn: 'Cancer spread from elsewhere', parts: ['Vertebrae', 'Dura'], growth: { kind: 'tumour', seed: [0, 1.5, 1.7], r0: 0.3, r1: 1.7, stretch: [1, 0.9, 1], drift: [0, 0, -1.3], blob: 5 } },
  },
  info: {
    parts: {
      Cord: P('Spinal cord', 'Carries signals between brain and body; ends at about L1–L2 (conus medullaris) in adults.',
        ['Grey matter (the butterfly) holds motor and sensory neurons; white matter carries the long tracts.', 'Compression causes weakness, a sensory level and bladder or bowel problems: a neurosurgical emergency.'],
        'The thick cable of nerves inside your backbone.', ['Carries messages between your brain and your body.']),
      Dura: P('Dura and spinal canal (thecal sac)', 'Tough outer membrane; cerebrospinal fluid (CSF) flows in the space inside it.',
        ['Spinal tumours are classed by site: extradural, intradural extramedullary, or intramedullary.', 'A lumbar puncture samples CSF below the end of the cord.'],
        'A tough bag around the spinal cord, filled with fluid.', ['Cushions and protects the cord.']),
      Roots: P('Spinal nerve roots', 'Dorsal (sensory) and ventral (motor) roots join and leave through the intervertebral foramina.',
        ['Schwannomas arise from Schwann cells, most often on dorsal roots.', 'Root compression causes pain along a dermatome (radiculopathy).'],
        'Nerves branching off the cord to the body.', ['Each pair serves a strip of skin and some muscles.']),
      Vertebrae: P('Vertebral bodies', 'Weight-bearing bone holding red marrow in adults.',
        ['The commonest site of bone metastasis, helped by the valveless vertebral venous (Batson) plexus.', 'Tumour or collapse can push back into the canal.'],
        'The bones of your backbone.', ['They stack up and protect the spinal cord.']),
      Discs: P('Intervertebral discs', 'Nucleus pulposus inside an annulus fibrosus.',
        ['Metastases tend to spare the disc; infection tends to cross it, a useful MRI clue.'],
        'Rubbery cushions between the bones.', ['Let your back bend and absorb shocks.']),
    },
    conds: {
      schwannoma: {
        t: 'Spinal schwannoma', s: 'Benign nerve-sheath tumour (WHO grade 1); with meningioma, the commonest tumour inside the dura but outside the cord.',
        k: ['Grows slowly from a nerve root and can extend through the foramen as a “dumbbell” tumour.', 'Causes root pain first, then cord compression if large.', 'MRI: well defined and enhancing; multiple schwannomas suggest NF2 or schwannomatosis.', 'Surgical removal usually cures it.'],
        g: ['Expands inside the nerve sheath, pushing nerve fibres aside rather than invading them.', 'Malignant change is very rare.'],
        ss: 'A slow, non-cancer lump growing from the covering of a nerve.', sk: ['It is not cancer and does not spread.', 'It can cause pain down an arm or leg, or weakness if it presses on the cord.', 'Surgery usually removes it completely.'],
        sg: ['It grows slowly like a balloon on the nerve, pushing things aside.'],
        size: { text: 'No size staging: symptoms and cord compression on MRI decide treatment.' },
        src: [['American Cancer Society: brain and spinal cord tumours in adults', AC + 'brain-spinal-cord-tumors-adults.html'], ['WHO Classification of CNS Tumours, 5th ed. (2021)', '']],
      },
      ependymoma: {
        t: 'Spinal ependymoma', s: 'The commonest tumour inside the adult spinal cord (intramedullary); most are WHO grade 2.',
        k: ['Arises from ependymal cells lining the central canal, so it sits in the middle of the cord.', 'Causes slow neck or back pain, numbness and weakness; cysts (syrinx) often form above and below it.', 'Usually has a clear plane, so complete removal is often possible.', 'Myxopapillary ependymoma at the end of the cord is a separate type.'],
        g: ['Expands from the centre, pushing tracts outward rather than infiltrating them (unlike astrocytoma).', 'Local recurrence after incomplete removal is the main risk; spread along the CSF is rare.'],
        ss: 'A tumour growing in the middle of the spinal cord.', sk: ['Most grow slowly.', 'It can cause back pain, numbness or weakness.', 'Surgeons can often remove it completely.'],
        sg: ['It grows outward from the centre of the cord, stretching it.'],
        size: { text: 'Graded by the WHO (1–3) on its cells and molecular type, not by size.' },
        src: [['WHO Classification of CNS Tumours, 5th ed. (2021)', '']],
      },
      mets: {
        t: 'Spinal metastasis', s: 'Cancer spread to the spine; far more common than tumours that start there.',
        k: ['Commonly from breast, lung, prostate, kidney and thyroid cancer, and myeloma.', 'The thoracic spine is the commonest level.', 'New back pain that is worse at night or lying down, in someone with cancer, is a red flag.', 'Metastatic spinal cord compression needs an urgent MRI, steroids and radiotherapy or surgery.'],
        g: ['Cells reach the vertebral marrow through the blood, including the valveless vertebral venous plexus.', 'The tumour destroys bone (lytic) or forms it (sclerotic, e.g. prostate), then breaks backward into the epidural space and presses on the cord.'],
        ss: 'Cancer that has spread to the backbone from somewhere else.', sk: ['Breast, lung and prostate cancers are common sources.', 'It can weaken bone and press on the spinal cord.', 'New, worsening back pain in someone with cancer needs urgent checking.'],
        sg: ['Cancer cells travel in the blood, settle in the bone of the spine, then grow back towards the cord.'],
        size: { text: 'Not staged by size: spine stability (SINS score) and how much the cord is squeezed guide treatment.' },
        src: [['NICE NG234: Spinal metastases and metastatic spinal cord compression (2023)', 'https://www.nice.org.uk/guidance/ng234']],
      },
    },
  },
};

ATLAS.eye = {
  label: 'Eye', theme: ['#2f7d8c', '#dff2f4'], axis: 'axial', view: [0.8, 0.25, 0.8],
  blurb: 'Focuses light onto the retina and sends pictures to the brain.',
  note: 'Right eye (about 2.4 cm across) with cornea, iris, lens, vitreous, retina/choroid, sclera and optic nerve.',
  parts: [
    part('Sclera', 'Sclera', 0xf1ece4, 0xe6dccb, blob([0, 0, 0], [1.2, 1.2, 1.2], { bump: 0.005, detail: 20 })),
    part('Choroid', 'Choroid and retina', 0x9c3f36, 0x8e3b33, blob([0, 0, -0.02], [1.13, 1.13, 1.12], { bump: 0.004, detail: 20 })),
    part('Vitreous', 'Vitreous body', 0xd5e8ec, 0xe2f0f3, blob([0, 0, -0.05], [1.05, 1.05, 1.0], { bump: 0.003, detail: 18 })),
    part('Lens', 'Lens', 0xe9d9a3, 0xf1e5bb, blob([0, 0, 0.72], [0.46, 0.46, 0.2], { bump: 0, detail: 12 })),
    part('Iris', 'Iris', 0x7a5236, 0x6a4529, blob([0, 0, 0.95], [0.62, 0.62, 0.05], { bump: 0, detail: 12 })),
    part('Cornea', 'Cornea', 0xbfe0ea, 0xd3ebf2, blob([0, 0, 1.05], [0.6, 0.6, 0.28], { bump: 0, detail: 12 })),
    part('Optic', 'Optic nerve', 0xe8dcc8, 0xd9c7a6, tube([[0.15, 0.05, -1.05], [0.3, 0.1, -2.2], [0.5, 0.15, -3.4]], 0.22, { rad: 14 })),
  ],
  conditions: {
    naevus: { label: 'Choroidal naevus', b: 'B', parts: ['Choroid'], growth: { kind: 'tumour', seed: [-0.1, -0.35, -1.04], r0: 0.12, r1: 0.3, stretch: [1, 1, 0.3], blob: 1 } },
    melanoma: { label: 'Uveal melanoma', b: 'M', parts: ['Choroid'], growth: { kind: 'tumour', seed: [0.35, 0.2, -1.02], r0: 0.15, r1: 0.72, stretch: [1, 1, 0.8], drift: [0, 0, 0.3], blob: 3 } },
    retinoblastoma: { label: 'Retinoblastoma (children)', b: 'M', parts: ['Choroid', 'Vitreous'], growth: { kind: 'tumour', seed: [-0.45, -0.1, -0.92], r0: 0.12, r1: 0.62, stretch: [1, 1, 1], drift: [0.1, 0, 0.35], blob: 5 } },
  },
  info: {
    parts: {
      Sclera: P('Sclera', 'Tough white outer coat, continuous with the cornea in front.', ['Uveal melanoma can grow through it along vessels and nerves (extrascleral extension).'], 'The white of the eye.', ['A tough outer layer that holds the eye’s shape.']),
      Choroid: P('Choroid and retina', 'The choroid is the vascular layer of the uvea (with the iris and ciliary body); the retina lines it on the inside.',
        ['Uveal melanoma arises from choroidal melanocytes; retinoblastoma from immature retinal cells.', 'The eye has no lymphatics, so uveal melanoma spreads by blood, especially to the liver.'],
        'The blood-rich layer and the light-sensing layer at the back of the eye.', ['The retina works like the sensor in a camera.']),
      Vitreous: P('Vitreous body', 'Clear gel filling the back of the eye.', ['Retinoblastoma can shed seeds into it (vitreous seeding), which makes it harder to treat.'], 'Clear jelly that fills the eyeball.', ['Light passes through it to reach the retina.']),
      Lens: P('Lens', 'Focuses light and changes shape for near vision.', ['A white pupil (leukocoria) in a child can come from retinoblastoma behind the lens, not only cataract.'], 'The clear focusing lens.', ['Helps you see sharply.']),
      Iris: P('Iris', 'Coloured muscular ring controlling pupil size; part of the uvea.', ['Iris melanomas are usually smaller and less aggressive than choroidal ones.'], 'The coloured part of the eye.', ['Makes the pupil bigger or smaller.']),
      Cornea: P('Cornea', 'Clear front window; does most of the eye’s focusing.', ['Tumours of the eye surface (conjunctiva) can grow onto it.'], 'The clear front window of the eye.', ['Lets light in and helps focus it.']),
      Optic: P('Optic nerve', 'Carries visual signals to the brain; wrapped in meninges.', ['Retinoblastoma invading the optic nerve can reach the brain; nerve invasion is a key risk factor.'], 'The cable that sends pictures from the eye to the brain.', ['Without it, the brain cannot see.']),
    },
    conds: {
      naevus: {
        t: 'Choroidal naevus', s: 'Common benign flat pigmented spot of the choroid, a “freckle” inside the eye, seen in roughly 5% of adults (varies with ethnicity).',
        k: ['Usually flat or slightly raised and stable for years; found on routine eye examination.', 'Signs that raise concern for early melanoma: thickness over 2 mm, fluid under the retina, orange pigment, symptoms, and an edge near the optic disc.', 'Followed with photographs and ultrasound.'],
        g: ['Stays flat; very few turn into melanoma (about 1 in 8,800 a year in a US population estimate).'],
        ss: 'A flat dark spot inside the eye, like a freckle.', sk: ['Very common and almost always harmless.', 'Eye doctors take photos to check it stays the same.'],
        sg: ['It usually stays the same size for years.'],
        size: { text: 'Warning signs are thickness over 2 mm (measured by ultrasound), fluid and orange pigment, not width alone.' },
        src: [['NCI PDQ: Intraocular (uveal) melanoma treatment', 'https://www.cancer.gov/types/eye/hp/intraocular-melanoma-treatment-pdq']],
      },
      melanoma: {
        t: 'Uveal (choroidal) melanoma', s: 'The commonest primary eye cancer in adults; arises from melanocytes of the choroid, ciliary body or iris.',
        k: ['Risk factors: fair skin, light eyes, ocular melanocytosis, BAP1 tumour predisposition.', 'May blur vision or cause flashes and field loss, or be found on a routine check.', 'Usually diagnosed clinically (ophthalmoscopy, ultrasound) without a biopsy.', 'Treated with plaque brachytherapy or proton beam; large tumours need removal of the eye.'],
        g: ['Grows as a dome; breaking through Bruch’s membrane gives the classic mushroom (collar-stud) shape.', 'Spreads by blood, most often to the liver, sometimes many years later.', 'Monosomy 3, BAP1 loss and gene expression profiles predict metastatic risk.'],
        ss: 'A cancer that grows from the pigment cells inside the eye.', sk: ['Rare, but the most common eye cancer in adults.', 'Often found at a routine eye test.', 'Treated with radiation or surgery.'],
        sg: ['It grows into a dome or mushroom shape inside the eye.', 'If it spreads, it usually goes to the liver.'],
        size: { label: 'COMS size group by largest basal diameter (thickness also counts)', cuts: [[1.6, 'Basal diameter 16 mm or less: COMS small or medium, depending on thickness.'], [99, 'Basal diameter over 16 mm: COMS large.']] },
        src: [['NCI PDQ: Intraocular (uveal) melanoma treatment', 'https://www.cancer.gov/types/eye/hp/intraocular-melanoma-treatment-pdq'], ['Collaborative Ocular Melanoma Study (COMS)', 'https://ophthalmology.washington.edu/education/oncology']],
      },
      retinoblastoma: {
        t: 'Retinoblastoma', s: 'The commonest eye cancer of childhood, usually before age 5; caused by loss of both copies of the RB1 gene (Knudson’s “two hits”).',
        k: ['About 40% are heritable (germline RB1), often in both eyes.', 'Classic sign: a white pupil in photos (leukocoria), or a new squint.', 'Treated with chemotherapy (systemic, into the eye’s artery or the vitreous), laser or freezing, or removal of the eye.', 'Over 95% survive in high-income countries; survival is far lower where diagnosis is late.'],
        g: ['Grows from the retina inward into the vitreous (seeding) or outward under the retina (detachment).', 'Spreads along the optic nerve to the brain, or through the choroid into the blood. Heritable cases carry a later risk of other cancers, such as osteosarcoma.'],
        ss: 'An eye cancer that affects young children.', sk: ['A white glow in the pupil in a flash photo can be a sign.', 'Found early, most children are cured.', 'Some cases run in families.'],
        sg: ['It grows from the back of the eye into the jelly, and can creep along the optic nerve if not treated.'],
        size: { text: 'Grouped by the International Classification (A–E) on size in millimetres, seeding and retinal detachment.' },
        src: [['American Cancer Society: Retinoblastoma', AC + 'retinoblastoma.html']],
      },
    },
  },
};

// ======================================================================================
// HEAD AND NECK
// ======================================================================================
ATLAS.mouth = {
  label: 'Mouth and tongue', theme: ['#c25a6b', '#fbe5e9'], axis: 'coronal', view: [0.6, 0.45, 1],
  blurb: 'Lips, tongue, teeth and jaw: where speech and eating begin.',
  note: 'Oral cavity (about 10 cm across): tongue, palate, lower teeth, mandible and lips.',
  parts: [
    part('Tongue', 'Tongue', 0xd9727c, 0xc75a64, blob([0, 0, 0.6], [2.2, 3.6, 1.05], { taper: 0.4, rot: [90, 0, 0], bump: 0.03 }), { mot: 0.12 }),
    part('Palate', 'Hard palate', 0xe7a3a6, 0xd88a8e, blob([0, 1.55, 0.6], [2.5, 0.32, 3.4], { bump: 0.02 })),
    part('Teeth', 'Lower teeth', 0xf4f0e6, 0xe8e1cf, tube([[-3.4, -0.9, -1.8], [-2.7, -1.0, 2.0], [0, -1.1, 3.5], [2.7, -1.0, 2.0], [3.4, -0.9, -1.8]], 0.38, { rad: 14, bump: 0.08 })),
    part('Mandible', 'Mandible (lower jaw)', 0xe3d6b8, 0xd2bf93, tube([[-4.4, -1.6, -3.6], [-4.1, -1.9, 0], [-2.8, -2.3, 3.2], [0, -2.5, 4.3], [2.8, -2.3, 3.2], [4.1, -1.9, 0], [4.4, -1.6, -3.6]], 0.6, { aspect: 1.7 })),
    part('Lips', 'Lips', 0xc95f6e, 0xb44b5a, [tube([[-2.4, 0.9, 4.5], [0, 1.15, 5.2], [2.4, 0.9, 4.5]], 0.42, { rad: 14 }), tube([[-2.4, -0.7, 4.5], [0, -1.0, 5.1], [2.4, -0.7, 4.5]], 0.48, { rad: 14 })]),
  ],
  conditions: {
    fibroma: { label: 'Irritation fibroma', b: 'B', bn: 'Benign (reactive, not a true tumour)', parts: ['Tongue'], growth: { kind: 'tumour', seed: [-2.0, 0.25, 1.2], r0: 0.1, r1: 0.55, stretch: [1, 1, 1], blob: 1 } },
    scc: { label: 'Oral cancer (squamous cell carcinoma)', b: 'M', parts: ['Tongue'], growth: { kind: 'tumour', seed: [2.0, 0.15, 0.6], r0: 0.2, r1: 1.7, stretch: [0.8, 0.85, 1.2], drift: [-0.6, 0, 0], blob: 3 } },
  },
  info: {
    parts: {
      Tongue: P('Tongue (oral)', 'Muscular organ: the front two-thirds is oral cavity; the back third (base) is oropharynx.', ['The side edge and underside are the commonest sites of oral cancer.', 'Lymph drains to submandibular and deep neck nodes; the tip drains to submental nodes.'], 'The muscle you taste and talk with.', ['Its sides are where mouth cancer most often starts.']),
      Palate: P('Hard palate', 'Bony roof of the mouth covered by mucosa, rich in minor salivary glands.', ['Minor salivary gland tumours (pleomorphic adenoma, adenoid cystic carcinoma) often arise here.'], 'The roof of your mouth.', ['Separates your mouth from your nose.']),
      Teeth: P('Teeth', 'Sharp or broken teeth and poorly fitting dentures cause chronic irritation.', ['Irritation fibromas and traumatic ulcers sit next to them; an ulcer that has not healed after 3 weeks needs checking.'], 'Your teeth.', ['A sharp tooth rubbing the cheek or tongue can cause a harmless lump.']),
      Mandible: P('Mandible (lower jaw)', 'Holds the lower teeth; the inferior alveolar nerve runs inside it.', ['Cancer invading through its cortex makes a tumour T4a.'], 'Your lower jaw bone.', ['Holds your bottom teeth.']),
      Lips: P('Lips', 'Junction of skin and oral lining (the vermilion).', ['Lip cancer (usually the sun-exposed lower lip) is staged with oral cavity cancers.'], 'Your lips.', ['The lower lip gets more sun, so cancer there is more common.']),
    },
    conds: {
      fibroma: {
        t: 'Irritation fibroma', s: 'The commonest benign lump in the mouth: reactive scar-like fibrous tissue, not a true neoplasm.',
        k: ['Caused by repeated biting or rubbing, usually on the cheek, lip or tongue edge.', 'Smooth, firm, pink and painless; rarely bigger than 1.5 cm.', 'Treated by simple excision, with the tissue checked under the microscope.'],
        g: ['Grows slowly as scar tissue builds up under the lining, and stops once the irritation stops.'],
        ss: 'A small, smooth, harmless lump from biting or rubbing.', sk: ['It is not cancer.', 'A dentist or surgeon can remove it easily.'],
        sg: ['It grows a little each time the spot is bitten, then stops.'],
        size: { text: 'Benign: no staging. Any mouth lump or ulcer that does not settle within 3 weeks should still be checked.' },
        src: [['NICE NG12: Suspected cancer, recognition and referral', 'https://www.nice.org.uk/guidance/ng12']],
      },
      scc: {
        t: 'Oral squamous cell carcinoma (tongue)', s: 'Over 90% of mouth cancers; one of the commonest cancers in India, closely linked to tobacco and areca nut.',
        k: ['Risk factors: smoked and smokeless tobacco (gutka, khaini), betel quid and areca nut, alcohol. Leukoplakia, erythroplakia and oral submucous fibrosis can turn malignant.', 'Presents as a non-healing ulcer, lump or red/white patch; later, pain spreading to the ear.', 'Treated with surgery (including neck dissection), with radiotherapy or chemoradiotherapy for higher stages.', 'Depth of invasion predicts hidden spread to neck nodes.'],
        g: ['Starts as dysplasia in the lining, then invades the tongue muscle; depth matters more than width.', 'Spreads to neck lymph nodes (levels I–III first); distant spread (lung) comes late.', 'Field cancerisation: the whole tobacco-exposed lining is at risk of second cancers.'],
        ss: 'A cancer of the lining of the mouth, often on the side of the tongue.', sk: ['Tobacco, gutka, paan and areca nut are big causes, especially in India.', 'A mouth ulcer that does not heal in 3 weeks should be checked.', 'Caught early, surgery can cure it.'],
        sg: ['It grows down into the tongue muscle and can spread to glands in the neck.'],
        size: { label: 'AJCC 8 T category (width; depth of invasion also counts)', cuts: [[2, '2 cm or less: T1 if depth of invasion is 5 mm or less, T2 if deeper.'], [4, 'Over 2 up to 4 cm: T2 if depth is 10 mm or less, T3 if deeper.'], [99, 'Over 4 cm: T3 if depth is 10 mm or less, T4a if deeper.']] },
        src: [['AJCC 8 oral cavity T categories (Cancers 2020)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7352543/table/cancers-12-01543-t001'], ['American Cancer Society: oral cavity and oropharyngeal cancer', AC + 'oral-cavity-and-oropharyngeal-cancer.html']],
      },
    },
  },
};

ATLAS.throat = {
  label: 'Throat (pharynx)', theme: ['#b5607e', '#f9e4ec'], axis: 'axial', view: [1, 0.3, 0.6],
  blurb: 'The tube behind the nose and mouth that carries both air and food.',
  note: 'Pharynx (about 12 cm tall) from the nasopharynx to the hypopharynx, with tonsils, soft palate and tongue base.',
  parts: [
    part('Wall', 'Pharyngeal wall', 0xcf8a96, 0xb96f7c, tube([[0, 5.2, -1.3], [0, 2.6, -0.7], [0, 0, -0.5], [0, -3, -0.7], [0, -5.6, -0.9]], [1.7, 1.25], { aspect: 0.75, bump: 0.05 }), { mot: 0.1 }),
    part('Lumen', 'Airway and food passage', 0xf0dde2, 0xf6e9ec, tube([[0, 5.3, -1.2], [0, 2.6, -0.6], [0, 0, -0.4], [0, -3, -0.6], [0, -5.7, -0.8]], [1.05, 0.7], { aspect: 0.6, bump: 0 })),
    part('Tonsils', 'Palatine tonsils', 0xd5677a, 0xc24f64, [-1, 1].map(s => blob([s * 1.35, 0.5, 0.2], [0.55, 1.0, 0.5], { bump: 0.08, ph: s }))),
    part('TongueBase', 'Base of tongue', 0xd9727c, 0xc75a64, blob([0, -0.9, 1.6], [1.9, 1.3, 1.1], { bump: 0.04 }), { mot: 0.12 }),
    part('SoftPalate', 'Soft palate and uvula', 0xe0959e, 0xcc7c86, blob([0, 2.3, 0.7], [1.5, 0.3, 0.95], { bump: 0.02 })),
  ],
  conditions: {
    angiofibroma: { label: 'Juvenile angiofibroma', b: 'B', bn: 'Benign but locally aggressive', parts: ['Wall'], growth: { kind: 'tumour', seed: [0.4, 4.7, -0.7], r0: 0.2, r1: 1.5, stretch: [1, 1, 1], drift: [0.6, 0.2, 0.6], blob: 4 } },
    opscc: { label: 'HPV-related tonsil cancer', b: 'M', parts: ['Tonsils'], growth: { kind: 'tumour', seed: [-1.4, 0.45, 0.2], r0: 0.2, r1: 1.8, stretch: [1, 1, 1], blob: 2 } },
    npc: { label: 'Nasopharyngeal carcinoma', b: 'M', parts: ['Wall'], growth: { kind: 'tumour', seed: [-0.6, 4.9, -1.0], r0: 0.2, r1: 1.5, stretch: [1, 1, 1], drift: [-0.3, 0.3, -0.3], blob: 6 } },
  },
  info: {
    parts: {
      Wall: P('Pharyngeal wall', 'Muscular tube from the skull base to the oesophagus: nasopharynx, oropharynx and hypopharynx.', ['Lined by squamous epithelium; cancers here are staged by subsite.', 'Rich lymphatics mean a neck lump is often the first sign.'], 'Your throat, the tube behind your nose and mouth.', ['Food and air both pass through it.']),
      Lumen: P('Airway and food passage', 'Shared passage for air and swallowed food.', ['Large tumours narrow it, causing trouble swallowing or breathing.'], 'The open space inside your throat.', ['Air and food pass down it.']),
      Tonsils: P('Palatine tonsils', 'Lymphoid tissue with deep crypts.', ['The crypts are where HPV-related cancer usually starts.', 'One enlarged tonsil in an adult needs checking for cancer or lymphoma.'], 'Two lumps of immune tissue at the back of the mouth.', ['They help fight germs.']),
      TongueBase: P('Base of tongue', 'Back third of the tongue, part of the oropharynx, with lingual tonsil tissue.', ['The second commonest site of HPV-related oropharyngeal cancer.'], 'The back of your tongue.', ['Pushes food down when you swallow.']),
      SoftPalate: P('Soft palate and uvula', 'Muscular back of the roof of the mouth; closes off the nose when you swallow.', ['Counted as oropharynx for staging.'], 'The soft back part of the roof of your mouth.', ['Stops food going up your nose.']),
    },
    conds: {
      angiofibroma: {
        t: 'Juvenile nasopharyngeal angiofibroma', s: 'Rare benign but locally aggressive vascular tumour at the back of the nose, almost only in teenage boys.',
        k: ['One-sided nasal blockage and heavy, repeated nosebleeds.', 'Very vascular: biopsy in clinic is avoided; CT and MRI make the diagnosis.', 'Removed surgically (often endoscopically), usually after embolisation.'],
        g: ['Does not spread, but grows through natural openings into the nose, sinuses, pterygopalatine fossa and even the skull base.'],
        ss: 'A rare, non-cancer, blood-filled growth at the back of the nose in teenage boys.', sk: ['It does not spread, but can grow into nearby spaces.', 'It causes a blocked nose and bad nosebleeds.', 'It is removed with surgery.'],
        sg: ['It pushes into nearby spaces behind the nose and cheek.'],
        size: { text: 'Staged by extent (e.g. Radkowski or UPMC stages), not by size.' },
        src: [ROBBINS],
      },
      opscc: {
        t: 'HPV-related oropharyngeal cancer (tonsil)', s: 'Squamous cell carcinoma of the tonsil or tongue base; in many countries now mostly caused by high-risk HPV (mainly HPV-16).',
        k: ['Often presents as a painless neck lump (a cystic node) with a small primary tumour.', 'p16 staining marks HPV; HPV-positive cancer has a much better outlook and its own AJCC 8 staging.', 'In India, more cases are still tobacco-related than in Western countries.', 'Treated with radiotherapy or chemoradiotherapy, or transoral surgery. HPV vaccination should prevent most cases.'],
        g: ['Starts deep in the tonsil crypts, so the primary can be tiny while the neck nodes are large.', 'Spreads early to neck nodes (level II); distant spread is uncommon at diagnosis.'],
        ss: 'A throat cancer in the tonsil, often caused by the HPV virus.', sk: ['A lump in the neck can be the first sign.', 'HPV-related throat cancer usually responds well to treatment.', 'The HPV vaccine helps prevent it.'],
        sg: ['It starts deep in the tonsil and spreads to glands in the neck.'],
        size: { label: 'AJCC 8 T category, HPV (p16)-positive oropharynx', cuts: [[2, 'T1 (2 cm or smaller).'], [4, 'T2 (over 2 up to 4 cm).'], [99, 'T3 (over 4 cm).']] },
        src: [['American Cancer Society: oral cavity and oropharyngeal cancer', AC + 'oral-cavity-and-oropharyngeal-cancer.html']],
      },
      npc: {
        t: 'Nasopharyngeal carcinoma', s: 'Cancer of the nasopharynx lining, strongly linked to Epstein–Barr virus; common in southern China, South-East Asia and north-east India.',
        k: ['Often starts in the fossa of Rosenmüller (the side recess).', 'Signs: neck lump, one blocked ear (middle-ear fluid), nosebleeds, cranial nerve palsies.', 'Very sensitive to radiation: treated with chemoradiotherapy, not surgery.', 'EBV DNA in the blood helps screening and follow-up in high-risk areas.'],
        g: ['Spreads up through the skull base to the cranial nerves, and very early to neck nodes, often on both sides.', 'Distant spread goes to bone, lung and liver.'],
        ss: 'A cancer at the very back of the nose, linked to a common virus.', sk: ['More common in parts of Asia, including north-east India.', 'A neck lump or one blocked ear can be the first sign.', 'Treated with radiation and chemotherapy.'],
        sg: ['It spreads early to glands in the neck and can grow up into the skull base.'],
        size: { text: 'Staged by how far it extends (AJCC 8 T1–T4, from the nasopharynx to the skull base and inside the skull), not by size.' },
        src: [['American Cancer Society: nasopharyngeal cancer', AC + 'nasopharyngeal-cancer.html']],
      },
    },
  },
};

ATLAS.larynx = {
  label: 'Voice box (larynx)', theme: ['#7c6bb4', '#ece8f8'], axis: 'axial', view: [0.7, 0.4, 1],
  blurb: 'Makes your voice and guards the airway when you swallow.',
  note: 'Larynx (about 5 cm tall) with thyroid and cricoid cartilages, epiglottis, vocal folds, airway and upper trachea.',
  parts: [
    part('Thyroid', 'Thyroid cartilage', 0xdcd3be, 0xc9bc9d, blob([0, 0.5, 0.35], [2.0, 1.6, 1.4], { bump: 0.02, flat: 0.75 })),
    part('VocalFolds', 'Vocal folds', 0xf2e4d6, 0xe6cdb5, [-1, 1].map(s => blob([s * 0.36, 0, 0.25], [0.16, 0.2, 0.95], { bump: 0, detail: 10 }))),
    part('Airway', 'Airway (laryngeal lumen)', 0xe3edf1, 0xeef4f6, tube([[0, 2.4, 0.2], [0, 0, 0.1], [0, -2.6, 0]], [0.8, 0.75], { aspect: 0.9, bump: 0 })),
    part('Epiglottis', 'Epiglottis', 0xe8c9a8, 0xd9b289, blob([0, 2.8, 0.3], [1.0, 1.4, 0.22], { rot: [-25, 0, 0], bump: 0.03 })),
    part('Cricoid', 'Cricoid cartilage', 0xd8ceb6, 0xc4b691, blob([0, -1.75, -0.05], [1.35, 0.55, 1.25], { bump: 0.01 })),
    part('Trachea', 'Upper trachea', 0xd9b3ab, 0xc69a92, tube([[0, -2.2, 0], [0, -4, 0], [0, -5.6, 0]], 1.0, { bump: 0.05 })),
  ],
  conditions: {
    papilloma: { label: 'Laryngeal papilloma', b: 'B', parts: ['VocalFolds'], growth: { kind: 'tumour', seed: [0.38, 0.05, 0.75], r0: 0.08, r1: 0.42, stretch: [1, 1, 1], blob: 6 } },
    glottic: { label: 'Laryngeal cancer (glottic)', b: 'M', parts: ['VocalFolds'], growth: { kind: 'tumour', seed: [-0.36, 0, 0.35], r0: 0.1, r1: 1.4, stretch: [0.6, 0.7, 1.2], blob: 5 } },
  },
  info: {
    parts: {
      Thyroid: P('Thyroid cartilage', 'Shield-shaped cartilage forming the Adam’s apple; protects the vocal folds.', ['Tumour invading through it upstages laryngeal cancer to T4a.'], 'The “Adam’s apple” cartilage.', ['A shield around the voice box.']),
      VocalFolds: P('Vocal folds (glottis)', 'Vibrating folds that make the voice; the glottis is the commonest site of laryngeal cancer.', ['The glottis has very few lymphatics, so early glottic cancer rarely spreads to nodes.', 'Hoarseness lasting over 3 weeks needs a look at the larynx.'], 'The two vocal cords.', ['They vibrate to make your voice.']),
      Airway: P('Airway (laryngeal lumen)', 'Divided into supraglottis, glottis and subglottis.', ['Supraglottic cancers spread to nodes much more often than glottic ones.'], 'The air passage through the voice box.', ['Air goes down it to your lungs.']),
      Epiglottis: P('Epiglottis', 'Leaf-shaped flap that tips back over the airway when you swallow.', ['Part of the supraglottis.'], 'A flap that covers your windpipe when you swallow.', ['Stops food going into your lungs.']),
      Cricoid: P('Cricoid cartilage', 'The only complete ring of cartilage in the airway, just below the glottis.', ['Its involvement affects staging and whether voice-sparing surgery is possible.'], 'A ring of cartilage below the voice box.', ['Keeps the airway open.']),
      Trachea: P('Upper trachea', 'The windpipe continuing below the larynx.', ['Subglottic tumours can extend into it.'], 'The top of your windpipe.', ['Carries air to the lungs.']),
    },
    conds: {
      papilloma: {
        t: 'Laryngeal papilloma (recurrent respiratory papillomatosis)', s: 'Benign wart-like growths caused by HPV types 6 and 11.',
        k: ['Causes hoarseness and, if large, noisy breathing; occurs in children and adults.', 'Often comes back after removal, so repeated surgery may be needed.', 'HPV vaccination reduces cases.'],
        g: ['Grows as clusters of finger-like fronds on the vocal folds and can spread along the airway; cancer change is rare.'],
        ss: 'Harmless wart-like growths on the vocal cords, caused by a virus.', sk: ['Not cancer, but they often grow back.', 'They make the voice hoarse.'],
        sg: ['They grow like little warts and can come back after removal.'],
        size: { text: 'Not staged by size; severity scores (e.g. Derkay) count the sites involved.' },
        src: [ROBBINS],
      },
      glottic: {
        t: 'Laryngeal squamous cell carcinoma (glottic)', s: 'Cancer of the lining of the voice box, most often on the vocal folds; strongly linked to smoking and alcohol.',
        k: ['Hoarseness appears early, so glottic cancer is often found early.', 'Early tumours are usually cured by radiotherapy or laser surgery, keeping the voice.', 'Advanced tumours may need chemoradiotherapy or total laryngectomy.'],
        g: ['Grows along the vocal fold, then to the front junction (anterior commissure), the other fold and down to the subglottis.', 'A fixed vocal fold means deeper invasion (T3).', 'Glottic cancer reaches nodes late; supraglottic cancer early.'],
        ss: 'A cancer of the voice box, mostly caused by smoking.', sk: ['Hoarseness for more than 3 weeks should be checked.', 'Found early, it can usually be cured and the voice kept.'],
        sg: ['It grows along the vocal cord and later deeper into the voice box.'],
        size: { text: 'Staged by spread and vocal fold movement (AJCC 8 T1–T4), not by size.' },
        src: [['American Cancer Society: laryngeal and hypopharyngeal cancer', AC + 'laryngeal-and-hypopharyngeal-cancer.html']],
      },
    },
  },
};

ATLAS.salivary = {
  label: 'Salivary glands', theme: ['#9a6fb0', '#f1e8f7'], axis: 'axial', view: [-1, 0.3, 0.7],
  blurb: 'The glands that make saliva, in front of the ear and under the jaw.',
  note: 'Right parotid gland (about 6 cm tall) with the facial nerve, parotid duct, masseter and submandibular gland.',
  parts: [
    part('Parotid', 'Parotid gland', 0xe2b7c6, 0xcf9caf, blob([0, 0, 0], [1.9, 2.8, 1.6], { taper: 0.3, bump: 0.06 }), { mot: 0.14 }),
    part('FacialNerve', 'Facial nerve', 0xf0d676, 0xe7c44c, [tube([[0.8, 2.4, -1.2], [0.2, 1.0, -0.4], [-0.1, 0.4, 0.2]], 0.16, { rad: 10 }),
      tube([[-0.1, 0.4, 0.2], [-0.4, 1.4, 1.0], [-0.6, 2.2, 2.0]], 0.11, { rad: 10 }), tube([[-0.1, 0.4, 0.2], [-0.3, -0.6, 1.2], [-0.4, -1.4, 2.2]], 0.11, { rad: 10 })]),
    part('Duct', 'Parotid duct', 0xe8dcc8, 0xd9c7a6, tube([[-0.4, -0.1, 1.3], [-0.5, 0, 3.0], [0.2, 0.1, 4.6]], 0.14, { rad: 10 })),
    part('Masseter', 'Masseter muscle', 0xb4574f, 0x9c4840, blob([0.8, -0.6, 2.8], [0.8, 2.2, 1.3], { bump: 0.03 })),
    part('Submandibular', 'Submandibular gland', 0xdcb0c0, 0xc895a8, blob([0.4, -4.3, 1.8], [1.5, 1.0, 1.2], { bump: 0.06 }), { mot: 0.14 }),
  ],
  conditions: {
    pleomorphic: { label: 'Pleomorphic adenoma', b: 'B', parts: ['Parotid'], growth: { kind: 'tumour', seed: [-0.6, 0.6, 0.3], r0: 0.2, r1: 1.6, stretch: [1, 1, 1], blob: 6 } },
    mucoepidermoid: { label: 'Mucoepidermoid carcinoma', b: 'M', parts: ['Parotid'], growth: { kind: 'tumour', seed: [0.2, -1.0, -0.2], r0: 0.2, r1: 1.5, stretch: [1, 1, 1], blob: 3 } },
  },
  info: {
    parts: {
      Parotid: P('Parotid gland', 'Largest salivary gland, in front of the ear; makes watery (serous) saliva.', ['Most salivary tumours (roughly 70–80%) arise here, and most parotid tumours are benign.', 'The facial nerve divides it into superficial and deep lobes.'], 'The big spit gland in front of your ear.', ['It makes saliva.']),
      FacialNerve: P('Facial nerve (CN VII)', 'Runs through the parotid and supplies the muscles of facial expression.', ['Facial weakness with a parotid lump strongly suggests cancer.', 'Surgeons find and protect it during parotidectomy.'], 'The nerve that moves your face.', ['It passes right through the gland.']),
      Duct: P('Parotid (Stensen) duct', 'Crosses the masseter and opens inside the cheek opposite the upper second molar.', ['Stones are less common here than in the submandibular duct.'], 'The tube that carries saliva into your mouth.', ['Opens inside your cheek.']),
      Masseter: P('Masseter muscle', 'The main chewing muscle over the jaw angle.', ['A landmark for the duct and the front edge of the gland.'], 'Your main chewing muscle.', ['Clench your teeth to feel it.']),
      Submandibular: P('Submandibular gland', 'Under the jaw; makes mixed saliva; the source of most salivary stones.', ['Tumours here are more often malignant than in the parotid (roughly 4 in 10).'], 'The spit gland under your jaw.', ['Makes saliva too.']),
    },
    conds: {
      pleomorphic: {
        t: 'Pleomorphic adenoma', s: 'The commonest salivary gland tumour; benign, usually in the parotid.',
        k: ['Slow, painless, firm lump, often present for years.', 'Mix of epithelial and myoepithelial cells in a myxoid, cartilage-like background (a “mixed tumour”).', 'Removed by parotidectomy with a cuff of normal tissue; simply shelling it out leads to recurrence.', 'Long-standing tumours carry a small risk of turning malignant (carcinoma ex pleomorphic adenoma).'],
        g: ['Expands slowly with an incomplete capsule and finger-like projections, which is why it recurs if shelled out.'],
        ss: 'The most common, harmless lump of a spit gland.', sk: ['Not cancer, but it keeps growing slowly.', 'Best removed with careful surgery that protects the face nerve.'],
        sg: ['It grows slowly over years, with little bumps poking out of its edge.'],
        size: { text: 'Benign: no staging. Removal is still advised because it keeps growing and can, rarely, turn malignant.' },
        src: [['American Cancer Society: salivary gland cancer', AC + 'salivary-gland-cancer.html']],
      },
      mucoepidermoid: {
        t: 'Mucoepidermoid carcinoma', s: 'The commonest malignant salivary gland tumour in adults and children; graded low, intermediate or high.',
        k: ['Most occur in the parotid; many carry a CRTC1–MAML2 gene fusion.', 'Low-grade tumours behave almost benignly; high-grade ones spread.', 'Treated with surgery, plus neck dissection and radiotherapy for high grade.'],
        g: ['Low grade: slow local growth, often cystic.', 'High grade: invades the facial nerve and spreads to neck nodes and lungs.'],
        ss: 'The most common cancer of the spit glands.', sk: ['Many are slow-growing and cured by surgery.', 'Some faster types need extra treatment.'],
        sg: ['Slow types stay in the gland; fast types can spread to neck glands.'],
        size: { label: 'AJCC 8 T category (major salivary glands)', cuts: [[2, 'T1 (2 cm or smaller, no spread beyond the gland).'], [4, 'T2 (over 2 up to 4 cm).'], [99, 'T3 (over 4 cm, or spread beyond the gland).']] },
        src: [['American Cancer Society: salivary gland cancer', AC + 'salivary-gland-cancer.html']],
      },
    },
  },
};

// ======================================================================================
// CHEST
// ======================================================================================
ATLAS.trachea = {
  label: 'Windpipe (trachea)', theme: ['#c0636a', '#fbe5e7'], axis: 'axial', view: [0.6, 0.3, 1],
  blurb: 'The stiff tube that carries air from the throat to the lungs.',
  note: 'Trachea (about 11 cm) dividing into the two main bronchi, with the oesophagus behind it.',
  parts: [
    part('Wall', 'Tracheal wall', 0xd9a59e, 0xc68a83, [tube([[0, 6, 0], [0, 1, 0], [0, -3.8, 0]], 1.0, { bump: 0.06 }),
      tube([[0, -3.6, 0], [-1.5, -5.4, 0], [-2.6, -7.4, 0]], 0.8, { bump: 0.05 }), tube([[0, -3.6, 0], [1.9, -5.1, 0], [3.9, -6.6, 0]], 0.75, { bump: 0.05 })]),
    part('Lumen', 'Airway lumen', 0xe3edf1, 0xeef4f6, [tube([[0, 6.1, 0], [0, 1, 0], [0, -3.7, 0]], 0.75, { bump: 0 }),
      tube([[0, -3.5, 0], [-1.5, -5.4, 0], [-2.65, -7.5, 0]], 0.55, { bump: 0 }), tube([[0, -3.5, 0], [1.9, -5.1, 0], [3.95, -6.7, 0]], 0.5, { bump: 0 })]),
    part('Oesophagus', 'Oesophagus (behind)', 0xc98c86, 0xb46e68, tube([[0.4, 6, -1.9], [0.4, 0, -1.9], [0.6, -7, -1.7]], 0.8, { aspect: 0.75, bump: 0.04 })),
  ],
  conditions: {
    papilloma: { label: 'Tracheal papilloma', b: 'B', parts: ['Wall'], growth: { kind: 'tumour', seed: [0.55, -1, 0.5], r0: 0.08, r1: 0.42, stretch: [1, 1, 1], blob: 6 } },
    acc: { label: 'Adenoid cystic carcinoma', b: 'M', parts: ['Wall'], growth: { kind: 'tumour', seed: [0.65, 1.5, -0.45], r0: 0.2, r1: 1.1, stretch: [0.7, 1.9, 0.7], blob: 4 } },
  },
  info: {
    parts: {
      Wall: P('Tracheal wall', 'About 10–12 cm long: C-shaped cartilage rings in front, a muscular membrane behind next to the oesophagus.', ['Primary tracheal tumours are rare; in adults most are malignant (squamous cell and adenoid cystic carcinoma).', 'Narrowing causes wheeze that is often mistaken for asthma.'], 'Your windpipe.', ['Stiff rings keep it open so you can breathe.']),
      Lumen: P('Airway lumen', 'About 2 cm across in adults.', ['Breathlessness at rest usually appears only once the airway is narrowed by more than about half to three-quarters.'], 'The open tube that air flows through.', ['If something blocks it, breathing gets hard.']),
      Oesophagus: P('Oesophagus (behind)', 'Lies directly behind the trachea.', ['Tumours of either can grow into the other and form a fistula.'], 'Your food pipe, just behind the windpipe.', ['That is why a tumour in one can affect the other.']),
    },
    conds: {
      papilloma: {
        t: 'Tracheal papilloma', s: 'Rare benign wart-like tumour of the airway lining, often HPV-related.',
        k: ['Can cause cough, wheeze or coughing up blood.', 'Removed through a bronchoscope.'],
        g: ['Grows into the airway as a frond-like lump and may come back.'],
        ss: 'A rare, harmless wart-like growth in the windpipe.', sk: ['Not cancer.', 'Doctors remove it with a camera tube.'],
        sg: ['It grows into the air tube like a small wart.'],
        size: { text: 'Benign: no staging.' }, src: [ROBBINS],
      },
      acc: {
        t: 'Adenoid cystic carcinoma of the trachea', s: 'With squamous cell carcinoma, one of the two commonest primary tracheal cancers; arises from glands under the lining.',
        k: ['Affects non-smokers and younger adults more often than tracheal squamous cancer.', 'Slow-growing but persistent; often treated as asthma for months first.', 'Treated by removing the affected segment of trachea where possible, plus radiotherapy.'],
        g: ['Spreads along the submucosa and nerves well beyond what is visible, so edges are often involved.', 'May spread to the lungs late, sometimes years after treatment.'],
        ss: 'A rare, slow cancer of the glands in the windpipe wall.', sk: ['It grows slowly and can be mistaken for asthma.', 'Surgery to remove part of the windpipe is the main treatment.'],
        sg: ['It creeps along under the lining and along nerves.'],
        size: { text: 'There is no standard TNM staging for tracheal cancer; the length of airway involved decides whether it can be removed (up to about half the trachea in adults).' },
        src: [ROBBINS],
      },
    },
  },
};

const ribs = [6, 3, 0, -3, -6].map(y => tube([[0.5, y + 0.6, -6.4], [-3.5, y, -4.7], [-5.3, y - 0.4, 0], [-3.7, y - 0.9, 4.7], [0.2, y - 1.4, 6.4]], 0.42, { aspect: 1.5, rad: 12 }));
ATLAS.pleura = {
  label: 'Lung lining (pleura)', theme: ['#6f8fb3', '#e6eef7'], axis: 'axial', view: [-1, 0.25, 0.6],
  blurb: 'The thin slippery lining around the lungs and inside the chest wall.',
  note: 'Right side of the chest (about 21 cm tall): pleura around the lung, ribs and diaphragm.',
  parts: [
    part('Pleura', 'Pleura', 0xb9cde0, 0x95b2cf, blob([0, 0, 0], [4.75, 10.3, 6.3], { bump: 0.02, flat: 0.9 })),
    part('Lung', 'Lung (right)', 0xd88d93, 0xb25a60, blob([0, 0, 0], [4.45, 10, 6.0], { bump: 0.03, flat: 0.9 }), { mot: 0.14 }),
    part('Ribs', 'Ribs and chest wall', 0xe3d6b8, 0xd2bf93, ribs),
    part('Diaphragm', 'Diaphragm', 0xa35a4e, 0x8e4a3f, blob([0, -10.4, 0], [5.6, 1.1, 7.0], { bump: 0.02 })),
  ],
  conditions: {
    sft: { label: 'Solitary fibrous tumour', b: 'E', bn: 'Mostly benign; some malignant', parts: ['Pleura'], growth: { kind: 'tumour', seed: [-4.4, -3, 1.6], r0: 0.3, r1: 2.9, stretch: [0.85, 1.1, 1], drift: [1.0, 0, 0], blob: 2 } },
    meso: { label: 'Mesothelioma', b: 'M', parts: ['Pleura'], growth: { kind: 'multi', seeds: [[-4.5, 2, 2], [-4.2, -4, -2.4], [-3.1, 6, -3.4], [-4.6, -1, -1], [-2.4, -8.4, 3]], r0: 0.2, r1: 1.2, stretch: [0.45, 1.4, 1.2] } },
  },
  info: {
    parts: {
      Pleura: P('Pleura', 'Two thin layers: visceral on the lung and parietal on the chest wall, with a thin film of fluid between.', ['Mesothelioma arises from the mesothelial cells lining it.', 'Fluid build-up (pleural effusion) is the commonest sign of pleural disease, including cancer spread.'], 'A thin slippery lining around the lung.', ['Lets the lung slide smoothly when you breathe.']),
      Lung: P('Lung (right)', 'Covered by the visceral pleura.', ['Pleural tumours squeeze the lung from outside rather than growing from it.'], 'Your lung.', ['Takes in oxygen.']),
      Ribs: P('Ribs and chest wall', 'Lined on the inside by the parietal pleura.', ['Mesothelioma invading the chest wall or ribs is T3–T4.'], 'Your ribs.', ['Protect the lungs and heart.']),
      Diaphragm: P('Diaphragm', 'Main breathing muscle; its upper surface is covered by pleura.', ['Mesothelioma often spreads over and through it.'], 'The dome-shaped breathing muscle.', ['It pulls air into your lungs.']),
    },
    conds: {
      sft: {
        t: 'Solitary fibrous tumour of the pleura', s: 'Uncommon fibroblastic tumour with an NAB2–STAT6 gene fusion; most behave benignly, some are malignant.',
        k: ['Often found by chance as a large, well-defined mass; many hang on a stalk from the visceral pleura.', 'Can cause low blood sugar (Doege–Potter syndrome) or finger clubbing.', 'Complete surgical removal cures most; risk scores use mitoses, size, age and necrosis.'],
        g: ['Grows slowly and pushes the lung aside; large ones can fill half the chest.', 'A minority recur or spread, sometimes years later, so follow-up is long.'],
        ss: 'An uncommon lump on the lining of the lung that is usually not cancer.', sk: ['Most are harmless and cured by surgery.', 'A few can come back or spread, so doctors keep checking.'],
        sg: ['It grows slowly, pushing the lung to the side.'],
        size: { label: 'Size points in the risk model (Demicco)', cuts: [[4.95, 'Under 5 cm: lowest size score.'], [9.95, '5 to under 10 cm: adds to the risk score.'], [14.95, '10 to under 15 cm: higher score.'], [99, '15 cm or more: highest size score.']] },
        src: [['Demicco et al. risk stratification for solitary fibrous tumour (Mod Pathol 2017)', ''], WHO_ST],
      },
      meso: {
        t: 'Pleural mesothelioma', s: 'Aggressive cancer of the pleura; about 80% of cases are linked to asbestos, typically 20–50 years after exposure.',
        k: ['Presents with breathlessness from fluid around the lung, and chest wall pain.', 'Types: epithelioid (best outlook), sarcomatoid, biphasic.', 'Treated with immunotherapy (nivolumab plus ipilimumab) or chemotherapy; surgery for a few.', 'Prevention means avoiding asbestos, still used in some countries.'],
        g: ['Starts as small nodules on the parietal pleura that join into a thick rind around the lung.', 'Invades the chest wall, diaphragm and pericardium, and grows along biopsy or drain tracks.'],
        ss: 'A cancer of the lung lining, usually caused by breathing asbestos dust years before.', sk: ['It often shows up as fluid around the lung.', 'It can appear 20 to 50 years after asbestos exposure.'],
        sg: ['Small spots on the lining join into a thick rind around the lung.'],
        size: { text: 'Staged by extent (AJCC 8 T1–T4: pleura only, then lung or diaphragm, chest wall, beyond), not by size.' },
        src: [['American Cancer Society: malignant mesothelioma', AC + 'malignant-mesothelioma.html']],
      },
    },
  },
};

ATLAS.thymus = {
  label: 'Thymus', theme: ['#8d6bb5', '#efe8f8'], axis: 'axial', view: [0.4, 0.3, 1],
  blurb: 'A gland behind the breastbone that trains immune cells.',
  note: 'Anterior mediastinum (about 14 cm tall): thymus behind the sternum, in front of the great vessels and heart.',
  parts: [
    part('Thymus', 'Thymus', 0xe5c6b2, 0xd2a98f, [-1, 1].map(s => blob([s * 1.25, 0.5, 0.4], [1.3, 3.2, 0.7], { bump: 0.06, ph: s })), { mot: 0.14 }),
    part('Sternum', 'Sternum (breastbone)', 0xe3d6b8, 0xd2bf93, blob([0, 0.5, 2.1], [1.7, 6.2, 0.5], { bump: 0.02 })),
    part('Vessels', 'Great vessels', 0xc0463b, 0xa33a30, [tube([[0.4, -3.5, -1.2], [0.2, 2.5, -1.0], [1.6, 4.5, -2.2], [3.0, 3.0, -3.4], [3.0, -2, -3.6]], 1.25), tube([[-2.0, 5.5, -0.6], [-1.9, 0, -0.8], [-1.8, -3, -1]], 0.9)]),
    part('Heart', 'Heart and pericardium', 0xb0524a, 0x96403a, blob([0.6, -6.0, -1.6], [4.6, 3.0, 3.6], { bump: 0.03 })),
  ],
  conditions: {
    thymoma: { label: 'Thymoma', b: 'E', bn: 'Slow, but all have some malignant potential', parts: ['Thymus'], growth: { kind: 'tumour', seed: [0.8, 0.6, 0.3], r0: 0.3, r1: 3.0, stretch: [1, 1.1, 0.8], blob: 2 } },
    carcinoma: { label: 'Thymic carcinoma', b: 'M', parts: ['Thymus', 'Vessels'], growth: { kind: 'tumour', seed: [-0.8, -0.3, 0.2], r0: 0.3, r1: 2.8, stretch: [1, 1, 0.9], drift: [0, -0.4, -1.2], blob: 5 } },
  },
  info: {
    parts: {
      Thymus: P('Thymus', 'Anterior mediastinal gland where T cells mature; largest in childhood and replaced by fat in adults.', ['Thymoma is the commonest primary tumour of the anterior mediastinum in adults.', 'The “4 Ts” of anterior mediastinal masses: thymoma, teratoma (germ cell), thyroid and “terrible” lymphoma.'], 'A gland behind your breastbone that trains immune cells.', ['It is biggest in children and shrinks in adults.']),
      Sternum: P('Sternum (breastbone)', 'Front of the chest; thymoma surgery is usually through a median sternotomy.', ['Large anterior masses sit right behind it.'], 'Your breastbone.', ['Protects the heart and thymus.']),
      Vessels: P('Great vessels', 'Aorta, superior vena cava and brachiocephalic veins behind the thymus.', ['Invasion of the superior vena cava causes face and arm swelling (SVC obstruction).'], 'The big blood vessels at the top of the heart.', ['A large lump can press on them.']),
      Heart: P('Heart and pericardium', 'The pericardium lies just behind the lower thymus.', ['Thymoma can spread over the pleura and pericardium (drop metastases).'], 'Your heart in its protective bag.', ['Sits right behind the thymus.']),
    },
    conds: {
      thymoma: {
        t: 'Thymoma', s: 'Tumour of thymic epithelial cells; usually slow-growing, but the WHO regards all thymomas as having malignant potential.',
        k: ['About a third of patients have myasthenia gravis; others have red cell aplasia or low antibodies.', 'WHO types A, AB, B1, B2 and B3 run from more indolent to more aggressive.', 'Staged by invasion (Masaoka–Koga or TNM); complete surgical removal is the key treatment.'],
        g: ['Grows slowly in the front of the chest; invasion through its capsule into fat, pleura or pericardium decides the stage.', 'Spreads over the pleura and pericardium; distant spread is uncommon.'],
        ss: 'A usually slow tumour of the thymus gland.', sk: ['About a third of people with it also have myasthenia gravis (weak muscles).', 'Surgery to remove it is the main treatment.'],
        sg: ['It grows slowly in the front of the chest, sometimes spreading over the lung lining.'],
        size: { text: 'Staged by invasion (Masaoka–Koga or AJCC 8), not by size.' },
        src: [['American Cancer Society: thymus cancer', AC + 'thymus-cancer.html']],
      },
      carcinoma: {
        t: 'Thymic carcinoma', s: 'Rare, clearly malignant thymic epithelial tumour, most often of squamous type.',
        k: ['Rarely linked to myasthenia gravis, unlike thymoma.', 'Usually invasive or already spread when found.', 'Treated with surgery where possible, radiotherapy and chemotherapy.'],
        g: ['Invades nearby vessels, lung and pericardium early, and spreads to lymph nodes and distant organs.'],
        ss: 'A rare, aggressive cancer of the thymus.', sk: ['It has often spread by the time it is found.', 'Treated with surgery, radiation and chemotherapy.'],
        sg: ['It grows into nearby blood vessels and spreads to glands.'],
        size: { text: 'Staged by invasion (AJCC 8 or Masaoka–Koga), not by size.' },
        src: [['American Cancer Society: thymus cancer', AC + 'thymus-cancer.html']],
      },
    },
  },
};

ATLAS.heart = {
  label: 'Heart', theme: ['#b8453c', '#fbe3e0'], axis: 'coronal', view: [0.3, 0.2, 1],
  blurb: 'The muscular pump that pushes blood around your body.',
  note: 'Heart (about 12 cm) with ventricles, both atria, aorta and pulmonary trunk.',
  parts: [
    part('Ventricles', 'Ventricles (heart muscle)', 0xa8423b, 0x8e2f2a, blob([0.4, -1.3, 0.6], [3.6, 3.7, 3.2], { taper: -0.25, rot: [0, 0, 28], bump: 0.03 }), { mot: 0.12 }),
    part('LVcavity', 'Left ventricular cavity', 0x6b1a1a, 0x5a1111, blob([1.2, -1.4, 0], [1.4, 2.3, 1.3], { rot: [0, 0, 28], bump: 0.01 })),
    part('LeftAtrium', 'Left atrium', 0x9c4b45, 0x873b36, blob([1.2, 2.4, -2.2], [2.0, 1.6, 1.4], { bump: 0.03 })),
    part('RightAtrium', 'Right atrium', 0x7e4a68, 0x6a3a57, blob([-2.6, 1.4, 0], [1.7, 2.0, 1.6], { bump: 0.03 })),
    part('Aorta', 'Aorta', 0xc0463b, 0xa33a30, tube([[0.6, 1.6, 0.2], [0.4, 5.4, 0.5], [1.5, 7.4, -1], [3.0, 6.4, -2.8], [3.2, 2, -3.2]], 1.25)),
    part('PulmTrunk', 'Pulmonary trunk', 0x5a6fa8, 0x4a5d92, tube([[-0.6, 1.6, 2.2], [0.3, 4.7, 2.3], [1.4, 5.5, 0.8]], 1.15)),
  ],
  conditions: {
    myxoma: { label: 'Cardiac myxoma', b: 'B', parts: ['LeftAtrium'], growth: { kind: 'tumour', seed: [0.5, 2.4, -1.8], r0: 0.2, r1: 1.4, stretch: [1, 1.1, 1], drift: [0.5, -0.2, 0], blob: 6 } },
    angiosarcoma: { label: 'Cardiac angiosarcoma', b: 'M', parts: ['RightAtrium'], growth: { kind: 'tumour', seed: [-3.3, 1.5, 0.3], r0: 0.3, r1: 2.1, stretch: [1, 1, 1], blob: 3 } },
  },
  info: {
    parts: {
      Ventricles: P('Ventricles (myocardium)', 'Thick muscular pumping chambers; the left ventricular wall is about 1 cm thick.', ['Primary heart tumours are very rare; cancer spread to the heart is roughly 20–40 times more common.'], 'The heart’s main pumping chambers.', ['They squeeze blood out to the body and lungs.']),
      LVcavity: P('Left ventricular cavity', 'Receives oxygenated blood through the mitral valve.', ['Tumour fragments or clots here can travel to the brain (embolism).'], 'The space inside the left pump, full of blood.', ['Blood is pumped from here to the whole body.']),
      LeftAtrium: P('Left atrium', 'Receives blood from the lungs; the commonest site of cardiac myxoma (about 75%).', ['A myxoma can drop into the mitral valve, causing fainting and a “tumour plop” sound.'], 'The upper left chamber.', ['Blood from the lungs comes in here.']),
      RightAtrium: P('Right atrium', 'Receives blood from the body through the venae cavae.', ['The commonest site of cardiac angiosarcoma.'], 'The upper right chamber.', ['Blood from the body comes in here.']),
      Aorta: P('Aorta', 'Main artery leaving the left ventricle.', ['Tumour fragments can be carried through it anywhere in the body.'], 'The biggest artery in your body.', ['Carries blood from the heart to everywhere.']),
      PulmTrunk: P('Pulmonary trunk', 'Carries blood from the right ventricle to the lungs.', ['Fragments from right-sided tumours lodge in the lungs.'], 'The artery to your lungs.', ['Takes blood to pick up oxygen.']),
    },
    conds: {
      myxoma: {
        t: 'Cardiac myxoma', s: 'The commonest primary heart tumour in adults; benign, usually in the left atrium on a stalk near the fossa ovalis.',
        k: ['Classic triad: blocked blood flow (breathlessness, fainting), emboli (stroke), and general symptoms (fever, weight loss, raised ESR).', 'Seen on echocardiography as a mobile mass on a stalk.', 'Surgical removal cures it; familial cases (Carney complex) can recur.'],
        g: ['Grows as a soft, jelly-like mass on a stalk; pieces can break off and embolise.'],
        ss: 'A soft, non-cancer lump inside the heart, usually in the upper left chamber.', sk: ['It is not cancer but can block blood flow or break off and cause a stroke.', 'Heart surgery removes it.'],
        sg: ['It grows on a stalk and flops around with each heartbeat.'],
        size: { text: 'Benign: no staging. Removal is advised soon after diagnosis because of the embolism risk.' },
        src: [ROBBINS],
      },
      angiosarcoma: {
        t: 'Cardiac angiosarcoma', s: 'The commonest primary malignant heart tumour in adults; most arise in the right atrium.',
        k: ['Presents with fluid around the heart (tamponade), right heart failure or chest pain.', 'Often already spread (lungs, liver, bone) at diagnosis.', 'Treated with surgery if possible, chemotherapy and radiotherapy; the outlook is poor.'],
        g: ['Infiltrates the atrial wall and pericardium, forming bloody, necrotic masses.', 'Spreads early through the blood, especially to the lungs.'],
        ss: 'A rare and serious cancer of the heart’s blood vessel cells.', sk: ['It usually starts in the upper right chamber.', 'It is often found late.'],
        sg: ['It grows into the heart wall and the bag around the heart, and spreads to the lungs.'],
        size: { text: 'Staged with sarcomas of the chest organs, by extent rather than size.' },
        src: [['American Cancer Society: soft tissue sarcoma', AC + 'soft-tissue-sarcoma.html']],
      },
    },
  },
};

// ======================================================================================
// BREAST
// ======================================================================================
ATLAS.breast = {
  label: 'Breast', theme: ['#d0628a', '#fce6ef'], axis: 'sagittal', view: [-0.5, 0.2, 1],
  blurb: 'Glandular and fatty tissue that can make milk; tumours here are common.',
  note: 'Right breast (about 14 cm across) with glandular lobes, ducts, nipple, pectoralis muscle and armpit lymph nodes.',
  parts: [
    part('Fat', 'Breast fat and connective tissue', 0xf1d6a6, 0xe8c27e, blob([0, 0, 1.6], [7, 7, 4], { flat: 0.3, bump: 0.02 }), { mot: 0.08 }),
    part('Glandular', 'Glandular tissue (lobules)', 0xe7b0b8, 0xd8909c, blob([0.3, 0.6, 2.2], [4.6, 4.6, 2.5], { flat: 0.4, bump: 0.08 }), { mot: 0.15 }),
    part('Ducts', 'Milk ducts', 0xf2e4c2, 0xe8d4a4, [0, 1, 2, 3, 4, 5].map(i => { const a = i / 6 * Math.PI * 2; return tube([[0, 0, 5.3], [Math.cos(a) * 1.6, Math.sin(a) * 1.6, 4.0], [Math.cos(a) * 3.4, Math.sin(a) * 3.4, 2.6]], [0.18, 0.12], { rad: 10, seg: 20 }); })),
    part('Nipple', 'Nipple and areola', 0xb8706a, 0xa25c56, blob([0, 0, 5.55], [1.5, 1.5, 0.35], { bump: 0.03 })),
    part('Pectoralis', 'Pectoralis major muscle', 0xb4574f, 0x9c4840, blob([0, 0.5, -2.5], [7.6, 7.6, 0.8], { bump: 0.02 })),
    part('Nodes', 'Axillary lymph nodes', 0xcf9fb0, 0xbb879a, [[-7.6, 5, -0.5], [-8.6, 6.4, -1], [-7.1, 7.4, -0.3]].map((a, i) => blob(a, [0.6, 0.8, 0.5], { ph: i, bump: 0.05 }))),
  ],
  conditions: {
    fibroadenoma: { label: 'Fibroadenoma', b: 'B', parts: ['Glandular'], growth: { kind: 'tumour', seed: [2.2, 1.6, 2.6], r0: 0.3, r1: 1.5, stretch: [1.2, 1, 0.8], blob: 1 } },
    idc: { label: 'Invasive breast cancer', b: 'M', parts: ['Glandular', 'Nodes'], growth: { kind: 'tumour', seed: [-2.6, 2.4, 2.3], r0: 0.2, r1: 2.2, stretch: [1, 1, 1], blob: 3 } },
  },
  info: {
    parts: {
      Fat: P('Breast fat and connective tissue', 'Fat and Cooper’s ligaments make up most of the breast’s volume.', ['Cancer pulling on Cooper’s ligaments causes skin dimpling.'], 'The soft fatty part of the breast.', ['Gives the breast its shape.']),
      Glandular: P('Glandular tissue (lobules)', '15–20 lobes; the terminal duct lobular unit (TDLU) is where most cancers and fibroadenomas arise.', ['Dense glandular tissue makes mammograms harder to read and slightly raises risk.'], 'The milk-making part of the breast.', ['Most lumps start here.']),
      Ducts: P('Milk ducts', 'Carry milk to the nipple.', ['Ductal carcinoma in situ (DCIS) is cancer confined inside the ducts.'], 'Tiny tubes that carry milk to the nipple.', ['Some cancers start inside them.']),
      Nipple: P('Nipple and areola', 'Where the ducts open.', ['New nipple inversion, bloody discharge, or an eczema-like rash (Paget disease) need checking.'], 'The nipple and the darker skin around it.', ['Changes here should be checked.']),
      Pectoralis: P('Pectoralis major', 'Muscle behind the breast.', ['Chest wall invasion (T4a) means ribs or intercostal muscles; invasion of the pectoralis alone does not count.'], 'The chest muscle behind the breast.', ['Breast tissue sits on top of it.']),
      Nodes: P('Axillary lymph nodes', 'Receive most of the breast’s lymph drainage.', ['Sentinel node biopsy checks the first node or nodes the cancer drains to.'], 'Glands in your armpit.', ['Breast cancer often spreads here first.']),
    },
    conds: {
      fibroadenoma: {
        t: 'Fibroadenoma', s: 'The commonest benign breast lump in young women; a mix of glandular and fibrous tissue.',
        k: ['Smooth, rubbery, mobile (“breast mouse”) and painless.', 'Assessed by triple assessment: examination, ultrasound and core biopsy if needed.', 'Usually left alone; removed if large, growing or worrying.', 'A simple fibroadenoma does not meaningfully raise cancer risk.'],
        g: ['Grows slowly under hormonal influence, may enlarge in pregnancy and shrinks after menopause; many stop at 2–3 cm.'],
        ss: 'A smooth, harmless lump in the breast, common in young women.', sk: ['Not cancer.', 'It moves easily under the fingers.', 'Often just checked and left alone.'],
        sg: ['It grows slowly with hormones and usually stops at a small size.'],
        size: { label: 'Fibroadenoma size (benign)', cuts: [[5, 'Most are under 5 cm; removal is offered if growing or troublesome.'], [99, 'Over 5 cm: a “giant” fibroadenoma, usually removed (a phyllodes tumour must be ruled out).']] },
        src: [['American Cancer Society: fibroadenomas of the breast', AC + 'breast-cancer/non-cancerous-breast-conditions/fibroadenomas-of-the-breast.html']],
      },
      idc: {
        t: 'Invasive breast cancer (no special type)', s: 'The commonest cancer in women worldwide and in India; “no special type” (formerly invasive ductal) makes up about 70–80%.',
        k: ['Classified by receptors (ER/PR, HER2, or triple-negative), which guides treatment.', 'Presents as a hard, irregular, painless lump, skin dimpling or nipple change; screening finds many before a lump is felt.', 'Treated with surgery (breast-conserving or mastectomy) plus radiotherapy, hormone therapy, chemotherapy and/or anti-HER2 drugs.', 'BRCA1/2 mutations greatly raise lifetime risk.'],
        g: ['Starts in the TDLU, often from DCIS, then breaks through the basement membrane into the fat.', 'Spreads by lymphatics to armpit (and internal mammary) nodes, and by blood to bone, lung, liver and brain.', 'Lobular cancer (about 10–15%) spreads in single files and can reach unusual sites (peritoneum, ovaries, gut).'],
        ss: 'The most common cancer in women.', sk: ['A new hard lump, dimple or nipple change should be checked quickly.', 'Many types respond to hormone or targeted medicines.', 'Found early, most women are cured.'],
        sg: ['It grows out of a milk duct into the fat, then can spread to armpit glands and, later, to bone or lungs.'],
        size: { label: 'AJCC 8 T category by size', cuts: [[2, 'T1 (2 cm or smaller).'], [5, 'T2 (over 2 up to 5 cm).'], [99, 'T3 (over 5 cm).']] },
        src: [['American Cancer Society: breast cancer stages', AC + 'breast-cancer/understanding-a-breast-cancer-diagnosis/stages-of-breast-cancer.html']],
      },
    },
  },
};

// ======================================================================================
// DIGESTIVE SYSTEM
// ======================================================================================
const OES = [[0, 12, -0.5], [0, 6, -0.8], [0.3, 0, -0.7], [0.8, -6, -0.2], [1.3, -10.5, 0.3], [1.9, -12.2, 0.6]];
ATLAS.oesophagus = {
  label: 'Food pipe (oesophagus)', theme: ['#b0605a', '#f9e5e2'], axis: 'axial', view: [1, 0.2, 0.7],
  blurb: 'The muscular tube that carries food from the throat to the stomach.',
  note: 'Oesophagus (about 25 cm) from the neck to the stomach, with trachea, aorta and diaphragm.',
  parts: [
    part('Wall', 'Oesophageal wall', 0xc98c86, 0xb46e68, tube(OES, 1.05, { aspect: 0.8, bump: 0.04, seg: 90 }), { mot: 0.1 }),
    part('Lumen', 'Lumen', 0xf0d6cf, 0xf6e6e0, tube(OES, 0.42, { aspect: 0.7, bump: 0, seg: 90 })),
    part('Stomach', 'Stomach (cardia)', 0xd49a8f, 0xbd7d72, blob([2.6, -13.8, 0.8], [2.6, 2.0, 2.0], { bump: 0.04 })),
    part('Diaphragm', 'Diaphragm (hiatus)', 0xa35a4e, 0x8e4a3f, blob([0.5, -9, 0], [6, 0.45, 5], { bump: 0.02 })),
    part('Trachea', 'Trachea', 0xd9b3ab, 0xc69a92, tube([[0, 12, 1.9], [0, 8, 1.9], [0, 4.5, 1.8]], 0.95, { bump: 0.05 })),
    part('Aorta', 'Descending aorta', 0xc0463b, 0xa33a30, tube([[2.0, 5, -1.6], [1.6, -2, -1.9], [0.6, -9.5, -2.2]], 1.05)),
  ],
  conditions: {
    leiomyoma: { label: 'Leiomyoma', b: 'B', parts: ['Wall'], growth: { kind: 'tumour', seed: [1.15, 2, -0.85], r0: 0.2, r1: 1.1, stretch: [0.8, 1.3, 0.8], blob: 1 } },
    scc: { label: 'Squamous cell carcinoma', b: 'M', parts: ['Wall'], growth: { kind: 'tumour', seed: [0.3, 1, -0.1], r0: 0.2, r1: 1.5, stretch: [1, 1.8, 1], blob: 4 } },
    adeno: { label: 'Adenocarcinoma (lower end)', b: 'M', parts: ['Wall', 'Stomach'], growth: { kind: 'tumour', seed: [1.25, -9.9, 0.7], r0: 0.2, r1: 1.5, stretch: [1, 1.6, 1], blob: 2 } },
  },
  info: {
    parts: {
      Wall: P('Oesophageal wall', 'About 25 cm long. Layers: mucosa, submucosa, muscularis propria and adventitia (no serosa).', ['With no serosa, tumours spread easily into surrounding structures.', 'Normally lined by squamous cells; Barrett’s oesophagus is a glandular change at the lower end.'], 'Your food pipe.', ['Its muscles squeeze food down to the stomach.']),
      Lumen: P('Lumen', 'The inside of the oesophagus.', ['Trouble swallowing solids, then liquids, is the typical symptom of a narrowing tumour.'], 'The inside of the food pipe.', ['Food slides down through it.']),
      Stomach: P('Stomach (cardia)', 'The gastro-oesophageal junction (GOJ) joins the oesophagus to the stomach.', ['GOJ adenocarcinomas are rising in Western countries along with reflux and obesity.'], 'The top of your stomach.', ['Food enters it from the food pipe.']),
      Diaphragm: P('Diaphragm (hiatus)', 'The oesophagus passes through it at about the level of T10.', ['A hiatus hernia promotes reflux, a risk factor for Barrett’s oesophagus.'], 'The breathing muscle the food pipe passes through.', ['Separates chest and belly.']),
      Trachea: P('Trachea', 'Lies in front of the upper oesophagus.', ['Upper and middle oesophageal cancers can invade it.'], 'Your windpipe.', ['Lies just in front of the food pipe.']),
      Aorta: P('Descending aorta', 'Runs alongside the oesophagus in the chest.', ['Invasion of the aorta makes a tumour T4b, usually not removable.'], 'The main artery.', ['Runs next to the food pipe.']),
    },
    conds: {
      leiomyoma: {
        t: 'Oesophageal leiomyoma', s: 'The commonest benign tumour of the oesophagus; arises from the smooth muscle layer.',
        k: ['Usually found by chance as a smooth bulge under normal lining at endoscopy.', 'Endoscopic ultrasound shows a mass in the muscle layer; GIST is the main alternative.', 'Small, symptom-free ones are watched; larger or symptomatic ones are shelled out.'],
        g: ['Grows very slowly inside the muscle wall; cancer change is extremely rare.'],
        ss: 'A slow, harmless lump in the muscle of the food pipe.', sk: ['Not cancer.', 'Often found by chance.'],
        sg: ['It grows very slowly inside the muscle wall.'],
        size: { text: 'Benign: no staging. Symptoms or growth guide removal.' }, src: [ROBBINS],
      },
      scc: {
        t: 'Oesophageal squamous cell carcinoma', s: 'The main type of oesophageal cancer worldwide and in India; usually in the middle third.',
        k: ['Risk factors: tobacco, alcohol, very hot drinks, poor diet, achalasia and caustic injury.', 'Progressive trouble swallowing and weight loss; often advanced when found.', 'Treated with chemoradiotherapy, with or without surgery (oesophagectomy).'],
        g: ['Grows around and along the wall, narrowing it; spreads in the submucosal lymphatics, so skip lesions occur.', 'Spreads early to lymph nodes anywhere from the neck to the abdomen.', 'Invades the trachea, bronchi or aorta, since there is no serosa to hold it back.'],
        ss: 'A cancer of the food pipe lining, common in India.', sk: ['Trouble swallowing that gets worse should be checked.', 'Tobacco, alcohol and very hot drinks raise the risk.'],
        sg: ['It grows around the food pipe, narrowing it, and can spread up and down inside the wall.'],
        size: { text: 'Staged by depth through the wall (AJCC 8 T1–T4), not by size.' },
        src: [['American Cancer Society: esophagus cancer', AC + 'esophagus-cancer.html']],
      },
      adeno: {
        t: 'Oesophageal adenocarcinoma', s: 'Glandular cancer of the lower oesophagus and GOJ, arising from Barrett’s oesophagus.',
        k: ['Risk factors: long-standing reflux, Barrett’s oesophagus, obesity, male sex, smoking.', 'Barrett’s with dysplasia is treated endoscopically to prevent cancer.', 'Treated with chemotherapy or chemoradiotherapy before and after surgery.'],
        g: ['Progresses from Barrett’s metaplasia through low- and high-grade dysplasia to invasive cancer.', 'Spreads to nodes around the stomach and coeliac axis, then the liver.'],
        ss: 'A cancer at the bottom of the food pipe, linked to long-term acid reflux.', sk: ['Long-term heartburn can cause changes (Barrett’s) that can rarely turn into cancer.', 'Trouble swallowing should be checked.'],
        sg: ['Lining changes from acid slowly turn into cancer, which grows through the wall.'],
        size: { text: 'Staged by depth through the wall (AJCC 8 T1–T4), not by size.' },
        src: [['American Cancer Society: esophagus cancer', AC + 'esophagus-cancer.html']],
      },
    },
  },
};

const STOM = [[-1, 8, 0], [2, 6, 0.5], [4, 2, 1], [3.5, -2, 1.5], [0, -4, 2], [-3.5, -3, 2], [-5.5, -1, 1.5]];
const STOM_R = [1.3, 3.2, 4.2, 4.0, 3.0, 1.8, 1.4];
ATLAS.stomach = {
  label: 'Stomach', theme: ['#c0675c', '#fbe5e1'], axis: 'coronal', view: [0.3, 0.2, 1],
  blurb: 'The muscular bag that churns food with acid.',
  note: 'Stomach (about 25 cm along its curve) from the oesophagus to the pylorus and duodenum.',
  parts: [
    part('Wall', 'Stomach wall', 0xd49a8f, 0xbd7d72, tube(STOM, STOM_R, { bump: 0.04, seg: 90, rad: 28 }), { mot: 0.12 }),
    part('Lumen', 'Stomach cavity', 0xf2dcd2, 0xf7e9e3, tube(STOM, STOM_R.map(r => r * 0.8), { bump: 0, seg: 90, rad: 28 })),
    part('Duodenum', 'Duodenum', 0xd49a94, 0xb97c75, tube([[-5.3, -1, 1.5], [-7, -1.5, 0.5], [-7.6, -4, 0]], 1.3)),
    part('Oesophagus', 'Oesophagus', 0xc98c86, 0xb46e68, tube([[-1.6, 12, -0.6], [-1.2, 9.5, -0.2], [-1, 8.2, 0]], 1.0)),
  ],
  conditions: {
    polyp: { label: 'Stomach polyp', b: 'B', parts: ['Wall'], growth: { kind: 'tumour', seed: [7.2, 2, 1], r0: 0.15, r1: 0.6, stretch: [1, 1, 1], drift: [-0.4, 0, 0], blob: 1 } },
    gist: { label: 'GIST', b: 'E', bn: 'Risk depends on size and cell division', parts: ['Wall'], growth: { kind: 'tumour', seed: [7.9, 0.8, 1.2], r0: 0.3, r1: 3.0, stretch: [1, 1, 1], drift: [0.8, 0, 0], blob: 6 } },
    adeno: { label: 'Gastric adenocarcinoma', b: 'M', parts: ['Wall'], growth: { kind: 'tumour', seed: [0, -1.4, 2], r0: 0.2, r1: 2.2, stretch: [1.3, 0.7, 1.2], blob: 3 } },
  },
  info: {
    parts: {
      Wall: P('Stomach wall', 'Cardia, fundus, body, antrum and pylorus; layers are mucosa, submucosa, muscularis propria and serosa.', ['Helicobacter pylori infection causes chronic gastritis, the main cause of stomach cancer.', 'Lymph drains to nodes along both curvatures.'], 'The muscular bag that churns food.', ['Its lining makes acid to digest food.']),
      Lumen: P('Stomach cavity', 'Lined by folds (rugae).', ['Most tumours start in the lining and grow inward or through the wall.'], 'The inside of the stomach.', ['Food is mixed with acid here.']),
      Duodenum: P('Duodenum', 'First part of the small intestine after the pylorus.', ['Tumours in the antrum can block the outlet (gastric outlet obstruction), causing vomiting.'], 'The start of the small intestine.', ['Food goes here after the stomach.']),
      Oesophagus: P('Oesophagus', 'Joins the stomach at the cardia.', ['Tumours of the cardia can extend up into it.'], 'Your food pipe.', ['Brings food down to the stomach.']),
    },
    conds: {
      polyp: {
        t: 'Gastric polyp (fundic gland or hyperplastic)', s: 'Most stomach polyps are benign: fundic gland polyps (often with acid-blocking drugs) and hyperplastic polyps (with H. pylori gastritis).',
        k: ['Usually found by chance at endoscopy.', 'Hyperplastic polyps about 1 cm or larger are removed, because a small fraction contain dysplasia.', 'Adenomatous polyps are less common but are true precancerous lesions and are removed.'],
        g: ['Grows into the stomach on a stalk or broad base; treating H. pylori can make hyperplastic polyps shrink.'],
        ss: 'A small, usually harmless bump on the stomach lining.', sk: ['Most are harmless.', 'Bigger ones are removed during the camera test.'],
        sg: ['It grows slowly into the stomach space.'],
        size: { label: 'Polyp size (benign types)', cuts: [[0.95, 'Under 1 cm: often sampled and watched, depending on the type.'], [99, 'About 1 cm or more: hyperplastic and adenomatous polyps are usually removed.']] },
        src: [ROBBINS],
      },
      gist: {
        t: 'Gastrointestinal stromal tumour (GIST)', s: 'The commonest mesenchymal tumour of the gut; about 60% are in the stomach. Arises from interstitial cells of Cajal, usually with a KIT or PDGFRA mutation.',
        k: ['Behaviour ranges from benign to malignant; risk depends on size, mitotic rate and site.', 'Often found by chance, or because it bleeds from an ulcer on its surface.', 'Treated by surgical removal; imatinib for higher-risk or spread disease.'],
        g: ['Grows from the muscle layer, often outward (exophytic), so it can get large before causing symptoms.', 'Spreads to the liver and peritoneum, rarely to lymph nodes.'],
        ss: 'A tumour of the stomach wall muscle cells; some are harmless, some cancerous.', sk: ['Its risk depends on size and how fast its cells divide.', 'Surgery removes it; a tablet (imatinib) helps high-risk ones.'],
        sg: ['It grows out from the stomach wall, often like a ball on the outside.'],
        size: { label: 'Gastric GIST risk by size, with 5 or fewer mitoses per 50 HPF (Miettinen)', cuts: [[2, '2 cm or less: no recorded risk of progression.'], [5, 'Over 2 up to 5 cm: very low risk (about 2%).'], [10, 'Over 5 up to 10 cm: low risk (about 4%).'], [99, 'Over 10 cm: moderate risk (about 10–12%). A higher mitotic rate raises risk sharply at any size over 2 cm.']] },
        src: [['Miettinen & Lasota GIST risk table', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3201062/table/tab2'], ['American Cancer Society: GIST', AC + 'gastrointestinal-stromal-tumor.html']],
      },
      adeno: {
        t: 'Gastric adenocarcinoma', s: 'Over 90% of stomach cancers; common in East Asia, and in India highest in the north-east.',
        k: ['Main cause is chronic H. pylori infection; also smoked or salty food, smoking and family history (CDH1).', 'Lauren types: intestinal (via gastritis, atrophy, metaplasia and dysplasia) and diffuse (signet ring cells, “leather bottle” stomach).', 'Symptoms come late: indigestion, weight loss, anaemia, vomiting.', 'Treated with chemotherapy before and after gastrectomy with lymph node dissection.'],
        g: ['Grows through the layers of the wall; the diffuse type spreads widely under the lining, stiffening the stomach.', 'Spreads to nodes along the curvatures, to the liver through the portal vein, and across the peritoneum (ovaries: Krukenberg tumour; navel: Sister Mary Joseph nodule; left neck: Virchow’s node).'],
        ss: 'A cancer of the stomach lining, often linked to a common germ (H. pylori).', sk: ['Treating H. pylori lowers the risk.', 'Ongoing indigestion with weight loss or vomiting should be checked.'],
        sg: ['It grows through the stomach wall and can spread to the liver and the lining of the belly.'],
        size: { text: 'Staged by depth through the wall (AJCC 8 T1–T4) and the number of involved nodes, not by size.' },
        src: [['American Cancer Society: stomach cancer', AC + 'stomach-cancer.html']],
      },
    },
  },
};

const ILEUM = [[-6, 4, 0], [-2, 5, 1], [2, 4, 0], [4.5, 1.5, 1], [1, 0, 2], [-3.5, -0.5, 1], [-5, -3.5, 0], [-1, -5, 1], [3, -4, 0], [5.5, -6, 1]];
ATLAS.smallbowel = {
  label: 'Small intestine', theme: ['#c97a6c', '#fbe9e3'], axis: 'coronal', view: [0.2, 0.25, 1],
  blurb: 'The long, coiled tube that absorbs most of your food.',
  note: 'A few loops of ileum (about 15 cm across) with the mesentery, its lymph nodes and blood vessels.',
  parts: [
    part('Wall', 'Small intestine wall', 0xd8a19b, 0xc2857e, tube(ILEUM, 1.3, { bump: 0.05, seg: 120 }), { mot: 0.1 }),
    part('Lumen', 'Lumen', 0xf3dcd4, 0xf8ebe6, tube(ILEUM, 0.92, { bump: 0, seg: 120 })),
    part('Mesentery', 'Mesentery', 0xeed58f, 0xe2c26a, blob([0, -0.5, -2.2], [5.6, 5.4, 0.6], { bump: 0.04 }), { mot: 0.1 }),
    part('Nodes', 'Mesenteric lymph nodes', 0xcf9fb0, 0xbb879a, [[0, -2, -2.2], [2.5, 1, -2.3], [-2.5, 1.5, -2.2], [3, -1.5, -2.2]].map((a, i) => blob(a, [0.5, 0.4, 0.35], { ph: i, bump: 0.05 }))),
    part('Vessels', 'Superior mesenteric vessels', 0xb8322a, 0x9c271f, [tube([[0, 7, -2.6], [0, 2, -2.4], [0, -4, -2.4]], 0.4), tube([[0.7, 7, -2.7], [0.7, 2, -2.5], [0.7, -4, -2.5]], 0.45)]),
  ],
  conditions: {
    lipoma: { label: 'Lipoma', b: 'B', parts: ['Wall'], growth: { kind: 'tumour', seed: [4.5, 1.5, 2.05], r0: 0.2, r1: 0.95, stretch: [1, 1, 1], drift: [0, 0, -0.35], blob: 1 } },
    net: { label: 'Neuroendocrine tumour (ileum)', b: 'M', bn: 'Malignant, usually slow-growing', parts: ['Wall', 'Mesentery', 'Nodes'], growth: { kind: 'multi', seeds: [[-1, -5, 2.0], [0, -2, -2.1], [3, -1.5, -2.1]], r0: 0.1, r1: [0.75, 1.7, 0.9] } },
  },
  info: {
    parts: {
      Wall: P('Small intestine wall', 'About 6 m long (duodenum, jejunum, ileum); villi give a huge absorbing surface.', ['Despite its length, it has only about 3% of gut cancers.'], 'Your long, coiled intestine.', ['Absorbs most of the food you eat.']),
      Lumen: P('Lumen', 'The inside of the bowel.', ['Lipomas and polyps can act as a lead point for intussusception (telescoping).'], 'The inside of the intestine.', ['Food moves through it.']),
      Mesentery: P('Mesentery', 'Fan-shaped fold carrying the blood vessels, lymphatics and nodes of the small bowel.', ['Neuroendocrine tumour deposits here trigger dense scarring that kinks the bowel and vessels.'], 'The fatty sheet holding the intestine in place.', ['Carries its blood supply.']),
      Nodes: P('Mesenteric lymph nodes', 'Drain the small bowel.', ['In small bowel NET the node mass is often bigger than the primary tumour.'], 'Glands in the fatty sheet.', ['They filter fluid from the gut.']),
      Vessels: P('Superior mesenteric vessels', 'Supply and drain the small bowel; venous blood goes to the liver through the portal vein.', ['That is why gut tumours often spread to the liver first.'], 'The blood vessels of the intestine.', ['Their blood goes to the liver next.']),
    },
    conds: {
      lipoma: {
        t: 'Small bowel lipoma', s: 'Benign fatty tumour in the submucosa; one of the commoner benign small bowel tumours.',
        k: ['Usually causes no symptoms; large ones can bleed or lead to intussusception.', 'Fat density on CT makes the diagnosis.'],
        g: ['Grows slowly into the bowel as a soft, smooth bulge.'],
        ss: 'A soft, harmless lump of fat in the intestine wall.', sk: ['Not cancer.', 'Big ones can rarely cause a blockage.'],
        sg: ['It grows slowly into the inside of the intestine.'],
        size: { text: 'Benign: no staging; removed only if it causes symptoms.' }, src: [ROBBINS],
      },
      net: {
        t: 'Small bowel neuroendocrine tumour (ileum)', s: 'One of the commonest small bowel cancers; usually slow-growing (grade 1–2) and most often in the last part of the ileum.',
        k: ['Often found late, because the symptoms (cramps, blockage) are vague.', 'Carcinoid syndrome (flushing, diarrhoea, wheeze, right heart valve disease) usually means liver metastases.', 'Diagnosed with CT, somatostatin-receptor PET (Ga-68 DOTATATE) and urine 5-HIAA.', 'Treated by surgery including the mesenteric nodes; somatostatin analogues for spread disease.'],
        g: ['The primary is often small and can be multiple, but it spreads early to mesenteric nodes, forming a bigger, scarred mass.', 'It then spreads to the liver; serotonin reaching the general circulation causes carcinoid syndrome.'],
        ss: 'A usually slow cancer of hormone-making cells in the intestine.', sk: ['It can make hormones that cause flushing and diarrhoea.', 'Many people live for years with it.'],
        sg: ['It stays small in the gut but spreads to nearby glands, then the liver.'],
        size: { text: 'AJCC 8 T1 for jejunal and ileal NET means invading only the lamina propria or submucosa and 1 cm or smaller; deeper or larger tumours are T2 or higher.' },
        src: [['American Cancer Society: gastrointestinal carcinoid tumours', AC + 'gastrointestinal-carcinoid-tumor.html']],
      },
    },
  },
};

ATLAS.appendix = {
  label: 'Appendix', theme: ['#b9775a', '#f8e8df'], axis: 'axial', view: [0.6, 0.2, 1],
  blurb: 'A small, finger-shaped tube off the start of the large intestine.',
  note: 'Caecum and appendix (appendix about 9 cm) with the end of the ileum, ascending colon and mesoappendix.',
  parts: [
    part('Appendix', 'Appendix', 0xd8a097, 0xc2847b, tube([[1.1, -2.6, -0.5], [2, -5, -0.8], [3, -8, -0.5], [3.6, -10.2, 0]], 0.42, { rad: 16 })),
    part('AppLumen', 'Appendix lumen', 0xf3dcd4, 0xf8ebe6, tube([[1.0, -2.4, -0.5], [2, -5, -0.8], [3, -8, -0.5], [3.55, -10, 0]], 0.17, { rad: 12, bump: 0 })),
    part('Caecum', 'Caecum', 0xd99a8c, 0xc27d6f, blob([0, 0, 0], [3, 3.2, 2.8], { bump: 0.05 }), { mot: 0.1 }),
    part('Colon', 'Ascending colon', 0xd99a8c, 0xc27d6f, tube([[0.3, 2.2, 0], [0.6, 6, 0.2], [0.8, 10, 0.3]], 2.5, { bump: 0.06 }), { mot: 0.1 }),
    part('Ileum', 'Terminal ileum', 0xd8a19b, 0xc2857e, tube([[8, 1, 0.6], [5, 0.6, 0.5], [2.6, 0.4, 0.4]], 1.15)),
    part('Meso', 'Mesoappendix', 0xeed58f, 0xe2c26a, blob([3.1, -6, -0.9], [1.1, 2.9, 0.3], { rot: [0, 0, 18], bump: 0.04 })),
  ],
  conditions: {
    net: { label: 'Appendix neuroendocrine tumour', b: 'M', bn: 'Low grade; usually cured by surgery', parts: ['Appendix'], growth: { kind: 'tumour', seed: [3.5, -9.7, 0], r0: 0.1, r1: 1.15, stretch: [1, 1, 1], blob: 2 } },
    lamn: { label: 'Mucinous neoplasm (LAMN)', b: 'E', bn: 'Low-grade cells, but can spread mucin', parts: ['Appendix', 'AppLumen'], growth: { kind: 'tumour', seed: [2.5, -6.2, -0.7], r0: 0.3, r1: 1.5, stretch: [0.8, 1.8, 0.8], blob: 1 } },
  },
  info: {
    parts: {
      Appendix: P('Appendix', 'Blind-ending tube about 8–10 cm long, opening into the caecum.', ['Tumours are usually found by chance after appendicectomy (roughly 1 in 100–200 specimens).', 'Lymphoid tissue in its wall is why appendicitis is common in young people.'], 'A small, finger-shaped tube off the large intestine.', ['It has some immune tissue.']),
      AppLumen: P('Appendix lumen', 'Narrow channel continuous with the caecum.', ['A tumour blocking it can cause appendicitis or a mucus-filled swelling (mucocele).'], 'The inside of the appendix.', ['If it gets blocked, appendicitis can follow.']),
      Caecum: P('Caecum', 'First part of the large bowel, in the right lower abdomen.', ['A caecal cancer blocking the appendix opening can show up as appendicitis in older adults.'], 'The start of the large intestine.', ['A pouch in the lower right belly.']),
      Colon: P('Ascending colon', 'Runs up the right side of the abdomen.', ['A right hemicolectomy removes the caecum, ascending colon and their nodes.'], 'The right side of the large intestine.', ['Carries waste upward.']),
      Ileum: P('Terminal ileum', 'Joins the caecum at the ileocaecal valve.', ['Included in a right hemicolectomy.'], 'The end of the small intestine.', ['Empties into the large intestine.']),
      Meso: P('Mesoappendix', 'Fatty fold carrying the appendicular artery and lymphatics.', ['Mesoappendix invasion over 3 mm is a risk feature for appendiceal NET.'], 'The fatty strip holding the appendix.', ['Carries its blood vessels.']),
    },
    conds: {
      net: {
        t: 'Appendiceal neuroendocrine tumour', s: 'The commonest appendix tumour; usually small, at the tip and found by chance, with an excellent outlook.',
        k: ['Typically found in younger adults (and children) after surgery for appendicitis.', 'Size is the main guide: 1 cm or less is cured by appendicectomy.', 'Over 2 cm carries a real risk of node spread, so a right hemicolectomy is advised.', '1–2 cm: depends on margins, grade, mesoappendix invasion and vessel invasion.'],
        g: ['Grows in the wall, mostly at the tip; larger tumours invade the mesoappendix and spread to nodes, rarely to the liver.'],
        ss: 'A small, slow tumour of hormone-making cells in the appendix.', sk: ['Usually found by chance after the appendix is removed.', 'Small ones are cured by that operation.'],
        sg: ['It grows slowly at the tip; only bigger ones spread to nearby glands.'],
        size: { label: 'Appendiceal NET size (ENETS 2023, NCCN)', cuts: [[1, '1 cm or less: appendicectomy alone is curative.'], [2, 'Over 1 up to 2 cm: appendicectomy is usually enough; right hemicolectomy only with risk features.'], [99, 'Over 2 cm: right hemicolectomy with lymph nodes is recommended.']] },
        src: [['ENETS 2023 guidance paper for appendiceal NET', 'https://pubmed.ncbi.nlm.nih.gov/37682701/'], ['Hemicolectomy vs appendicectomy for 1–2 cm appendiceal NET (Lancet Oncol 2023)', 'https://pubmed.ncbi.nlm.nih.gov/36640790/']],
      },
      lamn: {
        t: 'Low-grade appendiceal mucinous neoplasm (LAMN)', s: 'A mucus-producing tumour that swells the appendix (a mucocele); its cells look low grade, but it can spread mucin into the abdomen.',
        k: ['May show up as appendicitis, a right lower abdominal mass, or by chance on CT.', 'Removed intact; rupture can seed the peritoneum.', 'Mucin and cells spread in the abdomen cause pseudomyxoma peritonei, treated with cytoreductive surgery and heated chemotherapy (HIPEC).'],
        g: ['Grows along the lining, pushing mucin into the wall and sometimes through it.', 'It does not invade destructively, but escaped mucin with cells can coat the peritoneum.'],
        ss: 'A slow tumour that fills the appendix with jelly-like mucus.', sk: ['Its cells are low grade, but if it bursts the jelly can spread in the belly.', 'Surgeons remove it carefully without bursting it.'],
        sg: ['It fills and stretches the appendix like a sausage.'],
        size: { text: 'Staged by depth (Tis(LAMN) when confined within the muscle wall) and peritoneal spread (AJCC 8), not by size.' },
        src: [['PSOGI consensus on appendiceal mucinous neoplasms (Am J Surg Pathol 2016)', '']],
      },
    },
  },
};

const COLON = [[-6, -6, 0], [-7, 0, 0], [-6.5, 6, 0.5], [-3, 7, 2], [0, 6.5, 2.5], [3, 7, 2], [6.5, 6.5, 0.5], [7, 0, 0], [6.5, -6, 0], [4, -8, 1], [1.5, -7, 1.5], [0, -9, -0.5], [0, -13, -1.5]];
const COLON_R = [2.6, 2.4, 2.3, 2.1, 2.0, 2.0, 2.0, 1.9, 1.8, 1.6, 1.6, 1.9, 2.2];
ATLAS.colon = {
  label: 'Colon and rectum', theme: ['#b86a55', '#f8e6de'], axis: 'coronal', view: [0.2, 0.15, 1],
  blurb: 'The large intestine, which absorbs water and forms stool.',
  note: 'Colon and rectum (about 1.5 m, drawn as a frame around the abdomen).',
  parts: [
    part('Wall', 'Colon wall', 0xd99a8c, 0xc27d6f, tube(COLON, COLON_R, { bump: 0.07, seg: 140, t1: 0.88 }), { mot: 0.1 }),
    part('Rectum', 'Rectum', 0xcf8d80, 0xb87265, tube(COLON, COLON_R, { bump: 0.05, seg: 140, t0: 0.86 }), { mot: 0.1 }),
    part('Lumen', 'Lumen', 0xf2dcd2, 0xf7e9e3, tube(COLON, COLON_R.map(r => r * 0.8), { bump: 0, seg: 140 })),
  ],
  conditions: {
    polyp: { label: 'Adenomatous polyp', b: 'B', bn: 'Benign, but can turn into cancer', parts: ['Wall'], growth: { kind: 'tumour', seed: [4, -6.8, 1], r0: 0.1, r1: 0.75, stretch: [1, 1, 1], blob: 1 } },
    crc: { label: 'Colorectal cancer', b: 'M', parts: ['Wall'], growth: { kind: 'tumour', seed: [1.5, -7, 1.5], r0: 0.2, r1: 2.1, stretch: [1.1, 1.1, 1.1], blob: 5 } },
  },
  info: {
    parts: {
      Wall: P('Colon wall', 'About 1.5 m: caecum, ascending, transverse, descending and sigmoid colon.', ['Right-sided cancers often bleed silently (anaemia); left-sided ones narrow the bowel (change in habit, blockage).'], 'Your large intestine.', ['Absorbs water and forms stool.']),
      Rectum: P('Rectum', 'The last 12–15 cm of the large bowel.', ['Rectal cancer often gets radiotherapy before surgery; total mesorectal excision removes its lymph nodes.'], 'The last part of the large intestine.', ['Stores stool before you go to the toilet.']),
      Lumen: P('Lumen', 'The inside of the bowel.', ['Polyps and cancers grow into it; colonoscopy looks along it.'], 'The inside of the large intestine.', ['Stool moves through it.']),
    },
    conds: {
      polyp: {
        t: 'Adenomatous polyp (adenoma)', s: 'Benign but precancerous growth of the colon lining; the starting point of most colorectal cancers.',
        k: ['Very common after 50; usually no symptoms.', 'Found and removed at colonoscopy, which prevents cancer.', '“Advanced” adenomas (10 mm or more, villous features or high-grade dysplasia) need closer follow-up.', 'Serrated polyps are a second route to cancer.'],
        g: ['Follows the adenoma–carcinoma sequence (APC, then KRAS, then TP53 changes), usually over 10 years or more.'],
        ss: 'A small growth on the lining of the large intestine.', sk: ['Not cancer, but some can turn into cancer over many years.', 'Removing them during a colonoscopy prevents bowel cancer.'],
        sg: ['It slowly grows bigger, and over about 10 years a few can change into cancer.'],
        size: { label: 'Adenoma size', cuts: [[0.95, 'Under 10 mm: lower risk; removed at colonoscopy.'], [99, '10 mm or more: an “advanced adenoma” with higher cancer risk; closer follow-up after removal.']] },
        src: [['American Cancer Society: colorectal cancer', AC + 'colon-rectal-cancer.html']],
      },
      crc: {
        t: 'Colorectal adenocarcinoma', s: 'One of the commonest cancers worldwide, and rising in younger adults.',
        k: ['Risk factors: age, family history, Lynch syndrome and FAP, inflammatory bowel disease, red and processed meat, obesity, smoking.', 'Symptoms: blood in stool, change in bowel habit, iron-deficiency anaemia, weight loss.', 'Screening (FIT stool test or colonoscopy) finds cancers early and removes polyps.', 'Treated with surgery, chemotherapy for node-positive disease; MSI-high tumours respond to immunotherapy.'],
        g: ['Grows from a polyp through the wall layers; left-sided tumours often encircle the bowel (an “apple core”).', 'Spreads by lymphatics to mesenteric nodes and through the portal vein to the liver (the commonest site), then the lungs; low rectal cancer can go to the lungs directly.'],
        ss: 'A cancer of the large intestine, usually starting from a polyp.', sk: ['Blood in the stool or a change in bowel habits should be checked.', 'Screening tests can find it early or prevent it.', 'Found early, it is usually curable.'],
        sg: ['It grows through the bowel wall, then to nearby glands and the liver.'],
        size: { text: 'Staged by depth through the wall (AJCC 8 T1–T4) and the number of involved nodes, not by size.' },
        src: [['American Cancer Society: colorectal cancer', AC + 'colon-rectal-cancer.html']],
      },
    },
  },
};

ATLAS.anus = {
  label: 'Anus', theme: ['#a86a5a', '#f6e6e0'], axis: 'axial', view: [0.6, 0.15, 1],
  blurb: 'The last few centimetres of the gut, with the muscles that control it.',
  note: 'Anal canal (about 4 cm) with internal and external sphincters, lower rectum, pelvic floor and skin.',
  parts: [
    part('External', 'External anal sphincter', 0xb4574f, 0x9c4840, tube([[0, 0.5, 0], [0, -2, 0], [0, -4.2, 0]], 2.3, { bump: 0.03 })),
    part('Internal', 'Internal anal sphincter', 0xc77a6c, 0xb06456, tube([[0, 0.6, 0], [0, -1.6, 0], [0, -3.6, 0]], 1.7, { bump: 0.02 })),
    part('Mucosa', 'Anal canal lining', 0xd99a90, 0xc27f75, tube([[0, 2, 0], [0, -1, 0], [0, -4.4, 0]], 1.15, { bump: 0.05 })),
    part('Lumen', 'Lumen', 0xf2dcd2, 0xf7e9e3, tube([[0, 2.1, 0], [0, -1, 0], [0, -4.5, 0]], 0.4, { bump: 0 })),
    part('Rectum', 'Lower rectum', 0xcf8d80, 0xb87265, tube([[0, 0.8, 0], [0, 3.5, -0.3], [0, 6.5, -0.8]], [2.0, 2.6], { bump: 0.05 })),
    part('Levator', 'Pelvic floor (levator ani)', 0xa85a4f, 0x924a40, blob([0, 0.9, 0], [5, 0.55, 4], { bump: 0.02 })),
    part('Skin', 'Perianal skin', 0xe4b9a0, 0xd5a185, blob([0, -4.5, 0], [4, 0.35, 4], { bump: 0.02 })),
  ],
  conditions: {
    condyloma: { label: 'Anal warts', b: 'B', parts: ['Mucosa', 'Skin'], growth: { kind: 'tumour', seed: [1.0, -4.1, 0.6], r0: 0.1, r1: 0.55, stretch: [1, 0.8, 1], blob: 6 } },
    scc: { label: 'Anal squamous cell carcinoma', b: 'M', parts: ['Mucosa'], growth: { kind: 'tumour', seed: [0.9, -2, 0.5], r0: 0.2, r1: 2.1, stretch: [1, 1.1, 1], blob: 4 } },
  },
  info: {
    parts: {
      External: P('External anal sphincter', 'Voluntary muscle ring.', ['Chemoradiotherapy treats anal cancer while keeping the sphincter working in most patients.'], 'The outer muscle ring you can squeeze.', ['Keeps you continent.']),
      Internal: P('Internal anal sphincter', 'Smooth muscle that keeps the canal closed at rest.', ['Invaded by deeper tumours.'], 'The inner muscle ring.', ['Works automatically.']),
      Mucosa: P('Anal canal lining', 'About 3–4 cm long; the transformation zone is where rectal glandular lining meets squamous skin.', ['HPV-driven cancer starts in the transformation zone, as in the cervix.'], 'The lining of the back passage.', ['Where most anal cancers start.']),
      Lumen: P('Lumen', 'The inside of the canal.', ['Tumours can narrow it and bleed.'], 'The opening of the back passage.', ['Stool passes out through it.']),
      Rectum: P('Lower rectum', 'Sits above the anal canal.', ['Lymph from above the dentate line drains to pelvic nodes.'], 'The end of the large intestine.', ['Stores stool.']),
      Levator: P('Pelvic floor (levator ani)', 'Muscular sling supporting the pelvic organs.', ['Invasion of it affects surgery planning.'], 'The muscles at the bottom of your pelvis.', ['Hold up the organs above.']),
      Skin: P('Perianal skin', 'Skin around the anal opening.', ['Lymph from below the dentate line drains to the groin (inguinal) nodes.'], 'The skin around the back passage.', ['Warts can grow here.']),
    },
    conds: {
      condyloma: {
        t: 'Anal warts (condylomata acuminata)', s: 'Benign growths caused by low-risk HPV, mainly types 6 and 11.',
        k: ['A common sexually transmitted infection.', 'Treated with creams, freezing or removal; often recur.', 'HPV vaccination prevents most.'],
        g: ['Grow as cauliflower-like clusters on the skin and canal lining; they do not invade.'],
        ss: 'Harmless warts caused by a virus.', sk: ['Not cancer.', 'Treatable, though they can come back.', 'The HPV vaccine helps prevent them.'],
        sg: ['They grow as small bumpy clusters on the surface.'],
        size: { text: 'Benign: no staging.' }, src: [ROBBINS],
      },
      scc: {
        t: 'Anal squamous cell carcinoma', s: 'About 95% are HPV-related (mainly HPV-16); higher risk with HIV, other HPV cancers and weakened immunity.',
        k: ['Bleeding, pain or a lump, often mistaken for piles.', 'First treatment is chemoradiotherapy (Nigro regimen), not surgery; it cures most patients and keeps the sphincter.', 'Surgery (abdominoperineal resection) is kept for disease that persists or comes back.'],
        g: ['Grows from the transformation zone through the sphincters.', 'Spreads to perirectal and pelvic nodes (above the dentate line) or groin nodes (below it); distant spread is uncommon.'],
        ss: 'A cancer of the back passage, usually caused by HPV.', sk: ['Bleeding or a lump there should be checked, not assumed to be piles.', 'Most people are cured with radiation and chemotherapy, without losing bowel control.'],
        sg: ['It grows through the muscle ring and can spread to glands in the groin or pelvis.'],
        size: { label: 'AJCC 8 T category (anal canal)', cuts: [[2, 'T1 (2 cm or smaller).'], [5, 'T2 (over 2 up to 5 cm).'], [99, 'T3 (over 5 cm).']] },
        src: [['NCI PDQ: Anal cancer treatment', 'https://www.cancer.gov/types/anal/hp/anal-treatment-pdq']],
      },
    },
  },
};

const CBD = [[0.4, 7, 0], [0.6, 3.6, 0.1], [0.8, 0, 0.2], [1.2, -4, 0.4], [1.6, -6.4, 0.6]];
ATLAS.gallbladder = {
  label: 'Gallbladder and bile ducts', theme: ['#7d9a3c', '#eef4df'], axis: 'axial', view: [0.4, 0.3, 1],
  blurb: 'Store and carry bile, which the liver makes to help digest fat.',
  note: 'Gallbladder (about 9 cm) with the cystic duct, hepatic ducts, common bile duct, liver underside and duodenum.',
  parts: [
    part('GBwall', 'Gallbladder wall', 0x9fb34a, 0x86993a, blob([-2, -1, 1.5], [1.8, 4, 1.8], { taper: 0.5, rot: [0, 0, 25], bump: 0.02 })),
    part('Bile', 'Bile (inside the gallbladder)', 0xd6d98a, 0xe2e4a8, blob([-2, -1, 1.5], [1.45, 3.4, 1.45], { taper: 0.5, rot: [0, 0, 25], bump: 0 })),
    part('Cystic', 'Cystic duct', 0x9fb34a, 0x86993a, tube([[-0.9, 2.5, 1.2], [0, 3.2, 0.6], [0.6, 3.6, 0.15]], 0.24, { rad: 12 })),
    part('CBD', 'Common hepatic and common bile duct', 0x9fb34a, 0x86993a, tube(CBD, 0.34, { rad: 14 })),
    part('HepDucts', 'Right and left hepatic ducts', 0x9fb34a, 0x86993a, [tube([[-2.5, 8.5, -0.5], [-0.6, 7.5, -0.2], [0.4, 7, 0]], 0.3, { rad: 12 }), tube([[3.5, 8.5, 0], [1.5, 7.5, 0], [0.4, 7, 0]], 0.3, { rad: 12 })]),
    part('Liver', 'Liver (underside)', 0x8e3b33, 0x7a2f28, blob([0, 10.5, -1], [9, 3.2, 6], { bump: 0.03, flat: 0.8 }), { mot: 0.12 }),
    part('Duodenum', 'Duodenum', 0xd49a94, 0xb97c75, tube([[-2.5, -6, 2.2], [1.5, -7, 1], [4.5, -6, 0]], 1.3)),
  ],
  conditions: {
    polyp: { label: 'Gallbladder polyp', b: 'B', parts: ['GBwall'], growth: { kind: 'tumour', seed: [-2.2, -1.6, 3.0], r0: 0.1, r1: 0.6, stretch: [1, 1, 1], drift: [0, 0, -0.3], blob: 1 } },
    gbc: { label: 'Gallbladder cancer', b: 'M', parts: ['GBwall', 'Liver'], growth: { kind: 'tumour', seed: [-2.4, -3.4, 1.8], r0: 0.2, r1: 2.0, stretch: [1, 1, 1], drift: [0, 0.8, -0.8], blob: 3 } },
    cholangio: { label: 'Bile duct cancer (Klatskin)', b: 'M', parts: ['HepDucts', 'CBD'], growth: { kind: 'tumour', seed: [0.4, 7, 0], r0: 0.15, r1: 1.2, stretch: [1.3, 0.8, 0.8], blob: 4 } },
  },
  info: {
    parts: {
      GBwall: P('Gallbladder wall', 'Thin (about 1–3 mm) with no submucosa; stores and concentrates bile.', ['The thin wall lets cancer reach the liver early.', 'Chronic inflammation from gallstones is the main risk factor for cancer.'], 'The gallbladder, a small bag under the liver.', ['Stores bile to help digest fat.']),
      Bile: P('Bile (gallbladder lumen)', 'Concentrated bile.', ['Polyps and stones sit in here.'], 'The bile inside.', ['A green-yellow liquid made by the liver.']),
      Cystic: P('Cystic duct', 'Connects the gallbladder to the bile duct; has spiral folds (valves of Heister).', ['A stone or tumour here stops the gallbladder emptying.'], 'The small tube from the gallbladder.', ['Joins the main bile tube.']),
      CBD: P('Common hepatic and common bile duct', 'Carries bile from the liver to the duodenum.', ['Blockage causes painless jaundice, dark urine and pale stools.'], 'The main bile tube.', ['Takes bile to the intestine.']),
      HepDucts: P('Right and left hepatic ducts', 'Join at the hilum (the hepatic duct confluence).', ['Perihilar cholangiocarcinoma (Klatskin tumour) arises at this junction; Bismuth–Corlette types describe its extent.'], 'The bile tubes coming out of the liver.', ['Join into one main tube.']),
      Liver: P('Liver (underside)', 'The gallbladder lies in a hollow on its underside (segments IVb and V).', ['Gallbladder cancer invades these segments directly.'], 'The bottom of your liver.', ['The gallbladder sits against it.']),
      Duodenum: P('Duodenum', 'Bile enters it at the ampulla.', ['Tumours at the ampulla also cause jaundice.'], 'The start of the small intestine.', ['Bile mixes with food here.']),
    },
    conds: {
      polyp: {
        t: 'Gallbladder polyp', s: 'Most “polyps” seen on ultrasound are benign cholesterol polyps (pseudopolyps); true adenomas are rare.',
        k: ['Common on ultrasound and usually cause no symptoms.', 'Size is the main risk guide: 10 mm or more means removing the gallbladder is advised.', '6–9 mm with risk factors (age over 60, primary sclerosing cholangitis, Asian ethnicity, a broad-based shape) also leans toward surgery.'],
        g: ['Cholesterol polyps barely grow; adenomas can slowly enlarge and, rarely, become cancer.'],
        ss: 'A small bump inside the gallbladder, usually harmless.', sk: ['Most are just cholesterol deposits.', 'Bigger ones (1 cm or more) are usually removed with the gallbladder.'],
        sg: ['Most stay small; doctors check with ultrasound to see if they grow.'],
        size: { label: 'Gallbladder polyp size (ESGAR/EAES/ESGE 2022)', cuts: [[0.5, '5 mm or less, no risk factors: no follow-up needed.'], [0.94, '6–9 mm: ultrasound follow-up, or surgery if risk factors are present.'], [99, '10 mm or more: removing the gallbladder is recommended.']] },
        src: [['Updated European gallbladder polyp guidelines (Eur Radiol 2022)', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9038818/']],
      },
      gbc: {
        t: 'Gallbladder carcinoma', s: 'The commonest biliary tract cancer; very common in north and north-east India (the Gangetic belt) and more frequent in women.',
        k: ['Strongly linked to gallstones and chronic inflammation (porcelain gallbladder), and to polyps 10 mm or more.', 'Early disease is often found by chance after gallbladder removal; symptomatic disease is usually advanced (jaundice, mass, weight loss).', 'Treated by extended cholecystectomy (with liver segments and nodes) if removable; otherwise chemotherapy.'],
        g: ['Invades the liver bed directly through the thin wall.', 'Spreads to nodes along the cystic and bile ducts, to the peritoneum and to the liver.'],
        ss: 'A cancer of the gallbladder, common in parts of north India.', sk: ['Long-standing gallstones raise the risk.', 'It often causes no symptoms until it is advanced.'],
        sg: ['It grows through the thin wall straight into the liver.'],
        size: { text: 'Staged by depth and liver or organ invasion (AJCC 8 T1–T4), not by size.' },
        src: [['American Cancer Society: gallbladder cancer', AC + 'gallbladder-cancer.html']],
      },
      cholangio: {
        t: 'Perihilar cholangiocarcinoma (Klatskin tumour)', s: 'Cancer of the bile duct lining where the right and left hepatic ducts join; the commonest site of cholangiocarcinoma.',
        k: ['Risk factors: primary sclerosing cholangitis, choledochal cysts, liver flukes (in South-East Asia), stones inside the liver.', 'Presents with painless jaundice and itching.', 'CA 19-9 and MRCP help diagnosis; brushings or biopsy confirm it.', 'Surgery (liver resection with the bile duct) offers the only cure; otherwise stents and chemotherapy (gemcitabine–cisplatin with immunotherapy).'],
        g: ['Grows along the duct wall, extending up into the hepatic ducts further than scans suggest.', 'Invades the portal vein and hepatic artery, and spreads along nerves and to hilar nodes.'],
        ss: 'A cancer of the bile ducts where they leave the liver.', sk: ['It blocks bile, turning the skin and eyes yellow.', 'Surgery can cure it if found early enough.'],
        sg: ['It creeps along the bile ducts and their nearby blood vessels.'],
        size: { text: 'Perihilar tumours are staged by extent along the ducts and vessels (Bismuth–Corlette, AJCC 8), not by size. Intrahepatic cholangiocarcinoma is T1a at 5 cm or less and T1b over 5 cm.' },
        src: [['American Cancer Society: bile duct cancer', AC + 'bile-duct-cancer.html']],
      },
    },
  },
};

// ======================================================================================
// URINARY SYSTEM
// ======================================================================================
const URET = [[0.2, 8, 0], [0.8, 4, 0.2], [1.2, 0, 0.6], [1.0, -4, 0.8], [0.2, -8, 1.2], [-0.8, -10, 1.8]];
ATLAS.ureter = {
  label: 'Ureter', theme: ['#b08a3a', '#f7efdc'], axis: 'axial', view: [0.6, 0.2, 1],
  blurb: 'The thin tube carrying urine from the kidney to the bladder.',
  note: 'Ureter (shortened, about 20 cm drawn) from the renal pelvis to the bladder, crossing the iliac vessels.',
  parts: [
    part('Pelvis', 'Renal pelvis', 0xe6d3ab, 0xd8c08c, blob([0.1, 9, 0], [1.6, 1.2, 0.9], { bump: 0.02 })),
    part('Kidney', 'Kidney (lower half)', 0x8f3a33, 0xb9604f, blob([-2.2, 10.5, 0], [3, 4.6, 2], { bump: 0.012 }), { mot: 0.1 }),
    part('Ureter', 'Ureter', 0xd8c193, 0xc5aa75, tube(URET, 0.45, { rad: 16, seg: 80 })),
    part('Lumen', 'Ureter lumen', 0xf5e9b8, 0xf8f0cf, tube(URET, 0.2, { rad: 12, seg: 80, bump: 0 })),
    part('Bladder', 'Bladder', 0xd9a3a0, 0xc28581, blob([-2.6, -12.4, 2.2], [4, 3, 3.4], { bump: 0.03 })),
    part('Vessels', 'Iliac vessels', 0xb8322a, 0x9c271f, tube([[-3.4, -2, -0.6], [1.4, -1.6, 0.2], [4.4, -4, 0.2]], 0.6)),
  ],
  conditions: {
    fep: { label: 'Fibroepithelial polyp', b: 'B', parts: ['Ureter'], growth: { kind: 'tumour', seed: [0.78, 4.3, 0.2], r0: 0.08, r1: 0.33, stretch: [0.55, 2.2, 0.55], blob: 1 } },
    utuc: { label: 'Upper tract urothelial cancer', b: 'M', parts: ['Pelvis', 'Ureter'], growth: { kind: 'tumour', seed: [0.3, 9, 0.2], r0: 0.2, r1: 1.3, stretch: [1, 1, 1], blob: 4 } },
  },
  info: {
    parts: {
      Pelvis: P('Renal pelvis', 'Funnel collecting urine from the calyces; lined by urothelium like the bladder.', ['Upper tract urothelial carcinoma (UTUC) arises here or in the ureter; about 5–10% of urothelial cancers.'], 'The funnel inside the kidney that collects urine.', ['Leads into the ureter.']),
      Kidney: P('Kidney', 'Makes the urine.', ['UTUC is usually treated by removing the kidney, ureter and a cuff of bladder (nephroureterectomy).'], 'Your kidney.', ['Filters your blood.']),
      Ureter: P('Ureter', '25–30 cm muscular tube; narrowest at the kidney outlet, the pelvic brim and the bladder entry.', ['A filling defect on imaging can be a stone, clot, polyp or cancer.'], 'The tube from kidney to bladder.', ['Squeezes urine down in waves.']),
      Lumen: P('Ureter lumen', 'The urine channel.', ['Blockage causes the kidney to swell (hydronephrosis).'], 'The inside of the tube.', ['Urine flows through it.']),
      Bladder: P('Bladder', 'Where the ureter ends.', ['People with UTUC need regular bladder checks: about 22–47% develop bladder tumours later (EAU).'], 'The bladder.', ['Stores urine.']),
      Vessels: P('Iliac vessels', 'The ureter crosses them at the pelvic brim.', ['A classic place for stones to stick.'], 'Big blood vessels to the legs.', ['The ureter passes over them.']),
    },
    conds: {
      fep: {
        t: 'Fibroepithelial polyp of the ureter', s: 'The commonest benign ureteric tumour: a long, finger-like polyp of fibrous tissue covered by urothelium.',
        k: ['Usually in young adults, often near the kidney outlet.', 'Causes blood in the urine or blockage with flank pain.', 'Removed through a ureteroscope.'],
        g: ['Grows long and worm-like along the ureter, rather than wide.'],
        ss: 'A harmless finger-like growth inside the tube from kidney to bladder.', sk: ['Not cancer.', 'It can block urine or cause blood in it.'],
        sg: ['It grows long and thin, like a worm, inside the tube.'],
        size: { text: 'Benign: no staging.' }, src: [ROBBINS],
      },
      utuc: {
        t: 'Upper tract urothelial carcinoma', s: 'Urothelial cancer of the renal pelvis or ureter; about 5–10% of urothelial cancers.',
        k: ['Risk factors: smoking, aristolochic acid (some herbal remedies), Lynch syndrome.', 'Usually shows up as visible blood in the urine.', 'Diagnosed with CT urogram and ureteroscopy with biopsy.', 'High-risk tumours: nephroureterectomy; low-risk ones can be treated with a laser.'],
        g: ['Grows as papillary fronds or a flat invasive tumour; the thin wall allows early invasion.', 'Seeds the lining downstream (bladder recurrences) and spreads to nodes, lungs, liver and bone.'],
        ss: 'A cancer of the lining of the kidney’s drainage system.', sk: ['Blood in the urine should always be checked.', 'Smoking is a major cause.'],
        sg: ['It grows in the lining and can seed new tumours further down, in the bladder.'],
        size: { text: 'Staged by depth (AJCC 8 Ta–T4), not by size; a tumour of 2 cm or more is one high-risk feature (EAU).' },
        src: [['EAU guidelines: upper urinary tract urothelial carcinoma', 'https://uroweb.org/guidelines/upper-urinary-tract-urothelial-cell-carcinoma']],
      },
    },
  },
};

ATLAS.bladder = {
  label: 'Bladder', theme: ['#c0736a', '#fbe8e4'], axis: 'coronal', view: [0.5, 0.3, 1],
  blurb: 'The stretchy bag that stores urine.',
  note: 'Bladder (about 8 cm across, half full) with the ureters entering at the back and the urethra below.',
  parts: [
    part('Wall', 'Bladder wall', 0xd9a3a0, 0xc28581, blob([0, 0, 0], [4, 3.6, 3.6], { bump: 0.03, flat: 0.9 }), { mot: 0.08 }),
    part('Urine', 'Urine (bladder lumen)', 0xf5e9b8, 0xf8f0cf, blob([0, 0.1, 0], [3.35, 2.95, 2.95], { bump: 0, flat: 0.9 })),
    part('Ureters', 'Ureteric openings and ureters', 0xd8c193, 0xc5aa75, [-1, 1].map(s => tube([[s * 3.2, 4.5, -3.2], [s * 2.4, 1, -3.0], [s * 1.4, -1.6, -2.5]], 0.42))),
    part('Urethra', 'Bladder neck and urethra', 0xd8a7a4, 0xc48e8a, tube([[0, -3.3, 0.5], [0, -5, 0.8], [0, -6.5, 1.1]], 0.45)),
  ],
  conditions: {
    ip: { label: 'Inverted papilloma', b: 'B', parts: ['Wall'], growth: { kind: 'tumour', seed: [0.5, -2.4, -1.2], r0: 0.1, r1: 0.65, stretch: [1, 1, 1], blob: 1 } },
    uc: { label: 'Urothelial (bladder) cancer', b: 'M', parts: ['Wall'], growth: { kind: 'tumour', seed: [-3.15, 0.2, -0.6], r0: 0.2, r1: 1.9, stretch: [1, 1, 1], drift: [0.5, 0, 0], blob: 2 } },
  },
  info: {
    parts: {
      Wall: P('Bladder wall', 'Urothelium, lamina propria, detrusor muscle and surrounding fat.', ['Whether cancer reaches the detrusor muscle (T2) decides between bladder-sparing and radical treatment.'], 'The stretchy bag that stores urine.', ['Holds about 400–600 mL.']),
      Urine: P('Urine (bladder lumen)', 'Stored urine.', ['Urine cytology looks for cancer cells shed into it.'], 'The urine inside.', ['Drains out through the urethra.']),
      Ureters: P('Ureteric openings', 'The ureters enter at the trigone.', ['Tumours near them can block a kidney.'], 'Where urine comes in from the kidneys.', ['One on each side.']),
      Urethra: P('Bladder neck and urethra', 'The outlet.', ['Checked during bladder cancer follow-up.'], 'The tube urine leaves through.', ['Leads outside the body.']),
    },
    conds: {
      ip: {
        t: 'Inverted urothelial papilloma', s: 'Uncommon benign urothelial tumour, usually at the bladder neck or trigone, growing down under the surface rather than outward.',
        k: ['Causes blood in the urine or irritation.', 'Removed by transurethral resection (TURBT); rarely recurs.'],
        g: ['Grows downward in smooth nests under an intact surface (“inverted”).'],
        ss: 'A rare, harmless growth in the bladder lining.', sk: ['Not cancer.', 'Removed with a camera through the urethra.'],
        sg: ['It grows downward under the lining, not outward.'],
        size: { text: 'Benign: no staging.' }, src: [ROBBINS],
      },
      uc: {
        t: 'Urothelial (transitional cell) carcinoma of the bladder', s: 'Over 90% of bladder cancers in most countries; about 3 in 4 have not invaded the muscle when found.',
        k: ['Main risk: smoking; also aromatic amine dyes at work, aristolochic acid, and schistosomiasis (squamous type).', 'Painless visible blood in the urine is the classic sign.', 'Non-muscle-invasive: TURBT plus BCG or chemotherapy into the bladder; often recurs, so regular cystoscopy.', 'Muscle-invasive: chemotherapy then cystectomy, or chemoradiotherapy.'],
        g: ['Low-grade papillary tumours grow into the bladder and recur, but rarely invade.', 'Carcinoma in situ and high-grade tumours invade the lamina propria (T1), then muscle (T2) and fat.', 'Spreads to pelvic nodes, then bone, lung and liver.'],
        ss: 'The most common bladder cancer, strongly linked to smoking.', sk: ['Blood in the urine, even once and painless, should be checked.', 'Most are found before they grow into the bladder muscle.'],
        sg: ['Many grow like little fronds inside the bladder and keep coming back; some grow deeper into the muscle.'],
        size: { text: 'Staged by depth (AJCC 8 Ta, Tis, T1–T4), not by size; tumours over 3 cm and multiple tumours recur more often (EORTC).' },
        src: [['American Cancer Society: bladder cancer', AC + 'bladder-cancer.html'], ['EAU guidelines: non-muscle-invasive bladder cancer', 'https://uroweb.org/guidelines/non-muscle-invasive-bladder-cancer']],
      },
    },
  },
};

ATLAS.urethra = {
  label: 'Urethra', theme: ['#b97a74', '#f9e9e6'], axis: 'axial', view: [1, 0.25, 0.6],
  blurb: 'The tube that carries urine out of the body.',
  note: 'Female urethra (about 4 cm) between the bladder and its opening, with the vagina behind and the pubic bone in front.',
  parts: [
    part('Urethra', 'Urethra', 0xd8a7a4, 0xc48e8a, tube([[0, 1.7, 0.4], [0, -0.5, 0.9], [0, -2.6, 1.4]], 0.5, { rad: 16 })),
    part('Lumen', 'Urethral lumen', 0xf5e9b8, 0xf8f0cf, tube([[0, 1.8, 0.4], [0, -0.5, 0.9], [0, -2.7, 1.4]], 0.16, { rad: 12, bump: 0 })),
    part('Bladder', 'Bladder (base)', 0xd9a3a0, 0xc28581, blob([0, 4.2, 0.2], [3.5, 2.5, 3], { bump: 0.03 })),
    part('Vagina', 'Vagina', 0xd99aa0, 0xc28087, tube([[0, 2, -1.7], [0, -1, -1.3], [0, -3, -0.9]], [1.1, 1.3], { aspect: 0.5 })),
    part('Pubis', 'Pubic symphysis', 0xe3d6b8, 0xd2bf93, blob([0, 0.5, 3.2], [2.5, 1.6, 0.8], { bump: 0.02 })),
  ],
  conditions: {
    caruncle: { label: 'Urethral caruncle', b: 'N', bn: 'Benign; not a true tumour', parts: ['Urethra'], growth: { kind: 'tumour', seed: [0, -2.6, 1.15], r0: 0.1, r1: 0.45, stretch: [1, 1, 1], blob: 1 } },
    carcinoma: { label: 'Urethral carcinoma', b: 'M', parts: ['Urethra'], growth: { kind: 'tumour', seed: [0, -1.6, 1.3], r0: 0.15, r1: 1.25, stretch: [1, 1.1, 1], blob: 4 } },
  },
  info: {
    parts: {
      Urethra: P('Urethra (female)', 'About 4 cm long, from the bladder neck to its opening in front of the vagina.', ['Tumours near the opening drain to groin nodes; deeper ones to pelvic nodes.'], 'The tube that carries urine out.', ['Short in women, long in men.']),
      Lumen: P('Urethral lumen', 'The urine channel.', ['Narrowing causes a weak stream or retention.'], 'The inside of the tube.', ['Urine flows through it.']),
      Bladder: P('Bladder (base)', 'Drains into the urethra at the bladder neck.', ['Deeper urethral cancers can reach the bladder neck.'], 'The bladder.', ['Stores urine.']),
      Vagina: P('Vagina', 'Lies directly behind the urethra.', ['Urethral cancer can invade it.'], 'The vagina.', ['Sits just behind the urethra.']),
      Pubis: P('Pubic symphysis', 'The joint at the front of the pelvis.', ['Advanced tumours can reach it.'], 'The front of the pelvic bone.', ['Protects the organs behind it.']),
    },
    conds: {
      caruncle: {
        t: 'Urethral caruncle', s: 'Common benign fleshy red growth at the back edge of the urethral opening, mainly after menopause.',
        k: ['Linked to low oestrogen; may bleed or be tender.', 'Treated with oestrogen cream; removed and checked under the microscope if it looks unusual.'],
        g: ['A small, inflamed fold of urethral lining that does not invade.'],
        ss: 'A small, red, harmless swelling at the opening of the urethra.', sk: ['Not cancer.', 'Usually treated with a hormone cream.'],
        sg: ['It stays small and does not spread.'],
        size: { text: 'Not a tumour: no staging. A lesion that does not settle should be biopsied.' }, src: [ROBBINS],
      },
      carcinoma: {
        t: 'Primary urethral carcinoma', s: 'A very rare cancer; types include squamous cell, urothelial and adenocarcinoma.',
        k: ['Bleeding, a lump, or trouble passing urine.', 'Linked to chronic irritation, HPV and, in women, urethral diverticula.', 'Treated with surgery and/or chemoradiotherapy, depending on site and stage.'],
        g: ['Tumours near the opening grow locally and spread to groin nodes; deeper ones invade the bladder neck and vagina and spread to pelvic nodes.'],
        ss: 'A rare cancer of the tube that carries urine out.', sk: ['Bleeding or a lump should be checked.', 'Treated with surgery or radiation.'],
        sg: ['It grows along the urethra and into nearby tissues.'],
        size: { text: 'Staged by depth and invasion of nearby organs (AJCC 8), not by size.' },
        src: [['EAU guidelines: primary urethral carcinoma', 'https://uroweb.org/guidelines/primary-urethral-carcinoma']],
      },
    },
  },
};

// ======================================================================================
// REPRODUCTIVE ORGANS (female organs share one pelvis model)
// ======================================================================================
const FEMALE = () => [
  part('Uterus', 'Uterus (myometrium)', 0xd38a86, 0xbd6f6b, blob([0, 2, 0], [2.6, 3.6, 2.0], { taper: -0.3, bump: 0.02 }), { mot: 0.08 }),
  part('Endometrium', 'Endometrium (lining)', 0xe9a7aa, 0xdc8b90, blob([0, 2.5, 0], [1.3, 2.3, 0.45], { taper: -0.45, bump: 0 })),
  part('Cervix', 'Cervix', 0xd99aa0, 0xc28087, blob([0, -2.6, 0.15], [1.35, 1.6, 1.35], { bump: 0.02 })),
  part('Canal', 'Cervical canal', 0xf3dcd4, 0xf8ebe6, tube([[0, -0.9, 0.1], [0, -2.6, 0.15], [0, -4.2, 0.2]], 0.24, { rad: 12, bump: 0 })),
  part('Vagina', 'Vagina', 0xd99aa0, 0xc28087, tube([[0, -3.8, 0.35], [0, -6.5, 0.9], [0, -9.2, 1.6]], 1.2, { aspect: 0.55 })),
  part('Vulva', 'Vulva', 0xd8a092, 0xc48676, blob([0, -9.7, 2.0], [2.2, 1.5, 0.8], { bump: 0.05 })),
  part('Tubes', 'Fallopian tubes', 0xe2a2a2, 0xd08888, [-1, 1].map(s => tube([[s * 2.2, 4.4, 0], [s * 5, 5.5, 0], [s * 7.2, 4, -0.5], [s * 7, 2.2, -0.8]], [0.25, 0.6], { rad: 14 }))),
  part('Ovaries', 'Ovaries', 0xe8c4b4, 0xd8a994, [-1, 1].map(s => blob([s * 6.2, 1.8, -0.8], [1.7, 1.1, 0.9], { bump: 0.06, ph: s })), { mot: 0.12 }),
];
const FEMALE_INFO = {
  Uterus: P('Uterus (myometrium)', 'Thick smooth-muscle wall of the womb.', ['Fibroids (leiomyomas) grow from this muscle; leiomyosarcoma is its rare malignant counterpart.'], 'The womb.', ['Where a baby grows in pregnancy.']),
  Endometrium: P('Endometrium', 'Hormone-responsive lining shed in each period.', ['Unopposed oestrogen (obesity, PCOS, tamoxifen) drives hyperplasia and endometrial cancer.', 'Bleeding after menopause must always be investigated.'], 'The lining of the womb.', ['It thickens and sheds each month in a period.']),
  Cervix: P('Cervix', 'Neck of the uterus; the transformation zone is where squamous and glandular cells meet.', ['Almost all cervical cancer starts in the transformation zone after persistent high-risk HPV infection.', 'Screening (HPV test or Pap smear) finds precancer (CIN) before it becomes cancer.'], 'The neck of the womb.', ['Screening tests check this area for early changes.']),
  Canal: P('Cervical canal', 'Connects the vagina to the uterine cavity.', ['Adenocarcinoma can start higher in the canal, where it is harder to see.'], 'The passage through the cervix.', ['Leads into the womb.']),
  Vagina: P('Vagina', 'Muscular canal lined by squamous epithelium.', ['Primary vaginal cancer is rare; most vaginal tumours spread from the cervix or uterus.'], 'The vagina.', ['Connects the womb to the outside.']),
  Vulva: P('Vulva', 'External genitalia: labia, clitoris and vestibule.', ['Vulvar cancer often follows lichen sclerosus (older women) or HPV-related precancer (younger women).'], 'The outer genital area.', ['Long-lasting itching or sores here should be checked.']),
  Tubes: P('Fallopian tubes', 'About 10 cm long; the frilly (fimbriated) end catches the egg.', ['Most high-grade serous “ovarian” cancers are now thought to start in the fimbrial end of the tube (STIC).', 'Removing the tubes during other surgery (opportunistic salpingectomy) is offered to lower risk.'], 'The tubes that carry eggs to the womb.', ['Where egg and sperm usually meet.']),
  Ovaries: P('Ovaries', 'Almond-sized (about 3 × 2 × 1 cm) glands making eggs, oestrogen and progesterone.', ['Ovarian masses are common; most in women before menopause are benign cysts.', 'CA-125 and ultrasound features (IOTA, O-RADS) help judge the risk.'], 'The organs that hold eggs and make female hormones.', ['There is one on each side.']),
};
const fem = (label, theme, blurb, note, conditions, conds) => ({ label, theme, axis: 'coronal', view: [0.3, 0.25, 1], blurb, note, parts: FEMALE(), conditions, info: { parts: FEMALE_INFO, conds } });
const OVARIAN_SRC = [['American Cancer Society: ovarian cancer', AC + 'ovarian-cancer.html']];

ATLAS.ovary = fem('Ovary', ['#c8758f', '#fbe8ee'], 'Makes eggs and female hormones; ovarian cysts and tumours are common.', 'Female pelvis (about 15 cm across): uterus, cervix, vagina, fallopian tubes and ovaries.', {
  dermoid: { label: 'Dermoid cyst (teratoma)', b: 'B', parts: ['Ovaries'], growth: { kind: 'tumour', seed: [6.2, 1.8, -0.8], r0: 0.3, r1: 2.8, stretch: [1, 1, 1], blob: 6 } },
  hgsc: { label: 'High-grade serous cancer', b: 'M', parts: ['Ovaries', 'Tubes'], growth: { kind: 'multi', seeds: [[-6.2, 1.8, -0.8], [6.4, 1.6, -0.6], [0, 6.6, 1.5], [-3, 5.6, 2.2], [2, -1, -2.4]], r0: 0.2, r1: [2.8, 2.1, 0.8, 0.7, 0.6] } },
}, {
  dermoid: {
    t: 'Mature cystic teratoma (dermoid cyst)', s: 'The commonest benign ovarian tumour in young women; a germ cell tumour containing skin, hair, fat and sometimes teeth.',
    k: ['Often found by chance; can cause sudden pain by twisting the ovary (torsion).', 'Fat and calcification on ultrasound or CT are characteristic.', 'Removed by ovary-sparing cystectomy, often by keyhole surgery.', 'Cancer change (usually squamous) occurs in under 2%, mainly in older women.'],
    g: ['Grows slowly (on average under 2 mm a year); larger ones are more likely to twist.'],
    ss: 'A harmless cyst on the ovary that can contain hair, fat and even teeth.', sk: ['Not cancer.', 'It can twist the ovary, causing sudden pain.', 'Usually removed with keyhole surgery, keeping the ovary.'],
    sg: ['It grows slowly over years.'],
    size: { label: 'Dermoid size (benign)', cuts: [[4.95, 'Under 5 cm: may be watched if there are no symptoms.'], [99, '5 cm or more: torsion risk rises; surgery is usually advised.']] },
    src: OVARIAN_SRC,
  },
  hgsc: {
    t: 'High-grade serous carcinoma (ovarian / tubal)', s: 'The commonest and most dangerous type of ovarian cancer; most start in the fallopian tube and spread to the ovary and peritoneum.',
    k: ['BRCA1/2 carriers have a much higher lifetime risk; removing the tubes and ovaries is offered to lower it.', 'Symptoms are vague: bloating, feeling full quickly, pelvic pain, passing urine often. Most are found after spreading in the abdomen.', 'Diagnosed with ultrasound, CT, CA-125 and biopsy.', 'Treated with surgery to remove all visible disease plus platinum chemotherapy; PARP inhibitors for BRCA or HRD tumours.'],
    g: ['Cells shed from the tube or ovary surface into the abdominal fluid and implant on the omentum, diaphragm and bowel surface (transcoelomic spread).', 'Causes fluid build-up (ascites) and spreads to pelvic and para-aortic nodes, later to the pleura.'],
    ss: 'A serious cancer that starts in the fallopian tube or ovary.', sk: ['Ongoing bloating, feeling full quickly or pelvic pain should be checked.', 'It can run in families (BRCA genes).'],
    sg: ['Cancer cells drop off into the belly and grow on its lining, like seeds scattered on soil.'],
    size: { text: 'Staged by spread (FIGO I–IV: ovary or tube, pelvis, abdomen, distant), not by size.' },
    src: OVARIAN_SRC,
  },
});

ATLAS.tube = fem('Fallopian tube', ['#c77a8a', '#fbe9ed'], 'Carries eggs from the ovary to the womb; now known to start many “ovarian” cancers.', 'Female pelvis (about 15 cm across) with the fallopian tubes highlighted.', {
  adenomatoid: { label: 'Adenomatoid tumour', b: 'B', parts: ['Tubes'], growth: { kind: 'tumour', seed: [-5, 5.5, 0], r0: 0.1, r1: 0.6, stretch: [1, 1, 1], blob: 1 } },
  tubal: { label: 'Tubal carcinoma (high-grade serous)', b: 'M', parts: ['Tubes', 'Ovaries'], growth: { kind: 'tumour', seed: [6.95, 2.4, -0.8], r0: 0.1, r1: 1.5, stretch: [1, 1, 1], blob: 3 } },
}, {
  adenomatoid: {
    t: 'Adenomatoid tumour of the fallopian tube', s: 'The commonest benign tumour of the tube: a small mesothelial nodule, usually found by chance at surgery.',
    k: ['Usually under 2 cm and causes no symptoms.', 'Also occurs in the uterus and in the male genital tract (epididymis).'],
    g: ['A small nodule in the tube wall that does not spread.'],
    ss: 'A tiny, harmless lump on the egg tube.', sk: ['Not cancer.', 'Usually found by chance during an operation.'],
    sg: ['It stays small.'],
    size: { text: 'Benign: no staging.' }, src: [ROBBINS],
  },
  tubal: {
    t: 'Fallopian tube carcinoma (high-grade serous)', s: 'Thought to be the origin of most high-grade serous “ovarian” cancers, beginning as serous tubal intraepithelial carcinoma (STIC) in the fimbriae.',
    k: ['STIC is found in some risk-reducing surgery specimens from BRCA carriers.', 'Staged and treated like ovarian cancer (FIGO).', 'Removing the tubes during other pelvic surgery may prevent many cases.'],
    g: ['STIC cells drop from the fimbriae onto the ovary and peritoneum early, even before a mass forms.'],
    ss: 'Cancer that starts at the end of the egg tube.', sk: ['Many “ovarian” cancers are now thought to start here.', 'Removing the tubes during other surgery can lower the risk.'],
    sg: ['Cells from the frilly end of the tube drop onto the ovary and the belly lining.'],
    size: { text: 'Staged by spread (FIGO, as for ovarian cancer), not by size.' },
    src: OVARIAN_SRC,
  },
});

ATLAS.uterus = fem('Uterus (womb)', ['#c96b70', '#fbe6e7'], 'Where a baby grows; fibroids here are very common.', 'Female pelvis (about 15 cm across) with the uterus highlighted.', {
  fibroid: { label: 'Fibroids (leiomyomas)', b: 'B', parts: ['Uterus'], growth: { kind: 'multi', seeds: [[-1.6, 3, 0.4], [1.9, 4.8, 0.8], [0.4, 1.9, 0.5]], r0: 0.2, r1: [1.9, 1.3, 0.9] } },
  endometrial: { label: 'Endometrial cancer', b: 'M', parts: ['Endometrium'], growth: { kind: 'tumour', seed: [0, 3, 0], r0: 0.2, r1: 1.5, stretch: [1.1, 1, 0.7], blob: 3 } },
  lms: { label: 'Leiomyosarcoma', b: 'M', parts: ['Uterus'], growth: { kind: 'tumour', seed: [-1.0, 1.2, -0.7], r0: 0.3, r1: 2.8, stretch: [1, 1, 1], blob: 5 } },
}, {
  fibroid: {
    t: 'Uterine fibroids (leiomyomas)', s: 'Very common benign smooth-muscle tumours; present in most women by age 50.',
    k: ['Many cause no symptoms; others cause heavy periods, pressure, pain or fertility problems.', 'Named by position: submucosal, intramural, subserosal, pedunculated.', 'Grow with oestrogen and progesterone and shrink after menopause.', 'Treatment: medicines (e.g. tranexamic acid, GnRH antagonists), uterine artery embolisation, myomectomy or hysterectomy.'],
    g: ['Grow as firm, whorled, well-defined balls, from millimetres to over 20 cm; may degenerate in pregnancy.', 'In practice they do not turn into sarcoma; a fast-growing mass after menopause still needs assessment.'],
    ss: 'Very common harmless lumps in the muscle of the womb.', sk: ['Not cancer.', 'They can cause heavy periods or pressure.', 'Many need no treatment.'],
    sg: ['They grow as round balls with hormones and shrink after menopause.'],
    size: { text: 'Benign: no staging. Symptoms and plans for pregnancy guide treatment more than size alone.' },
    src: [['ACOG Practice Bulletin: management of symptomatic uterine leiomyomas', '']],
  },
  endometrial: {
    t: 'Endometrial carcinoma', s: 'The commonest gynaecological cancer in high-income countries; usually found early because of bleeding after menopause.',
    k: ['Risk factors: obesity, unopposed oestrogen, PCOS, diabetes, tamoxifen, Lynch syndrome.', 'Bleeding after menopause needs an ultrasound (endometrial thickness) and biopsy.', 'Molecular groups (POLE, mismatch-repair deficient, p53-abnormal, no specific profile) now guide treatment.', 'Treated with hysterectomy and removal of the tubes and ovaries, plus radiotherapy or chemotherapy by risk.'],
    g: ['Endometrioid cancer arises from atypical hyperplasia, then invades the myometrium; invasion of half the wall or more is FIGO stage IB.', 'Spreads to the cervix, pelvic and para-aortic nodes and peritoneum; the serous type spreads like ovarian cancer.'],
    ss: 'A cancer of the lining of the womb, usually found early.', sk: ['Bleeding after menopause should always be checked.', 'Being very overweight raises the risk.', 'Most are cured with surgery.'],
    sg: ['It grows from the lining into the womb muscle, then can spread to nearby glands.'],
    size: { text: 'Staged by depth of muscle invasion and spread (FIGO), not by size.' },
    src: [['American Cancer Society: endometrial cancer', AC + 'endometrial-cancer.html']],
  },
  lms: {
    t: 'Uterine leiomyosarcoma', s: 'Rare, aggressive malignant smooth-muscle tumour that can look like a fibroid on scans.',
    k: ['Warning features: fast growth after menopause, irregular edges and necrosis on MRI.', 'Cutting up (morcellating) a presumed fibroid inside the abdomen can spread an unsuspected sarcoma.', 'Treated with total hysterectomy; chemotherapy for advanced disease.'],
    g: ['Grows quickly and invades the uterine wall and vessels.', 'Spreads through the blood, especially to the lungs.'],
    ss: 'A rare, fast-growing cancer of the womb muscle.', sk: ['It can look like a fibroid, so doctors check unusual or fast growth.', 'Removed with surgery.'],
    sg: ['It grows quickly and can spread to the lungs through the blood.'],
    size: { label: 'FIGO stage I uterine leiomyosarcoma (confined to the uterus)', cuts: [[5, 'IA: 5 cm or less.'], [99, 'IB: over 5 cm.']] },
    src: [['American Cancer Society: uterine sarcoma', AC + 'uterine-sarcoma.html']],
  },
});

ATLAS.cervix = fem('Cervix', ['#c96a86', '#fbe6ee'], 'The neck of the womb; cervical cancer is largely preventable.', 'Female pelvis (about 15 cm across) with the cervix highlighted.', {
  polyp: { label: 'Cervical polyp', b: 'B', parts: ['Cervix', 'Canal'], growth: { kind: 'tumour', seed: [0, -4.1, 0.3], r0: 0.1, r1: 0.55, stretch: [0.8, 1.2, 0.8], blob: 1 } },
  scc: { label: 'Cervical cancer', b: 'M', parts: ['Cervix'], growth: { kind: 'tumour', seed: [0, -3.3, 0.7], r0: 0.2, r1: 2.1, stretch: [1, 1, 1], blob: 4 } },
}, {
  polyp: {
    t: 'Endocervical polyp', s: 'Common benign growth of the cervical canal lining, usually in women aged 40–50 or after several pregnancies.',
    k: ['May cause bleeding after sex or between periods.', 'Removed easily in clinic and checked in the lab (rarely contains cancer).'],
    g: ['A small, soft, finger-like growth that hangs out through the cervical opening.'],
    ss: 'A small, harmless growth at the neck of the womb.', sk: ['Not cancer.', 'Easily removed in a clinic.'],
    sg: ['It grows slowly and dangles from the opening of the cervix.'],
    size: { text: 'Benign: no staging.' }, src: [ROBBINS],
  },
  scc: {
    t: 'Cervical cancer (squamous cell carcinoma)', s: 'Caused by persistent high-risk HPV (mostly types 16 and 18); the second commonest cancer in Indian women.',
    k: ['Precancer (CIN 2–3) is found by HPV or Pap screening and treated, preventing cancer.', 'HPV vaccination (including India’s Cervavac) can prevent most cases; the WHO aims for 90% of girls vaccinated by age 15.', 'Symptoms: bleeding after sex, between periods or after menopause; discharge.', 'Early disease: surgery. Locally advanced disease: chemoradiotherapy with brachytherapy.'],
    g: ['Grows from the transformation zone into the cervix, then into the upper vagina and the tissue beside the uterus (parametria).', 'Spreads step by step to pelvic, then para-aortic nodes; blocking the ureters causes kidney failure (stage IIIB).'],
    ss: 'A cancer of the neck of the womb, caused by the HPV virus and largely preventable.', sk: ['The HPV vaccine and regular screening prevent most cases.', 'Bleeding after sex or after menopause should be checked.'],
    sg: ['It grows from the cervix into the vagina and the tissue around the womb, then to glands in the pelvis.'],
    size: { label: 'FIGO 2018 stage IB (confined to the cervix) by size', cuts: [[2, 'IB1: 2 cm or less (invasion deeper than 5 mm).'], [4, 'IB2: over 2 up to 4 cm.'], [99, 'IB3: over 4 cm.']] },
    src: [['American Cancer Society: cervical cancer', AC + 'cervical-cancer.html']],
  },
});

ATLAS.vulva = fem('Vulva and vagina', ['#c27a7a', '#f9e8e8'], 'The outer genital area and the vaginal canal.', 'Female pelvis (about 15 cm across) with the vulva and vagina highlighted.', {
  condyloma: { label: 'Genital warts', b: 'B', parts: ['Vulva'], growth: { kind: 'tumour', seed: [0.8, -9.7, 2.6], r0: 0.1, r1: 0.55, stretch: [1, 0.8, 1], blob: 6 } },
  vscc: { label: 'Vulvar cancer', b: 'M', parts: ['Vulva'], growth: { kind: 'tumour', seed: [-0.9, -9.5, 2.5], r0: 0.2, r1: 1.7, stretch: [1, 1, 1], blob: 2 } },
}, {
  condyloma: {
    t: 'Genital warts (condylomata acuminata)', s: 'Benign growths caused by low-risk HPV, mainly types 6 and 11.',
    k: ['A common sexually transmitted infection.', 'Treated with creams, freezing or removal; often recur.', 'HPV vaccination prevents most.'],
    g: ['Grow as small cauliflower-like clusters on the surface and do not invade.'],
    ss: 'Harmless warts caused by a virus.', sk: ['Not cancer.', 'Treatable, though they can come back.'],
    sg: ['They grow as small bumpy clusters on the skin.'],
    size: { text: 'Benign: no staging.' }, src: [ROBBINS],
  },
  vscc: {
    t: 'Vulvar squamous cell carcinoma', s: 'The commonest vulvar cancer, with two routes: HPV-independent (older women, lichen sclerosus, p53-related) and HPV-associated (younger women).',
    k: ['Long-standing itching, a lump or ulcer, or bleeding.', 'Biopsy any persistent vulvar lesion; lichen sclerosus needs long-term follow-up.', 'Treated with wide local excision and sentinel node biopsy or groin node removal.'],
    g: ['Grows locally in the vulva, then toward the urethra, vagina or anus.', 'Spreads in a predictable order to groin (inguinofemoral) nodes, then pelvic nodes.'],
    ss: 'A cancer of the outer genital skin, often after years of itching.', sk: ['A sore, lump or itch that does not go away should be checked.', 'Surgery is the main treatment.'],
    sg: ['It grows in the skin and spreads first to glands in the groin.'],
    size: { label: 'FIGO 2021 stage I (confined to the vulva or perineum)', cuts: [[2, '2 cm or less: IA if stromal invasion is 1 mm or less, otherwise IB.'], [99, 'Over 2 cm: IB (if nodes are negative).']] },
    src: [['American Cancer Society: vulvar cancer', AC + 'vulvar-cancer.html']],
  },
});

ATLAS.prostate = {
  label: 'Prostate', theme: ['#7f6aa8', '#ece8f6'], axis: 'axial', view: [0.6, 0.3, 1],
  blurb: 'A walnut-sized gland below the bladder in men.',
  note: 'Prostate (about 4 cm across) with its zones, urethra, bladder, seminal vesicles and rectum behind.',
  parts: [
    part('Prostate', 'Prostate (peripheral zone)', 0xd9b08a, 0xc59670, blob([0, 0, 0], [2.2, 1.6, 1.7], { bump: 0.03 }), { mot: 0.1 }),
    part('TZ', 'Transition zone', 0xe8c9a4, 0xdab288, blob([0, 0.2, 0.45], [1.15, 1.0, 0.85], { bump: 0.02 })),
    part('Urethra', 'Prostatic urethra', 0xf5e9b8, 0xf8f0cf, tube([[0, 2.6, 0.55], [0, 0, 0.6], [0, -2.6, 0.9]], 0.22, { rad: 12, bump: 0 })),
    part('Bladder', 'Bladder', 0xd9a3a0, 0xc28581, blob([0, 4.3, 0.3], [3.2, 2.5, 2.8], { bump: 0.03 })),
    part('SV', 'Seminal vesicles', 0xe6c7a2, 0xd6ae82, [-1, 1].map(s => tube([[s * 0.6, 1.2, -1.4], [s * 2.4, 2.6, -1.8], [s * 3.4, 3.0, -1.5]], 0.5, { rad: 12, bump: 0.08 }))),
    part('Rectum', 'Rectum', 0xcf8d80, 0xb87265, tube([[0, 6, -3.4], [0, 0, -3.2], [0, -5, -2.6]], 1.8, { bump: 0.05 })),
  ],
  conditions: {
    bph: { label: 'Enlarged prostate (BPH)', b: 'B', bn: 'Benign enlargement (not a tumour)', parts: ['TZ', 'Urethra'], growth: { kind: 'multi', seeds: [[-0.75, 0.2, 0.5], [0.75, 0.2, 0.5]], r0: 0.5, r1: 1.4, stretch: [1, 0.9, 0.9] } },
    pca: { label: 'Prostate cancer', b: 'M', parts: ['Prostate'], growth: { kind: 'tumour', seed: [-1.1, -0.4, -1.0], r0: 0.15, r1: 1.25, stretch: [1, 1, 1], blob: 2 } },
  },
  info: {
    parts: {
      Prostate: P('Prostate (peripheral zone)', 'Walnut-sized gland (about 20–25 mL in young men); the peripheral zone at the back makes up about 70% of it.', ['About 70% of prostate cancers arise in the peripheral zone, which is why a rectal examination can feel them.'], 'A walnut-sized gland below the bladder in men.', ['Makes part of the fluid in semen.']),
      TZ: P('Transition zone', 'Surrounds the urethra; only about 5% of the gland in young men.', ['Benign prostatic hyperplasia (BPH) grows here, squeezing the urethra.'], 'The inner part of the prostate around the urine tube.', ['This part grows bigger with age.']),
      Urethra: P('Prostatic urethra', 'The urethra running through the prostate.', ['BPH narrows it: weak stream, going often, getting up at night.'], 'The urine tube through the prostate.', ['Gets squeezed when the prostate grows.']),
      Bladder: P('Bladder', 'Sits directly above the prostate.', ['Long-standing blockage thickens its wall and can cause retention.'], 'The bladder.', ['Stores urine.']),
      SV: P('Seminal vesicles', 'Paired glands behind the bladder that join the vas deferens.', ['Cancer invading them is T3b.'], 'Small glands behind the bladder.', ['Add fluid to semen.']),
      Rectum: P('Rectum', 'Directly behind the prostate.', ['That is how a digital rectal exam (DRE) feels the prostate.'], 'The end of the large intestine.', ['Doctors can feel the prostate through it.']),
    },
    conds: {
      bph: {
        t: 'Benign prostatic hyperplasia (BPH)', s: 'Non-cancerous enlargement of the transition zone; affects about half of men by 60 and most by 80.',
        k: ['Causes urinary symptoms: weak stream, hesitancy, frequency, getting up at night.', 'Does not cause prostate cancer, though both are common in older men.', 'Treated with alpha-blockers, 5-alpha-reductase inhibitors, or surgery (e.g. TURP, HoLEP) if severe.'],
        g: ['Nodules of glands and smooth muscle grow around the urethra under the influence of dihydrotestosterone (DHT).'],
        ss: 'A non-cancer enlargement of the prostate that comes with age.', sk: ['Very common in older men.', 'It is not cancer and does not turn into cancer.', 'Medicines or a small operation help the symptoms.'],
        sg: ['The inner part slowly grows and squeezes the urine tube.'],
        size: { text: 'Not a tumour: prostate volume (in mL, by ultrasound) and symptoms guide treatment.' },
        src: [['EAU guidelines: management of non-neurogenic male LUTS', 'https://uroweb.org/guidelines/management-of-non-neurogenic-male-luts']],
      },
      pca: {
        t: 'Prostate adenocarcinoma', s: 'The commonest cancer in men in many countries; many are slow-growing.',
        k: ['Risk factors: age, family history, African ancestry, BRCA2.', 'Often no symptoms; found by PSA testing and MRI-guided biopsy.', 'Graded by Gleason score / ISUP grade group 1–5.', 'Options: active surveillance (low risk), surgery, radiotherapy, and hormone therapy for advanced disease.'],
        g: ['Usually starts in the peripheral zone, grows through the capsule (T3a) and into the seminal vesicles (T3b).', 'Spreads to pelvic nodes and characteristically to bone (spine, pelvis), forming bone-building (sclerotic) metastases.'],
        ss: 'A common cancer of the prostate in older men, often slow-growing.', sk: ['Many grow so slowly they only need watching.', 'A PSA blood test and MRI help find it.'],
        sg: ['It grows from the back of the prostate outward, and if it spreads, it often goes to the bones.'],
        size: { text: 'Staged by extent (AJCC 8 T1–T4), PSA and grade group, not by size.' },
        src: [['American Cancer Society: prostate cancer', AC + 'prostate-cancer.html']],
      },
    },
  },
};

const TESTIS_SRC = [['American Cancer Society: testicular cancer', AC + 'testicular-cancer.html']];
ATLAS.testis = {
  label: 'Testis', theme: ['#6a83b0', '#e7edf7'], axis: 'sagittal', view: [1, 0.2, 0.5],
  blurb: 'Makes sperm and testosterone; testicular cancer mostly affects young men.',
  note: 'Testis (about 4.5 cm) with the epididymis, rete testis and spermatic cord.',
  parts: [
    part('Testis', 'Testis', 0xecd9c8, 0xdcc0a8, blob([0, 0, 0], [1.6, 2.3, 1.3], { bump: 0.01 })),
    part('Epididymis', 'Epididymis', 0xd8b49a, 0xc69c80, tube([[0.3, 2.4, -1.0], [0.4, 0.5, -1.55], [0.2, -1.8, -1.3], [0.1, -2.6, -0.6]], [0.6, 0.35], { rad: 16 })),
    part('Rete', 'Rete testis', 0xe2c3a8, 0xd2a98a, blob([0.3, 0.5, -0.95], [0.38, 1.2, 0.28], { bump: 0 })),
    part('Cord', 'Spermatic cord', 0xd9a59e, 0xc68a83, tube([[0.3, 2.6, -0.9], [0.4, 5, -0.7], [0.6, 8, -0.5]], 0.5)),
  ],
  conditions: {
    leydig: { label: 'Leydig cell tumour', b: 'B', bn: 'Usually benign (about 9 in 10)', parts: ['Testis'], growth: { kind: 'tumour', seed: [0.5, 0.6, 0.35], r0: 0.1, r1: 0.65, stretch: [1, 1, 1], blob: 1 } },
    seminoma: { label: 'Seminoma', b: 'M', parts: ['Testis'], growth: { kind: 'tumour', seed: [-0.3, -0.4, 0.2], r0: 0.2, r1: 1.8, stretch: [0.9, 1.15, 0.8], blob: 2 } },
    nsgct: { label: 'Non-seminoma germ cell tumour', b: 'M', parts: ['Testis'], growth: { kind: 'tumour', seed: [0.4, 0.8, 0], r0: 0.2, r1: 1.5, stretch: [0.9, 1.1, 0.85], blob: 5 } },
  },
  info: {
    parts: {
      Testis: P('Testis', 'About 4–5 cm long; seminiferous tubules make sperm, Leydig cells make testosterone.', ['A painless lump in the testis is cancer until proven otherwise: urgent ultrasound.', 'Biopsy through the scrotum is avoided; the testis is removed through the groin (radical inguinal orchidectomy).'], 'The testicle, which makes sperm and testosterone.', ['A new lump should be checked by a doctor soon.']),
      Epididymis: P('Epididymis', 'Coiled tube where sperm mature.', ['Most lumps of the epididymis are benign (cysts, adenomatoid tumour).'], 'A coiled tube behind the testicle.', ['Stores sperm.']),
      Rete: P('Rete testis', 'Network of channels draining the tubules.', ['Rete testis invasion is a risk factor for relapse in seminoma.'], 'Tiny channels inside the testicle.', ['Carry sperm out.']),
      Cord: P('Spermatic cord', 'Carries the vas deferens, testicular artery, veins and lymphatics.', ['Testicular lymph drains to para-aortic nodes near the kidneys, not the groin, because the testis develops near the kidney.'], 'The cord the testicle hangs from.', ['Carries its blood vessels and sperm tube.']),
    },
    conds: {
      leydig: {
        t: 'Leydig cell tumour', s: 'The commonest sex cord–stromal tumour of the testis; about 90% are benign.',
        k: ['May make hormones: early puberty in boys, breast enlargement or low libido in men.', 'Small ones can be removed with testis-sparing surgery.'],
        g: ['Usually a small, well-defined yellow-brown nodule; malignant ones are larger, with necrosis, and spread to nodes, lungs or liver.'],
        ss: 'A usually harmless lump of the hormone-making cells in the testicle.', sk: ['Most are not cancer.', 'It can upset hormone levels.'],
        sg: ['It usually stays small.'],
        size: { text: 'Size over 5 cm is one of the features suggesting a malignant Leydig cell tumour.' }, src: [ROBBINS],
      },
      seminoma: {
        t: 'Seminoma', s: 'The commonest testicular germ cell tumour (about half); peak age 25–45.',
        k: ['Arises from germ cell neoplasia in situ (GCNIS).', 'Risk factors: undescended testis, previous testicular cancer, family history.', 'Markers: LDH may be raised; AFP is normal in pure seminoma.', 'Very sensitive to radiotherapy and platinum chemotherapy; over 95% are cured.'],
        g: ['Grows as an even, rubbery mass replacing the testis.', 'Spreads by lymphatics to para-aortic nodes, rarely to the lungs or other organs.'],
        ss: 'The most common testicular cancer, usually in young men, and very curable.', sk: ['A painless lump in the testicle should be checked quickly.', 'More than 95 in 100 men are cured.'],
        sg: ['It replaces the testicle tissue and spreads to glands near the kidneys.'],
        size: { label: 'AJCC 8 pT1 pure seminoma (confined, no vascular invasion)', cuts: [[2.95, 'pT1a (under 3 cm).'], [99, 'pT1b (3 cm or more).']] },
        src: [['AJCC 8 seminoma pT1 subdivision (BMC Urol 2020)', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7439661/'], ...TESTIS_SRC],
      },
      nsgct: {
        t: 'Non-seminomatous germ cell tumour', s: 'Embryonal carcinoma, yolk sac tumour, choriocarcinoma, teratoma, or mixtures; peak age 15–35.',
        k: ['Markers AFP (yolk sac), beta-hCG (choriocarcinoma) and LDH are used for staging and follow-up.', 'Treated with orchidectomy, then surveillance or chemotherapy (BEP); leftover masses are removed surgically.', 'Even when spread, most are cured.'],
        g: ['Often a mixed, uneven mass with bleeding and necrosis.', 'Spreads to para-aortic nodes and, more often than seminoma, through the blood to the lungs; choriocarcinoma spreads early by blood.'],
        ss: 'A group of testicular cancers in young men that are usually curable even if they spread.', sk: ['Blood tests (AFP, hCG) help track them.', 'Chemotherapy works very well.'],
        sg: ['It spreads to glands near the kidneys and sometimes to the lungs.'],
        size: { text: 'Size is not used to stage non-seminomas (pT depends on invasion), but tumour markers are (S stage).' },
        src: TESTIS_SRC,
      },
    },
  },
};

ATLAS.penis = {
  label: 'Penis', theme: ['#a87569', '#f6e9e5'], axis: 'axial', view: [0.7, 0.2, 1],
  blurb: 'The male external genital organ.',
  note: 'Penis (about 10 cm) with the glans, corpora cavernosa, corpus spongiosum and urethra.',
  parts: [
    part('Cavernosa', 'Corpora cavernosa', 0xd49a8f, 0xb97c72, [-1, 1].map(s => tube([[s * 0.8, 0, 0], [s * 0.8, -4, 0], [s * 0.75, -8, -0.1]], 1.0, { bump: 0.02 }))),
    part('Spongiosum', 'Corpus spongiosum', 0xdcaaa2, 0xc78f86, tube([[0, 0, -1.45], [0, -4, -1.45], [0, -8, -1.3]], 0.7, { bump: 0.02 })),
    part('Urethra', 'Penile urethra', 0xf5e9b8, 0xf8f0cf, tube([[0, 0.1, -1.45], [0, -5, -1.4], [0, -10.4, -0.6]], 0.16, { rad: 12, bump: 0 })),
    part('Glans', 'Glans penis', 0xd99d97, 0xc4837c, blob([0, -9.3, -0.4], [1.6, 1.6, 1.8], { bump: 0.02 })),
  ],
  conditions: {
    condyloma: { label: 'Genital warts', b: 'B', parts: ['Glans'], growth: { kind: 'tumour', seed: [0.9, -9.8, 0.7], r0: 0.1, r1: 0.5, stretch: [1, 0.8, 1], blob: 6 } },
    pscc: { label: 'Penile cancer', b: 'M', parts: ['Glans'], growth: { kind: 'tumour', seed: [-0.6, -9.7, 0.9], r0: 0.2, r1: 1.5, stretch: [1, 1, 1], blob: 3 } },
  },
  info: {
    parts: {
      Cavernosa: P('Corpora cavernosa', 'Two erectile cylinders wrapped in the tunica albuginea.', ['Invasion into them is T3 (AJCC 8).'], 'The two spongy tubes that fill with blood.', ['Make an erection.']),
      Spongiosum: P('Corpus spongiosum', 'Surrounds the urethra and forms the glans.', ['Invasion is T2.'], 'The spongy tube around the urine tube.', ['Keeps the urethra open.']),
      Urethra: P('Penile urethra', 'Runs through the corpus spongiosum.', ['Urethral involvement is recorded in staging.'], 'The urine tube.', ['Carries urine and semen out.']),
      Glans: P('Glans penis', 'Covered by thin skin, and by the foreskin in uncircumcised men.', ['Most penile cancers start on the glans or the inner foreskin.'], 'The head of the penis.', ['Where most penile cancers start.']),
    },
    conds: {
      condyloma: {
        t: 'Genital warts (condylomata acuminata)', s: 'Benign growths caused by low-risk HPV, mainly types 6 and 11.',
        k: ['A common sexually transmitted infection.', 'Treated with creams, freezing or removal; often recur.', 'HPV vaccination prevents most.'],
        g: ['Grow as small clusters on the surface and do not invade.'],
        ss: 'Harmless warts caused by a virus.', sk: ['Not cancer.', 'Treatable, though they can come back.'],
        sg: ['They grow as small bumps on the skin.'],
        size: { text: 'Benign: no staging.' }, src: [ROBBINS],
      },
      pscc: {
        t: 'Penile squamous cell carcinoma', s: 'Rare in most countries but more common in parts of India, South America and Africa; about a third to a half are HPV-related.',
        k: ['Risk factors: phimosis, poor hygiene, smoking, HPV, lichen sclerosus; childhood circumcision lowers risk.', 'A lump, ulcer or persistent red patch, often hidden by a tight foreskin.', 'Treated with organ-sparing surgery where possible, and assessment of the groin nodes.'],
        g: ['Grows from the glans or foreskin into the corpus spongiosum, then the corpora cavernosa.', 'Spreads in an orderly way to groin (inguinal) nodes, then pelvic nodes; distant spread is late.'],
        ss: 'A rare cancer of the skin of the penis.', sk: ['A sore or lump that does not heal should be checked early.', 'Found early, it can be treated while keeping the penis.'],
        sg: ['It grows into the deeper tissue of the penis and spreads to groin glands.'],
        size: { text: 'Staged by depth of invasion (AJCC 8 Ta–T4), not by size.' },
        src: [['American Cancer Society: penile cancer', AC + 'penile-cancer.html']],
      },
    },
  },
};

// ======================================================================================
// GLANDS (thyroid and parathyroid share one neck model)
// ======================================================================================
const NECK = () => [
  part('Thyroid', 'Thyroid gland', 0xc8706a, 0xb25a55, [blob([-1.8, 0, 0.3], [1.1, 2.3, 1.0], { bump: 0.04 }), blob([1.8, 0, 0.3], [1.1, 2.3, 1.0], { bump: 0.04, ph: 1 }), blob([0, -1.0, 0.95], [1.1, 0.5, 0.4], { bump: 0.02 })], { mot: 0.12 }),
  part('Parathyroids', 'Parathyroid glands', 0xe3b25a, 0xd29c3e, [[-1.95, 1.3, -0.62], [1.95, 1.3, -0.62], [-1.95, -1.4, -0.62], [1.95, -1.4, -0.62]].map((a, i) => blob(a, [0.3, 0.36, 0.2], { ph: i, bump: 0.02 }))),
  part('Trachea', 'Trachea', 0xd9b3ab, 0xc69a92, tube([[0, 4.2, -0.8], [0, 0, -0.8], [0, -5, -0.8]], 1.0, { bump: 0.05 })),
  part('Oesophagus', 'Oesophagus', 0xc98c86, 0xb46e68, tube([[0.6, 4.2, -2.3], [0.6, 0, -2.3], [0.6, -5, -2.3]], 0.8, { aspect: 0.75 })),
  part('RLN', 'Recurrent laryngeal nerves', 0xf0d676, 0xe7c44c, [-1, 1].map(s => tube([[s * 1.0, -5, -1.65], [s * 1.0, 0, -1.65], [s * 1.0, 3.5, -1.5]], 0.09, { rad: 8 }))),
  part('Carotids', 'Carotid arteries', 0xc0463b, 0xa33a30, [-1, 1].map(s => tube([[s * 3.3, 4.2, -0.6], [s * 3.3, 0, -0.6], [s * 3.1, -5, -0.6]], 0.4))),
];
const NECK_INFO = {
  Thyroid: P('Thyroid gland', 'Butterfly-shaped gland in front of the trachea making thyroxine (T4/T3) and calcitonin (from C cells).', ['Nodules are very common on ultrasound; most (about 90%) are benign.', 'Ultrasound features (e.g. ACR TI-RADS) and size decide whether to do a needle biopsy (FNA).'], 'A butterfly-shaped gland in your neck that sets your body’s energy speed.', ['It makes thyroid hormone.']),
  Parathyroids: P('Parathyroid glands', 'Usually four rice-grain-sized glands behind the thyroid that control blood calcium (PTH).', ['They can be injured in thyroid surgery, causing low calcium.'], 'Four tiny glands behind the thyroid.', ['They control calcium in your blood.']),
  Trachea: P('Trachea', 'Lies behind the thyroid isthmus.', ['Large goitres or invasive cancers can press on or invade it.'], 'Your windpipe.', ['Sits just behind the thyroid.']),
  Oesophagus: P('Oesophagus', 'Behind the trachea, slightly to the left.', ['Large thyroid masses can cause trouble swallowing.'], 'Your food pipe.', ['Behind the windpipe.']),
  RLN: P('Recurrent laryngeal nerves', 'Run in the groove between trachea and oesophagus up to the larynx.', ['Injury or tumour invasion causes hoarseness; surgeons protect them.'], 'Thin nerves to the voice box.', ['Damage can make your voice hoarse.']),
  Carotids: P('Carotid arteries', 'Main arteries to the head on each side of the neck.', ['A thyroid cancer encasing the carotid is T4b.'], 'The big arteries in your neck.', ['Carry blood to your brain.']),
};
ATLAS.thyroid = {
  label: 'Thyroid', theme: ['#b95e58', '#fae4e2'], axis: 'axial', view: [0.4, 0.2, 1],
  blurb: 'A butterfly-shaped gland in the neck that controls your metabolism.',
  note: 'Front of the neck (about 9 cm tall): thyroid, parathyroids, trachea, oesophagus, nerves and carotid arteries.',
  parts: NECK(),
  conditions: {
    adenoma: { label: 'Benign nodule / follicular adenoma', b: 'B', parts: ['Thyroid'], growth: { kind: 'tumour', seed: [-1.8, 0.6, 0.6], r0: 0.2, r1: 1.3, stretch: [1, 1, 1], blob: 1 } },
    ptc: { label: 'Papillary thyroid cancer', b: 'M', parts: ['Thyroid'], growth: { kind: 'tumour', seed: [1.8, -0.6, 0.5], r0: 0.15, r1: 1.2, stretch: [1, 1, 1], blob: 5 } },
  },
  info: {
    parts: NECK_INFO,
    conds: {
      adenoma: {
        t: 'Benign thyroid nodule / follicular adenoma', s: 'Most thyroid nodules are benign: colloid (hyperplastic) nodules and follicular adenomas.',
        k: ['Often found by chance on ultrasound or CT.', 'Assessed with TSH, ultrasound features and FNA cytology (Bethesda categories).', 'Telling a follicular adenoma from a carcinoma needs the whole capsule examined after removal (capsular or vascular invasion).', 'Benign nodules are usually watched; large or compressing ones are removed.'],
        g: ['Grows slowly inside a thin capsule without invading it or vessels.'],
        ss: 'A harmless lump in the thyroid gland.', sk: ['Most thyroid lumps are not cancer.', 'A needle test can check what it is.'],
        sg: ['It grows slowly inside a thin wrapper.'],
        size: { label: 'When to do a needle biopsy (ATA 2015; depends on the ultrasound pattern)', cuts: [[0.95, 'Under 1 cm: FNA usually not needed, even if suspicious-looking (with some exceptions).'], [1.45, '1 cm or more: FNA if the pattern is high or intermediate suspicion.'], [1.95, '1.5 cm or more: FNA also for low-suspicion patterns.'], [99, '2 cm or more: FNA can be considered even for very low-suspicion patterns.']] },
        src: [['ATA 2015 guidelines for thyroid nodules and differentiated thyroid cancer', 'https://pubmed.ncbi.nlm.nih.gov/26462967/']],
      },
      ptc: {
        t: 'Papillary thyroid carcinoma', s: 'About 80–85% of thyroid cancers; usually very curable.',
        k: ['Risk factors: radiation exposure in childhood, family history; BRAF V600E mutations are common.', 'Diagnosed by ultrasound and FNA (nuclear grooves, clearing and inclusions).', 'Treated with lobectomy or total thyroidectomy; radioactive iodine for higher-risk cases; very small low-risk cancers may just be watched.', 'Ten-year survival is over 90%.'],
        g: ['Grows slowly in the thyroid and spreads early to central and side neck lymph nodes, even when small.', 'Distant spread (lungs, bone) is uncommon.'],
        ss: 'The most common thyroid cancer, and usually very curable.', sk: ['It grows slowly.', 'Surgery, sometimes with radioactive iodine, cures most people.'],
        sg: ['It grows slowly and may spread to glands in the neck.'],
        size: { label: 'AJCC 8 T category (confined to the thyroid)', cuts: [[1, 'T1a (1 cm or smaller).'], [2, 'T1b (over 1 up to 2 cm).'], [4, 'T2 (over 2 up to 4 cm).'], [99, 'T3a (over 4 cm, limited to the thyroid).']] },
        src: [['American Cancer Society: thyroid cancer', AC + 'thyroid-cancer.html']],
      },
    },
  },
};

ATLAS.parathyroid = {
  label: 'Parathyroid glands', theme: ['#c2913a', '#f9efda'], axis: 'axial', view: [0.3, 0.2, -1],
  blurb: 'Four tiny glands behind the thyroid that control calcium.',
  note: 'Back of the thyroid (about 9 cm tall) showing the four parathyroid glands.',
  parts: NECK(),
  conditions: {
    adenoma: { label: 'Parathyroid adenoma', b: 'B', parts: ['Parathyroids'], growth: { kind: 'tumour', seed: [1.95, -1.4, -0.65], r0: 0.2, r1: 0.85, stretch: [1, 1.2, 0.8], blob: 1 } },
    carcinoma: { label: 'Parathyroid carcinoma', b: 'M', parts: ['Parathyroids', 'Thyroid'], growth: { kind: 'tumour', seed: [-1.95, 1.3, -0.65], r0: 0.3, r1: 1.6, stretch: [1, 1, 1], blob: 4 } },
  },
  info: {
    parts: NECK_INFO,
    conds: {
      adenoma: {
        t: 'Parathyroid adenoma', s: 'The cause of about 80–85% of primary hyperparathyroidism: a benign enlargement of one gland.',
        k: ['Makes too much PTH, raising calcium (“stones, bones, groans and psychic moans”).', 'Often found on routine blood tests showing high calcium.', 'Located with ultrasound and sestamibi or 4D-CT scans, then removed by focused surgery.'],
        g: ['One gland enlarges (usually under 2 cm) while the others shrink, switched off by the high calcium.'],
        ss: 'A harmless lump of one of the calcium glands that makes too much hormone.', sk: ['It raises calcium in the blood.', 'An operation to remove it usually cures the problem.'],
        sg: ['One gland grows bigger and overworks.'],
        size: { text: 'Benign: no staging. Calcium level, bone density, kidney stones and age decide on surgery.' }, src: [ROBBINS],
      },
      carcinoma: {
        t: 'Parathyroid carcinoma', s: 'Rare (under 1% of primary hyperparathyroidism); often linked to CDC73 gene mutations.',
        k: ['Suspect it with very high calcium (over about 14 mg/dL), very high PTH and a lump you can feel in the neck.', 'Removing it in one piece with the nearby thyroid lobe at the first operation gives the best chance of cure.', 'It often comes back; uncontrolled high calcium causes most deaths.'],
        g: ['Invades the thyroid, neck muscles and recurrent laryngeal nerve; spreads to neck nodes, lungs and bone.'],
        ss: 'A very rare cancer of a calcium gland.', sk: ['It causes very high calcium levels.', 'Removed with surgery.'],
        sg: ['It grows into nearby neck tissues and can come back.'],
        size: { text: 'No standard size staging; these tumours are usually larger (often over 3 cm) than adenomas.' },
        src: [['WHO Classification of Endocrine and Neuroendocrine Tumours, 5th ed. (2022)', '']],
      },
    },
  },
};

ATLAS.adrenal = {
  label: 'Adrenal gland', theme: ['#c58a2e', '#faf0dc'], axis: 'axial', view: [0.4, 0.4, 1],
  blurb: 'Sits on top of each kidney and makes stress and salt hormones.',
  note: 'Left adrenal gland (about 5 cm) with its cortex and medulla, sitting on the kidney.',
  parts: [
    part('Cortex', 'Adrenal cortex', 0xd29a3c, 0xc2852a, blob([0, 0, 0], [2.3, 1.7, 0.6], { bump: 0.05, bend: [0, 0.04] }), { mot: 0.15 }),
    part('Medulla', 'Adrenal medulla', 0x9c5f3a, 0x8a4f2c, blob([0, 0, 0], [1.4, 0.9, 0.28], { bump: 0.02 })),
    part('Kidney', 'Kidney (upper pole)', 0x8f3a33, 0xb9604f, blob([0.3, -5.6, 0], [3, 5, 2], { bump: 0.012 }), { mot: 0.1 }),
  ],
  conditions: {
    adenoma: { label: 'Adrenal adenoma', b: 'B', parts: ['Cortex'], growth: { kind: 'tumour', seed: [0.9, 0.3, 0], r0: 0.3, r1: 1.4, stretch: [1, 1, 1], blob: 6 } },
    pheo: { label: 'Phaeochromocytoma', b: 'E', bn: 'Can spread; the WHO no longer calls any benign', parts: ['Medulla'], growth: { kind: 'tumour', seed: [-0.2, 0, 0], r0: 0.3, r1: 2.4, stretch: [1, 1, 1], blob: 3 } },
    acc: { label: 'Adrenocortical carcinoma', b: 'M', parts: ['Cortex', 'Kidney'], growth: { kind: 'tumour', seed: [-0.6, 0.4, 0], r0: 0.4, r1: 4.6, stretch: [1, 1, 0.9], drift: [0, 0.6, 0], blob: 5 } },
  },
  info: {
    parts: {
      Cortex: P('Adrenal cortex', 'Three zones make aldosterone (salt), cortisol (stress) and androgens.', ['Most adrenal “incidentalomas” are benign cortical adenomas.', 'Hormone-making adenomas cause Conn syndrome (aldosterone) or Cushing syndrome (cortisol).'], 'The outer layer of the adrenal gland.', ['Makes salt and stress hormones.']),
      Medulla: P('Adrenal medulla', 'Chromaffin cells make adrenaline and noradrenaline.', ['Phaeochromocytoma arises here: attacks of headache, sweating, palpitations and high blood pressure.'], 'The inner core of the adrenal gland.', ['Makes adrenaline for “fight or flight”.']),
      Kidney: P('Kidney (upper pole)', 'The adrenal sits on top of it inside the renal fascia.', ['Large adrenal tumours push the kidney down.'], 'The top of your kidney.', ['The adrenal sits like a cap on it.']),
    },
    conds: {
      adenoma: {
        t: 'Adrenal adenoma', s: 'Benign cortical tumour, often found by chance on scans done for other reasons (an “incidentaloma”); most make no hormones.',
        k: ['Every incidentaloma needs hormone tests: a 1 mg dexamethasone test for cortisol and metanephrines; aldosterone and renin if blood pressure is high or potassium low.', 'A smooth mass of 10 HU or less on non-contrast CT is benign whatever its size, and needs no more imaging (ESE 2023).', 'Removed only if it makes hormones or looks suspicious.'],
        g: ['Grows very slowly or not at all, and does not become cancer.'],
        ss: 'A harmless lump on the adrenal gland, often found by chance on a scan.', sk: ['Usually not cancer and makes no hormones.', 'Blood and urine tests check whether it makes extra hormones.'],
        sg: ['It usually stays the same size.'],
        size: { label: 'Adrenal mass size (ESE 2023 guideline)', cuts: [[4, '4 cm or less: low risk of cancer, especially if CT looks benign.'], [99, 'Over 4 cm and not clearly benign on CT (over 20 HU or uneven): surgery is usually advised.']] },
        src: [['ESE/ENSAT adrenal incidentaloma guideline (Eur J Endocrinol 2023)', 'https://pubmed.ncbi.nlm.nih.gov/37318239/']],
      },
      pheo: {
        t: 'Phaeochromocytoma', s: 'Tumour of the adrenal medulla making catecholamines; about a third are hereditary (e.g. RET, VHL, SDH genes).',
        k: ['Classic attacks: headache, sweating and palpitations, with high blood pressure.', 'Diagnosed by plasma or urine metanephrines, then CT or MRI.', 'Needs alpha-blocker treatment before surgery to prevent dangerous blood pressure surges.', 'The WHO regards all phaeochromocytomas as having metastatic potential; none can be reliably called benign.'],
        g: ['Usually grows slowly inside the gland; a minority (roughly 10%) spread to bone, liver, lung or nodes, sometimes years later.'],
        ss: 'A tumour of the adrenal core that makes too much adrenaline.', sk: ['It causes attacks of headache, sweating and a racing heart.', 'Surgery cures most, after medicines to control blood pressure.', 'Some run in families, so genetic testing is offered.'],
        sg: ['It usually grows slowly in the adrenal gland; a few spread.'],
        size: { label: 'AJCC 8 T category (phaeochromocytoma)', cuts: [[4.95, 'T1 (under 5 cm, no invasion beyond the adrenal).'], [99, 'T2 (5 cm or more).']] },
        src: [['AJCC 8 phaeochromocytoma and paraganglioma staging', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8090459/table/t3-enm-2020-908']],
      },
      acc: {
        t: 'Adrenocortical carcinoma', s: 'Rare, aggressive cancer of the adrenal cortex, usually large when found.',
        k: ['About half to two-thirds make hormones, most often cortisol (rapid Cushing syndrome) and androgens (excess hair, deep voice).', 'CT: large, uneven and dense; biopsy is generally avoided.', 'Complete surgical removal is the main chance of cure; mitotane is used after surgery or for spread disease.'],
        g: ['Invades the kidney, the inferior vena cava (as a tumour thrombus) and the liver.', 'Spreads to lungs, liver, nodes and bone.'],
        ss: 'A rare, serious cancer of the adrenal gland.', sk: ['It often makes extra hormones, causing weight gain or extra hair.', 'Surgery is the main treatment.'],
        sg: ['It grows large and can grow into the big vein and nearby organs.'],
        size: { label: 'AJCC 8 T category (adrenocortical carcinoma)', cuts: [[5, 'T1 (5 cm or smaller, no invasion beyond the adrenal).'], [99, 'T2 (over 5 cm, no invasion beyond the adrenal).']] },
        src: [['American Cancer Society: adrenal cancer staging', AC + 'adrenal-cancer/detection-diagnosis-staging.html']],
      },
    },
  },
};

// ======================================================================================
// SKIN (layers drawn as a small block; the epidermis is drawn thicker than real)
// ======================================================================================
ATLAS.skin = {
  label: 'Skin', theme: ['#b07a55', '#f8ecdf'], axis: 'sagittal', view: [0.7, 0.8, 1],
  blurb: 'The body’s largest organ, made of layers that protect you.',
  note: 'A 2.4 cm block of skin and the tissue under it. The epidermis is drawn about 5 times thicker than real so you can see it.',
  parts: [
    part('Epidermis', 'Epidermis', 0xe8c3a8, 0xd9aa8a, box([0, 0.025, 0], [2.4, 0.05, 2.4])),
    part('Dermis', 'Dermis', 0xe7a9a0, 0xd88f86, box([0, -0.15, 0], [2.4, 0.3, 2.4])),
    part('Fat', 'Subcutaneous fat', 0xf1d6a6, 0xe8c27e, box([0, -0.7, 0], [2.4, 0.8, 2.4]), { mot: 0.1 }),
    part('Muscle', 'Muscle', 0xb4574f, 0x9c4840, box([0, -1.35, 0], [2.4, 0.5, 2.4])),
    part('Follicles', 'Hair follicles', 0x8a6248, 0x6f4d38, [[-0.8, -0.6], [0.2, 0.7], [0.9, -0.2], [-0.3, 0.1]].map(([x, z]) => tube([[x, 0.12, z], [x + 0.02, -0.15, z], [x + 0.05, -0.42, z]], [0.02, 0.035], { rad: 8, seg: 10, bump: 0 }))),
  ],
  conditions: {
    naevus: { label: 'Mole (melanocytic naevus)', b: 'B', parts: ['Epidermis'], growth: { kind: 'tumour', seed: [0.3, 0.0, 0.25], r0: 0.05, r1: 0.25, stretch: [1, 0.35, 1], blob: 1 } },
    bcc: { label: 'Basal cell carcinoma', b: 'M', bn: 'Malignant, but almost never spreads', parts: ['Epidermis', 'Dermis'], growth: { kind: 'tumour', seed: [-0.5, 0.0, -0.3], r0: 0.05, r1: 0.45, stretch: [1, 0.6, 1], blob: 3 } },
    melanoma: { label: 'Melanoma', b: 'M', parts: ['Epidermis', 'Dermis'], growth: { kind: 'tumour', seed: [0.55, 0.0, -0.5], r0: 0.03, r1: 0.62, stretch: [1.3, 0.33, 1.3], drift: [0, -0.17, 0], blob: 5 } },
  },
  info: {
    parts: {
      Epidermis: P('Epidermis (drawn thicker than real)', 'Outer layer of keratinocytes, with melanocytes and basal cells at its base; about 0.1 mm thick.', ['Basal cell carcinoma, squamous cell carcinoma and melanoma all start here.', 'UV light damages the DNA of these cells.'], 'The thin outer layer of your skin.', ['It protects you and makes melanin pigment.']),
      Dermis: P('Dermis', 'Collagen, blood vessels, nerves, hair follicles and glands; 1–4 mm thick.', ['How deep a melanoma reaches into the dermis (Breslow thickness) is the main guide to its outlook.'], 'The tough layer under the surface.', ['Holds blood vessels, nerves and hair roots.']),
      Fat: P('Subcutaneous fat', 'Fat lobules and fibrous septa.', ['Lipomas grow here; skin cancers reach it only late.'], 'The fat layer under the skin.', ['Keeps you warm and cushions you.']),
      Muscle: P('Muscle and fascia', 'Under the fat.', ['Only neglected or aggressive tumours reach it.'], 'The muscle underneath.', ['Moves your body.']),
      Follicles: P('Hair follicles', 'Extend from the epidermis down into the dermis.', ['Basal cell carcinoma is thought to arise from follicle-related basal cells.'], 'The roots of hairs.', ['Each hair grows out of one.']),
    },
    conds: {
      naevus: {
        t: 'Melanocytic naevus (mole)', s: 'Common benign cluster of melanocytes; most adults have several to dozens.',
        k: ['Junctional, compound and intradermal types describe where the cells sit.', 'Use ABCDE (Asymmetry, Border, Colour, Diameter over 6 mm, Evolving) and the “ugly duckling” sign to spot melanoma.', 'Having many moles (over 50) or atypical moles raises melanoma risk.'],
        g: ['Grows in childhood and early adulthood, then stays stable or fades; the cells move from the junction down into the dermis with age.'],
        ss: 'A normal mole: a harmless cluster of pigment cells.', sk: ['Almost all moles are harmless.', 'A mole that changes shape, colour or size should be checked.'],
        sg: ['It grows when you are young, then stays the same.'],
        size: { label: 'ABCDE “D” (diameter)', cuts: [[0.6, '6 mm or less: size alone is not worrying.'], [99, 'Over 6 mm: one of the ABCDE warning signs (not proof of melanoma).']] },
        src: [['American Cancer Society: melanoma skin cancer', AC + 'melanoma-skin-cancer.html']],
      },
      bcc: {
        t: 'Basal cell carcinoma', s: 'The commonest cancer in fair-skinned people; grows slowly and almost never spreads.',
        k: ['A pearly bump with rolled edges and fine vessels, often on the sun-exposed face.', 'Less common in darker skin, where it is often pigmented.', 'Treated with surgery (Mohs surgery for the face), creams or radiotherapy for superficial types.'],
        g: ['Grows locally and slowly; neglected tumours can erode deep tissue and bone (“rodent ulcer”).', 'Spread to other organs is very rare (well under 1%).'],
        ss: 'A slow skin cancer that almost never spreads.', sk: ['It often looks like a shiny bump or a sore that does not heal.', 'Easily cured when removed.'],
        sg: ['It grows slowly in the skin and does not usually spread.'],
        size: { label: 'AJCC 8 T category (skin cancer of the head and neck)', cuts: [[1.95, 'T1 (under 2 cm).'], [3.95, 'T2 (2 cm up to under 4 cm).'], [99, 'T3 (4 cm or more, or deep invasion).']] },
        src: [['American Cancer Society: basal and squamous cell skin cancer', AC + 'basal-and-squamous-cell-skin-cancer.html']],
      },
      melanoma: {
        t: 'Cutaneous melanoma', s: 'Cancer of melanocytes; less common than other skin cancers but causes most skin cancer deaths.',
        k: ['Risk factors: UV exposure and sunburn, many or atypical moles, fair skin, family history. Acral melanoma (palms, soles, nails) is the commonest type in darker-skinned people, including in India.', 'Diagnosed by removing the whole lesion; Breslow thickness, ulceration and mitoses guide staging.', 'Treated with wide excision and sentinel node biopsy; immunotherapy and BRAF/MEK inhibitors for advanced disease.'],
        g: ['In the radial growth phase it spreads sideways in the epidermis; in the vertical growth phase it invades down into the dermis, and that is when spread becomes likely.', 'Spreads to regional nodes, then lungs, liver, brain and bone.'],
        ss: 'The most serious type of skin cancer, starting in pigment cells.', sk: ['A changing or unusual mole should be checked quickly.', 'In India it often appears on the soles, palms or under nails.', 'Found early, it is usually cured by surgery.'],
        sg: ['It first spreads sideways in the skin, then grows downward, which is when it can spread.'],
        depth: { top: 0.01, label: 'AJCC 8 T category by Breslow thickness (depth, not width)', cuts: [[1, 'T1 (1.0 mm or less).'], [2, 'T2 (over 1.0 up to 2.0 mm).'], [4, 'T3 (over 2.0 up to 4.0 mm).'], [99, 'T4 (over 4.0 mm).']] },
        src: [['American Cancer Society: melanoma skin cancer', AC + 'melanoma-skin-cancer.html']],
      },
    },
  },
};

// ======================================================================================
// BONES, MUSCLES AND SOFT TISSUE
// ======================================================================================
const FEMUR = [[0, 16, 0], [0, 6, 0], [0, 1.2, 0]];
ATLAS.bone = {
  label: 'Bone (knee)', theme: ['#9a8a5c', '#f3efe0'], axis: 'coronal', view: [0.5, 0.15, 1],
  blurb: 'Bone tumours cluster around the knee, where bones grow fastest.',
  note: 'Lower femur and upper tibia (about 30 cm) with marrow, growth plate, joint cartilage and kneecap.',
  parts: [
    part('Cortex', 'Femur (cortical bone)', 0xe6dac0, 0xd6c49c, [tube(FEMUR, [1.4, 1.5, 2.8], { bump: 0.02 }), blob([0, -1.6, 0], [3.9, 2.4, 3.1], { bump: 0.03 })]),
    part('Marrow', 'Medullary cavity (marrow)', 0xd89a6a, 0xc98654, [tube([[0, 16.1, 0], [0, 6, 0], [0, 1.2, 0]], [0.8, 0.9, 2.0], { bump: 0 }), blob([0, -1.5, 0], [3.1, 1.8, 2.4], { bump: 0 })]),
    part('Physis', 'Growth plate (physis)', 0x9fc0d8, 0x7da6c6, blob([0, 0.4, 0], [3.4, 0.14, 2.7], { bump: 0, detail: 12 })),
    part('Cartilage', 'Articular cartilage', 0xbfdbe6, 0xa2c8d6, blob([0, -3.55, 0.1], [3.6, 0.55, 2.8], { bump: 0 })),
    part('Tibia', 'Tibia (upper end)', 0xe6dac0, 0xd6c49c, [blob([0, -6.4, 0], [3.6, 1.6, 2.8], { bump: 0.02 }), tube([[0, -7, 0], [0, -11, 0.2], [0, -15, 0.3]], [2.2, 1.5])]),
    part('Patella', 'Patella (kneecap)', 0xe6dac0, 0xd6c49c, blob([0, -1.3, 3.8], [2.0, 2.4, 0.9], { bump: 0.02 })),
  ],
  conditions: {
    osteochondroma: { label: 'Osteochondroma', b: 'B', parts: ['Cortex'], growth: { kind: 'tumour', seed: [-2.7, 3.0, 0.5], r0: 0.2, r1: 1.4, stretch: [1.3, 0.8, 0.8], drift: [-0.6, 0.4, 0], blob: 1 } },
    gct: { label: 'Giant cell tumour of bone', b: 'E', bn: 'Benign but locally aggressive', parts: ['Cortex', 'Marrow'], growth: { kind: 'tumour', seed: [1.2, -1.6, 0.2], r0: 0.3, r1: 2.3, stretch: [1, 1, 1], blob: 4 } },
    osteosarcoma: { label: 'Osteosarcoma', b: 'M', parts: ['Cortex', 'Marrow'], growth: { kind: 'tumour', seed: [0.6, 3.0, 0.8], r0: 0.3, r1: 3.5, stretch: [1, 1.4, 1], blob: 5 } },
  },
  info: {
    parts: {
      Cortex: P('Femur (cortical bone)', 'Dense outer bone; the lower femur metaphysis is the commonest site of osteosarcoma.', ['Around the knee (lower femur, upper tibia) bones grow fastest, and primary bone tumours cluster there.'], 'The hard outer part of the thigh bone.', ['Bears your weight.']),
      Marrow: P('Medullary cavity (marrow)', 'Fatty or red marrow inside the bone.', ['Tumour spread along the marrow (skip lesions) is checked with MRI of the whole bone.'], 'The soft middle of the bone.', ['Makes blood cells in some bones.']),
      Physis: P('Growth plate (physis)', 'Cartilage plate where bone lengthens until the end of puberty.', ['Osteosarcoma starts in the metaphysis next to it; giant cell tumour typically arises after it closes, in the epiphysis.'], 'The growth plate.', ['Where bones get longer as children grow.']),
      Cartilage: P('Articular cartilage', 'Smooth joint surface.', ['Resists tumour invasion for a while, but giant cell tumour can reach right up beneath it.'], 'The smooth coating on the joint.', ['Lets the knee move smoothly.']),
      Tibia: P('Tibia (upper end)', 'Shin bone.', ['The second commonest site of osteosarcoma.'], 'Your shin bone.', ['Carries weight from the knee to the ankle.']),
      Patella: P('Patella (kneecap)', 'Sesamoid bone in the quadriceps tendon.', ['Rarely involved by tumours.'], 'Your kneecap.', ['Protects the front of the knee.']),
    },
    conds: {
      osteochondroma: {
        t: 'Osteochondroma', s: 'The commonest benign bone tumour: a bony outgrowth with a cartilage cap, near the growth plates.',
        k: ['A painless hard lump in a child or teenager, usually around the knee.', 'X-ray: the stalk’s cortex and marrow are continuous with the parent bone, which is diagnostic.', 'Removed only if it causes symptoms; multiple ones suggest hereditary multiple exostoses (EXT1/EXT2).', 'Change to chondrosarcoma is rare (under 1% for single lesions) and suggested by a thick cartilage cap or growth after puberty.'],
        g: ['Grows with the skeleton, pointing away from the joint, and stops when the growth plates close.'],
        ss: 'The most common harmless bone growth, a bony bump near a joint in children.', sk: ['Not cancer.', 'It stops growing when the child stops growing.'],
        sg: ['It grows outward, away from the joint, until growth stops.'],
        size: { text: 'Benign: no staging. In an adult, a cartilage cap thicker than about 1.5–2 cm raises concern for chondrosarcoma.' },
        src: [WHO_ST],
      },
      gct: {
        t: 'Giant cell tumour of bone', s: 'Locally aggressive, usually benign tumour of young adults (20–40), in the end of a long bone after the growth plate has closed, often at the knee.',
        k: ['Driven by an H3F3A (H3.3 G34W) mutation in stromal cells that recruit osteoclast-like giant cells.', 'X-ray: off-centre, lytic, “soap-bubble” lesion reaching the joint surface.', 'Treated by thorough curettage with bone cement; denosumab in difficult cases; it often recurs locally.', 'About 2–5% spread to the lungs, usually as slow, benign-behaving nodules.'],
        g: ['Destroys bone from the epiphysis toward the joint, thinning and expanding the cortex.'],
        ss: 'A tumour of young adults that destroys bone near a joint but is usually not cancer.', sk: ['Usually not cancer, but it can damage the bone and come back.', 'Surgery scrapes it out and fills the hole.'],
        sg: ['It eats away the bone near the knee joint.'],
        size: { text: 'Graded by Campanacci (I–III) on how much it has expanded the bone, not by size.' },
        src: [WHO_ST],
      },
      osteosarcoma: {
        t: 'Osteosarcoma', s: 'The commonest primary bone cancer; peaks in teenagers during growth spurts, mostly around the knee.',
        k: ['Bone pain (often at night) and swelling, sometimes a fracture.', 'X-ray: destructive metaphyseal lesion with new bone, Codman triangle and “sunburst” pattern.', 'The biopsy should be done at the treating sarcoma centre.', 'Treated with chemotherapy (MAP) before and after limb-sparing surgery; about 70% survive when it has not spread.'],
        g: ['Malignant cells make osteoid; the tumour breaks through the cortex and lifts the periosteum into a soft tissue mass.', 'Spreads through the blood, mostly to the lungs, then other bones; skip lesions can occur in the same bone.'],
        ss: 'The most common bone cancer, usually in teenagers near the knee.', sk: ['Ongoing bone pain or swelling in a teenager should be checked.', 'Chemotherapy and surgery cure many young people.'],
        sg: ['It breaks through the bone into the muscle, and can spread to the lungs.'],
        size: { label: 'AJCC 8 T category (appendicular skeleton)', cuts: [[8, 'T1 (8 cm or smaller).'], [99, 'T2 (over 8 cm).']] },
        src: [['American Cancer Society: osteosarcoma', AC + 'osteosarcoma.html'], ['AJCC 8 bone staging (NCI MedGen)', 'https://ncbi.nlm.nih.gov/medgen/1623803']],
      },
    },
  },
};

ATLAS.softtissue = {
  label: 'Muscle, fat and soft tissue', theme: ['#a5634f', '#f7e7e1'], axis: 'axial', view: [0.5, 0.6, 1],
  blurb: 'Fat, muscle, nerves and blood vessels, shown in a slice of the thigh.',
  note: 'A 20 cm segment of the right thigh: skin and fat, muscle compartments, femur, femoral vessels and sciatic nerve.',
  parts: [
    part('Fat', 'Skin and subcutaneous fat', 0xf1d6a6, 0xe8c27e, tube([[0, 10, 0], [0, 0, 0], [0, -10, 0]], 8, { bump: 0.01, rad: 40, seg: 20 }), { mot: 0.08 }),
    part('Muscle', 'Thigh muscles', 0xb4574f, 0x9c4840, tube([[0, 10.1, 0], [0, 0, 0], [0, -10.1, 0]], 6.8, { bump: 0.03, rad: 40, seg: 20 }), { mot: 0.12 }),
    part('Femur', 'Femur', 0xe6dac0, 0xd6c49c, tube([[0.6, 10.2, -0.6], [0.6, 0, -0.6], [0.6, -10.2, -0.6]], 1.4, { rad: 24, seg: 12 })),
    part('Vessels', 'Femoral artery and vein', 0xb8322a, 0x9c271f, [tube([[3.2, 10.2, 2.2], [3.2, 0, 2.2], [3.2, -10.2, 2.2]], 0.45, { seg: 12 }), tube([[3.9, 10.2, 1.8], [3.9, 0, 1.8], [3.9, -10.2, 1.8]], 0.55, { seg: 12 })]),
    part('Nerve', 'Sciatic nerve', 0xf0d676, 0xe7c44c, tube([[-0.5, 10.2, -4.5], [-0.5, 0, -4.5], [-0.5, -10.2, -4.5]], 0.45, { seg: 12 })),
  ],
  conditions: {
    lipoma: { label: 'Lipoma', b: 'B', parts: ['Fat'], growth: { kind: 'tumour', seed: [-5.6, 2, 4.4], r0: 0.3, r1: 2.1, stretch: [0.9, 1.2, 0.7], blob: 1 } },
    haemangioma: { label: 'Haemangioma (blood vessel tumour)', b: 'B', parts: ['Muscle'], growth: { kind: 'tumour', seed: [2, -3, -2], r0: 0.3, r1: 1.5, stretch: [1, 1.2, 1], blob: 3 } },
    liposarcoma: { label: 'Liposarcoma (soft tissue sarcoma)', b: 'M', parts: ['Muscle'], growth: { kind: 'tumour', seed: [-2.5, -1, 1.6], r0: 0.4, r1: 4.8, stretch: [0.9, 1.4, 0.9], blob: 5 } },
  },
  info: {
    parts: {
      Fat: P('Skin and subcutaneous fat', 'Above the deep fascia.', ['Most lumps here are benign lipomas; superficial sarcomas are uncommon.'], 'The skin and fat layer.', ['Most lumps here are harmless.']),
      Muscle: P('Thigh muscles (deep compartments)', 'Quadriceps, adductors and hamstrings, separated by fascial compartments.', ['A lump deep to the fascia is more likely to be a sarcoma than a superficial one.', 'Compartments guide surgery with clear margins.'], 'The big muscles of your thigh.', ['They move your hip and knee.']),
      Femur: P('Femur', 'Thigh bone.', ['Large sarcomas can wrap around it.'], 'Your thigh bone.', ['The strongest bone in the body.']),
      Vessels: P('Femoral artery and vein', 'Main vessels of the leg.', ['Sarcomas encasing them may need vascular reconstruction.'], 'The main blood vessels of the leg.', ['Carry blood to and from the foot.']),
      Nerve: P('Sciatic nerve', 'The largest nerve in the body.', ['Malignant peripheral nerve sheath tumours (MPNST), often with NF1, can arise from big nerves like this.'], 'The big nerve down the back of your leg.', ['Controls many leg muscles.']),
    },
    conds: {
      lipoma: {
        t: 'Lipoma', s: 'The commonest soft tissue tumour: a soft, mobile, painless lump of mature fat.',
        k: ['Usually under 5 cm and just under the skin.', 'Ultrasound confirms most; MRI if large, deep or unusual.', 'Removed if troublesome; it is not precancerous.'],
        g: ['Grows slowly or stops; deep, large or growing fatty lumps need scans to rule out well-differentiated liposarcoma (MDM2 amplification).'],
        ss: 'A soft, harmless lump of fat under the skin.', sk: ['Very common and not cancer.', 'Can be removed if it bothers you.'],
        sg: ['It grows slowly and often stops.'],
        size: { label: 'Lump size (UK sarcoma referral advice)', cuts: [[5, '5 cm or less and superficial: most are benign.'], [99, 'Over 5 cm (or deep, painful or growing): needs a scan to rule out sarcoma.']] },
        src: [['UK guidelines for the management of soft tissue sarcomas (Clin Sarcoma Res 2016)', '']],
      },
      haemangioma: {
        t: 'Haemangioma (intramuscular)', s: 'Benign tumour of blood vessels; haemangiomas are among the commonest soft tissue tumours, especially in children.',
        k: ['Infantile skin haemangiomas appear after birth, grow, then shrink over years; propranolol treats troublesome ones.', 'Intramuscular ones in young adults cause a swelling that may ache with exercise.', 'MRI shows a lobulated mass with vessels and fat; small calcified clots (phleboliths) are common.'],
        g: ['Grows by forming more small vessels and does not spread. Its malignant counterpart is angiosarcoma.'],
        ss: 'A harmless tangle of blood vessels.', sk: ['Not cancer.', 'Many in babies shrink by themselves.'],
        sg: ['It grows as a knot of tiny blood vessels and does not spread.'],
        size: { text: 'Benign: no staging.' }, src: [WHO_ST],
      },
      liposarcoma: {
        t: 'Liposarcoma (soft tissue sarcoma)', s: 'One of the commonest soft tissue sarcomas in adults; types range from well-differentiated (low grade) to dedifferentiated, myxoid and pleomorphic.',
        k: ['Typically a painless, deep, growing mass in the thigh or the back of the abdomen.', 'Core needle biopsy at a sarcoma centre before surgery; MDM2 amplification marks the well-differentiated and dedifferentiated types.', 'Treated with wide surgical excision, often with radiotherapy; chemotherapy for some types.'],
        g: ['Grows within a muscle compartment, pushing structures aside, with a pseudocapsule that contains tumour cells (so shelling it out leaves tumour behind).', 'High-grade sarcomas spread through the blood, mainly to the lungs; lymph node spread is rare.'],
        ss: 'A rare cancer of fat-like cells deep in the body.', sk: ['A deep lump that keeps growing should be scanned.', 'Surgery by a specialist team is the main treatment.'],
        sg: ['It grows inside the muscle, pushing things aside; fast types can spread to the lungs.'],
        size: { label: 'AJCC 8 T category (trunk and extremities)', cuts: [[5, 'T1 (5 cm or smaller).'], [10, 'T2 (over 5 up to 10 cm).'], [15, 'T3 (over 10 up to 15 cm).'], [99, 'T4 (over 15 cm).']] },
        src: [['American Cancer Society: soft tissue sarcoma stages', AC + 'soft-tissue-sarcoma/detection-diagnosis-staging/staging.html']],
      },
    },
  },
};

// ======================================================================================
// BLOOD AND LYMPH
// ======================================================================================
const NODES = [[-2.5, 3, 0.5], [-2.8, 1, 0.8], [-3, -1, 0.6], [-2.9, -3, 0.4], [-2.4, -5, 0.6], [2.5, 2, 0.5], [2.8, -0.5, 0.7], [2.6, -3, 0.5]];
ATLAS.lymph = {
  label: 'Lymph nodes', theme: ['#8a6aa6', '#efe8f6'], axis: 'coronal', view: [0.3, 0.2, 1],
  blurb: 'Small filters along the lymph vessels; they swell with infection and with lymphoma.',
  note: 'Neck (about 13 cm tall) with chains of lymph nodes along the jugular veins, carotids, muscles and trachea.',
  parts: [
    part('Nodes', 'Cervical lymph nodes', 0xcf9fb0, 0xbb879a, NODES.map((a, i) => blob(a, [0.5, 0.7, 0.4], { ph: i, bump: 0.05 }))),
    part('IJ', 'Internal jugular veins', 0x3f5f9e, 0x2f4c84, [-1, 1].map(s => tube([[s * 2.1, 6, -0.2], [s * 2.2, 0, 0], [s * 2.0, -6.5, 0.2]], 0.6))),
    part('Carotid', 'Common carotid arteries', 0xc0463b, 0xa33a30, [-1, 1].map(s => tube([[s * 1.5, 6, 0.1], [s * 1.6, 0, 0.3], [s * 1.4, -6.5, 0.4]], 0.35))),
    part('SCM', 'Sternocleidomastoid muscles', 0xb4574f, 0x9c4840, [-1, 1].map(s => tube([[s * 3.6, 6, -0.5], [s * 2.6, 0, 1.4], [s * 0.9, -6.5, 2.0]], [0.9, 0.6]))),
    part('Trachea', 'Trachea', 0xd9b3ab, 0xc69a92, tube([[0, 6, 1.2], [0, 0, 1.2], [0, -7, 1.2]], 1.0, { bump: 0.05 })),
  ],
  conditions: {
    reactive: { label: 'Swollen nodes from infection', b: 'N', parts: ['Nodes'], growth: { kind: 'multi', seeds: [[-2.8, 1, 0.8], [-3, -1, 0.6], [2.8, -0.5, 0.7]], r0: 0.5, r1: 0.95 } },
    hodgkin: { label: 'Hodgkin lymphoma', b: 'M', parts: ['Nodes'], growth: { kind: 'multi', seeds: [[-2.8, 1, 0.8], [-3, -1, 0.6], [-2.9, -3, 0.4], [-2.4, -5, 0.6]], r0: 0.5, r1: [1.3, 1.7, 1.5, 1.2] } },
    dlbcl: { label: 'Diffuse large B-cell lymphoma', b: 'M', parts: ['Nodes'], growth: { kind: 'multi', seeds: [[-2.5, 3, 0.5], [2.8, -0.5, 0.7], [-2.9, -3, 0.4], [2.6, -3, 0.5]], r0: 0.5, r1: [2.3, 1.3, 1.5, 1.0] } },
  },
  info: {
    parts: {
      Nodes: P('Cervical lymph nodes', 'Bean-shaped filters along the lymph vessels; normal neck nodes are usually under 1 cm.', ['Head and neck cancers spread to predictable node levels (I–VI).', 'Lymphoma usually causes painless, rubbery enlarged nodes.'], 'Glands in your neck that fight infection.', ['They swell when you have a sore throat.']),
      IJ: P('Internal jugular vein', 'Main vein draining the head.', ['The deep cervical node chain runs along it.'], 'The big vein in your neck.', ['Glands sit along it.']),
      Carotid: P('Common carotid artery', 'Main artery to the head.', ['Large node masses can wrap around it.'], 'The big artery in your neck.', ['You can feel its pulse.']),
      SCM: P('Sternocleidomastoid muscle', 'Divides the neck into front and back triangles.', ['Nodes behind it (posterior triangle) suggest nasopharyngeal cancer, lymphoma or TB.'], 'The strap muscle on the side of your neck.', ['Turns your head.']),
      Trachea: P('Trachea', 'Windpipe in the middle of the neck.', ['Big neck or chest masses can narrow it.'], 'Your windpipe.', ['Carries air to the lungs.']),
    },
    conds: {
      reactive: {
        t: 'Reactive lymphadenopathy (infection)', s: 'Not a tumour: nodes swell as immune cells multiply in response to infection (throat infections, glandular fever, TB).',
        k: ['Usually tender, soft, and settles within a few weeks.', 'In India, tuberculous lymphadenitis is a common cause of persistent neck nodes.', 'A node that is large, hard, fixed, growing or lasts over about 6 weeks, or comes with fevers, night sweats or weight loss, needs a biopsy.'],
        g: ['Lymphoid follicles and sinuses expand, then shrink back after the infection clears.'],
        ss: 'Swollen neck glands from an infection, not a tumour.', sk: ['Very common with colds and sore throats.', 'They usually go down in a few weeks.', 'Glands that stay big, hard or keep growing should be checked.'],
        sg: ['They swell while fighting germs, then shrink back.'],
        size: { label: 'Node size (general guide)', cuts: [[1, '1 cm or less: usually normal.'], [2, 'Over 1 up to 2 cm: often reactive; how long it lasts and other features matter.'], [99, 'Over 2 cm: needs further tests if it persists.']] },
        src: [['American Family Physician: Unexplained lymphadenopathy (2016)', '']],
      },
      hodgkin: {
        t: 'Hodgkin lymphoma', s: 'Lymphoma with Reed–Sternberg cells in a background of reactive cells; peaks in young adults and again in older age.',
        k: ['Painless enlarged neck nodes; may have B symptoms (fever, night sweats, weight loss) and itch.', 'Diagnosed by removing or core-sampling a node (not a fine needle).', 'Staged with PET-CT (Lugano / Ann Arbor).', 'Highly curable with chemotherapy (e.g. ABVD) with or without radiotherapy; cure rates are around 80–90%.'],
        g: ['Characteristically spreads in an orderly way to neighbouring (contiguous) node groups, which is why it is staged by node regions.', 'A mass in the chest is common; the spleen, then bone marrow, liver and lung can be involved later.'],
        ss: 'A lymph gland cancer that mostly affects young adults and is very curable.', sk: ['Usually a painless lump in the neck.', 'Most people are cured.'],
        sg: ['It spreads from one group of glands to the next one along.'],
        size: { text: 'Staged by node regions and sites (Lugano / Ann Arbor I–IV); a mass of 10 cm or more, or a third of the chest width, counts as “bulky”.' },
        src: [['American Cancer Society: Hodgkin lymphoma', AC + 'hodgkin-lymphoma.html']],
      },
      dlbcl: {
        t: 'Diffuse large B-cell lymphoma', s: 'The commonest non-Hodgkin lymphoma; aggressive but often curable.',
        k: ['Rapidly enlarging nodes or masses anywhere, often with B symptoms; about a third start outside nodes (stomach, skin, brain).', 'Diagnosed by biopsy; cell of origin and MYC/BCL2 rearrangements affect the outlook.', 'Treated with R-CHOP or pola-R-CHP; CAR-T cells for relapse. About 60–70% are cured.'],
        g: ['Grows quickly and spreads non-contiguously to distant nodes and organs.'],
        ss: 'The most common fast-growing lymph gland cancer, often curable.', sk: ['Glands grow quickly over weeks.', 'Chemotherapy with immunotherapy cures most people.'],
        sg: ['It grows fast and can pop up in glands and organs all over the body.'],
        size: { text: 'Staged by sites (Lugano I–IV); masses over about 7.5–10 cm count as bulky (definitions vary).' },
        src: [['American Cancer Society: non-Hodgkin lymphoma', AC + 'non-hodgkin-lymphoma.html']],
      },
    },
  },
};

const BODIES = [-4.2, 0, 4.2];
ATLAS.marrow = {
  label: 'Bone marrow', theme: ['#b0563f', '#f8e4de'], axis: 'sagittal', view: [1, 0.2, 0.5],
  blurb: 'The soft tissue inside bones that makes all your blood cells.',
  note: 'Three lumbar vertebrae (about 12 cm) showing red marrow inside the vertebral bodies.',
  parts: [
    part('Cortex', 'Vertebral bodies (bone)', 0xe6dac0, 0xd6c49c, BODIES.map((y, i) => blob([0, y, 0], [2.4, 1.6, 2.0], { bump: 0.02, ph: i }))),
    part('Marrow', 'Red bone marrow', 0xc0584a, 0xa8463a, BODIES.map((y, i) => blob([0, y, 0], [2.0, 1.3, 1.65], { bump: 0.01, ph: i + 3 })), { mot: 0.18 }),
    part('Discs', 'Intervertebral discs', 0x9fc0d8, 0x7da6c6, [-2.1, 2.1].map(y => blob([0, y, 0], [2.2, 0.38, 1.8], { bump: 0.01, detail: 10 }))),
    part('Cord', 'Spinal canal and nerves', 0xe9dcc4, 0xd8c39c, tube([[0, 6.5, -3.2], [0, 0, -3.2], [0, -6.5, -3.2]], 0.8)),
    part('Posterior', 'Posterior elements (arches)', 0xe6dac0, 0xd6c49c, BODIES.map((y, i) => blob([0, y - 0.3, -5.0], [0.7, 0.9, 1.3], { bump: 0.02, ph: i }))),
  ],
  conditions: {
    leukaemia: { label: 'Acute leukaemia', b: 'M', parts: ['Marrow'], growth: { kind: 'multi', seeds: BODIES.flatMap(y => [[-0.9, y + 0.4, 0.5], [0.8, y - 0.3, -0.5], [0.1, y + 0.2, 0.9]]), r0: 0.08, r1: 0.5 } },
    myeloma: { label: 'Multiple myeloma', b: 'M', parts: ['Marrow', 'Cortex'], growth: { kind: 'multi', seeds: [[0.8, 4.4, 0.6], [-0.9, -0.2, 0.2], [0.4, -4.4, -0.4], [-1.2, 3.8, -0.6]], r0: 0.1, r1: [0.85, 1.05, 0.8, 0.6] } },
  },
  info: {
    parts: {
      Cortex: P('Vertebral bodies (bone)', 'Spongy bone inside a thin shell, holding red marrow.', ['Myeloma lesions destroy bone, causing pain, fractures and high calcium.'], 'The bones of your spine.', ['They hold the marrow inside.']),
      Marrow: P('Red bone marrow', 'Makes all blood cells; in adults found mainly in the spine, pelvis, ribs, skull and the ends of long bones.', ['Leukaemia fills it with abnormal immature cells (blasts), crowding out normal blood production.', 'A marrow biopsy is usually taken from the back of the pelvis (iliac crest).'], 'The soft factory inside bones that makes blood.', ['Makes red cells, white cells and platelets.']),
      Discs: P('Intervertebral discs', 'Between the vertebrae.', ['Not involved by marrow cancers.'], 'Cushions between the bones.', ['Let your back bend.']),
      Cord: P('Spinal canal and nerves', 'Behind the vertebral bodies.', ['Myeloma or a collapsed vertebra can press on the nerves here.'], 'The space holding your spinal nerves.', ['Protected by the bones.']),
      Posterior: P('Posterior elements', 'Arches and spinous processes.', ['Can be involved by myeloma and metastases.'], 'The back parts of the spine bones.', ['You can feel them down your back.']),
    },
    conds: {
      leukaemia: {
        t: 'Acute leukaemia (e.g. acute myeloid leukaemia)', s: 'Cancer of blood-forming cells: immature blasts multiply in the marrow and spill into the blood. It does not form a single lump.',
        k: ['Acute lymphoblastic leukaemia (ALL) is the commonest childhood cancer; AML is commoner in adults.', 'Marrow failure causes tiredness (anaemia), infections (low neutrophils) and bruising or bleeding (low platelets).', 'Diagnosed by blood film and marrow biopsy (for most AML types, 20% or more blasts, plus genetics).', 'Treated with intensive chemotherapy, targeted drugs and stem cell transplant; about 90% of children with ALL are cured in high-income countries.'],
        g: ['Blasts replace normal marrow throughout the skeleton at once rather than forming one tumour; the white specks show it spreading through the marrow.', 'Can infiltrate gums, skin, liver, spleen, lymph nodes and the nervous system.'],
        ss: 'A blood cancer where the bone marrow fills with immature cells.', sk: ['It does not form a single lump; it fills the marrow.', 'It causes tiredness, infections and easy bruising.', 'Many children with leukaemia are cured.'],
        sg: ['Abnormal cells crowd out the healthy marrow throughout the body’s bones.'],
        size: { text: 'Not a solid tumour: diagnosed and classified by blast percentage and genetics (WHO / ICC 2022), not by size.' },
        src: [['American Cancer Society: leukemia', AC + 'leukemia.html']],
      },
      myeloma: {
        t: 'Multiple myeloma', s: 'Cancer of plasma cells in the bone marrow that make a single abnormal antibody (paraprotein); usually after 60.',
        k: ['Almost always preceded by MGUS, a common precursor (about 1% a year progress).', 'CRAB features: high Calcium, Renal failure, Anaemia, Bone lesions.', 'Tests: serum protein electrophoresis, free light chains, marrow biopsy, whole-body low-dose CT or MRI.', 'Treated with drug combinations (e.g. daratumumab, lenalidomide, bortezomib, dexamethasone) and stem cell transplant; usually not curable, but controlled for many years.'],
        g: ['Plasma cells switch on bone-dissolving osteoclasts and block bone building, punching holes (lytic lesions) in the spine, skull, ribs and pelvis.', 'Paraprotein and light chains damage the kidneys.'],
        ss: 'A blood cancer of plasma cells that damages bones.', sk: ['It causes bone pain, tiredness and kidney problems.', 'Modern treatments keep many people well for years.'],
        sg: ['Cancer cells in the marrow eat holes in the bones.'],
        size: { text: 'Staged by blood tests (R-ISS: albumin, beta-2 microglobulin, LDH, genetics), not by lesion size; one lytic lesion of 5 mm or more on CT counts as bone disease.' },
        src: [['American Cancer Society: multiple myeloma', AC + 'multiple-myeloma.html']],
      },
    },
  },
};

// ======================================================================================
// Benign examples added to the original five organs
// ======================================================================================
EXTRA.kidney = {
  conditions: { aml: { label: 'Angiomyolipoma', b: 'B', parts: ['Cortex'], growth: { kind: 'tumour', seed: [2.3, -2.6, 0.6], r0: 0.3, r1: 2.1, stretch: [1, 1, 1], blob: 4 } } },
  conds: {
    aml: {
      t: 'Renal angiomyolipoma', s: 'The commonest benign solid kidney tumour, made of blood vessels, smooth muscle and fat.',
      k: ['Usually found by chance; fat seen on CT makes the diagnosis.', 'About 80% are sporadic; multiple ones in both kidneys suggest tuberous sclerosis complex.', 'The main risk is bleeding (Wunderlich syndrome) from abnormal vessels, especially in large tumours and in pregnancy.', 'Small ones are watched; large or symptomatic ones are embolised, removed, or treated with everolimus in TSC.'],
      g: ['Grows slowly; small aneurysms in its vessels can burst as it enlarges.'],
      ss: 'A harmless kidney lump made of fat, muscle and blood vessels.', sk: ['Not cancer.', 'Bigger ones can bleed, so doctors watch them.'],
      sg: ['It grows slowly; large ones can bleed.'],
      size: { label: 'Angiomyolipoma size (traditional threshold, now debated)', cuts: [[4, '4 cm or less: usually watched with scans.'], [99, 'Over 4 cm: the traditional threshold to consider treatment, though newer studies suggest bleeding risk rises mainly above about 6 cm.']] },
      src: [['Sporadic renal angiomyolipoma: management review (2021)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8057360']],
    },
  },
};
EXTRA.liver = {
  conditions: { haemangioma: { label: 'Haemangioma', b: 'B', parts: ['RightLobe'], growth: { kind: 'tumour', seed: [-2.5, 2.0, -1.0], r0: 0.3, r1: 2.3, stretch: [1, 1, 1], blob: 6 } } },
  conds: {
    haemangioma: {
      t: 'Hepatic haemangioma', s: 'The commonest benign liver tumour; often found by chance on scans.',
      k: ['Almost never causes symptoms.', 'Contrast CT or MRI shows nodular enhancement at the edge that fills in toward the centre, which is diagnostic; biopsy is avoided.', 'Typical ones need no treatment or follow-up; very large painful ones may be removed.'],
      g: ['A cluster of blood-filled spaces; most stay stable and some grow slowly. It never turns into cancer.'],
      ss: 'A harmless tangle of blood vessels in the liver.', sk: ['Very common and not cancer.', 'Usually needs no treatment at all.'],
      sg: ['It usually stays the same size.'],
      size: { label: 'Haemangioma size', cuts: [[4, 'Up to about 4 cm: a typical haemangioma.'], [99, 'Over about 4–5 cm is often called “giant” (definitions vary); it is still benign.']] },
      src: [['EASL Clinical Practice Guidelines on the management of benign liver tumours (2016)', '']],
    },
  },
};
EXTRA.lungs = {
  conditions: { hamartoma: { label: 'Hamartoma', b: 'B', parts: ['LLL'], growth: { kind: 'tumour', seed: [7.8, -4, 1.5], r0: 0.2, r1: 1.2, stretch: [1, 1, 1], blob: 3 } } },
  conds: {
    hamartoma: {
      t: 'Pulmonary hamartoma', s: 'The commonest benign lung tumour: a mix of cartilage, fat and connective tissue.',
      k: ['Usually a single peripheral nodule found by chance in adults.', 'CT showing fat and “popcorn” calcification is diagnostic, so biopsy or surgery is often unnecessary.'],
      g: ['Grows very slowly and does not spread.'],
      ss: 'A harmless lump in the lung made of cartilage and fat.', sk: ['Not cancer.', 'Usually needs only a scan to confirm.'],
      sg: ['It grows very slowly or not at all.'],
      size: { text: 'Benign: no staging. A solid nodule without benign features is managed by size and risk (Fleischner Society guidelines).' },
      src: [['Fleischner Society guidelines for incidental pulmonary nodules (2017)', '']],
    },
  },
};
EXTRA.pancreas = {
  conditions: { serous: { label: 'Serous cystadenoma', b: 'B', parts: ['Body'], growth: { kind: 'tumour', seed: [0.3, 1.6, 0.7], r0: 0.3, r1: 2.0, stretch: [1, 1, 1], blob: 5 } } },
  conds: {
    serous: {
      t: 'Serous cystadenoma', s: 'Benign cystic pancreatic tumour, typically in older women (the “grandmother lesion”).',
      k: ['Honeycomb (microcystic) look with a central scar and calcification on CT or MRI.', 'Almost never becomes cancer, so surgery is only for symptoms or diagnostic doubt.', 'Multiple ones are linked to von Hippel–Lindau disease.'],
      g: ['Grows slowly over years; large ones can press on the bile duct or stomach.'],
      ss: 'A harmless sponge-like cyst in the pancreas.', sk: ['Almost never turns into cancer.', 'Usually just watched.'],
      sg: ['It grows slowly over many years.'],
      size: { text: 'Benign: no staging; size alone is not a reason for surgery.' },
      src: [['European evidence-based guidelines on pancreatic cystic neoplasms (Gut 2018)', '']],
    },
  },
};
