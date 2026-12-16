// NeuroLens - study notes for medical students.
// Educational summaries only: check against your textbooks and current guidelines.
// Each entry: title, sub (one line), key (3-4 hover bullets), sections ([heading, [bullets]]).

const brainLobe = (name, side, o) => ({
  title: `${side === 'L' ? 'Left' : 'Right'} ${name} lobe`,
  sub: o.sub,
  key: o.key(side),
  sections: o.sections(side),
});

const FRONTAL = {
  sub: 'Anterior to the central sulcus, above the lateral (Sylvian) fissure.',
  key: s => [
    'Precentral gyrus = primary motor cortex (controls the opposite side of the body).',
    s === 'L' ? "Broca's area (inferior frontal gyrus, BA 44/45) sits here in most people (left-dominant)." : 'Prefrontal cortex: planning, judgement, personality.',
    'Blood: ACA (medial surface, leg area) and MCA (lateral surface, face and arm).',
  ],
  sections: s => [
    ['Anatomy', ['Motor strip (precentral gyrus), premotor and supplementary motor areas, prefrontal cortex, frontal eye fields.',
      s === 'L' ? "Broca's area: dominant hemisphere in about 95% of right-handers." : 'Non-dominant frontal lobe: prosody and attention.']],
    ['Blood supply', ['Anterior cerebral artery: medial surface (leg and foot).', 'Middle cerebral artery: lateral convexity (face, arm, Broca).']],
    ['Lesion signs', ['Contralateral weakness (upper motor neurone pattern).', 'Disinhibition, apathy, poor executive function; primitive reflexes may return.',
      s === 'L' ? 'Expressive (Broca) aphasia: non-fluent speech, comprehension relatively spared.' : 'Gaze deviation toward the lesion (frontal eye field).']],
  ],
};
const PARIETAL = {
  sub: 'Posterior to the central sulcus, above the temporal lobe.',
  key: s => [
    'Postcentral gyrus = primary somatosensory cortex (opposite side of the body).',
    s === 'L' ? 'Dominant lesion: Gerstmann syndrome (agraphia, acalculia, finger agnosia, left-right confusion).' : 'Non-dominant lesion: hemispatial neglect of the left side.',
    'Optic radiation passes deep here: lesion gives an inferior quadrantanopia ("pie on the floor").',
  ],
  sections: s => [
    ['Anatomy', ['Primary somatosensory cortex, superior and inferior parietal lobules, angular and supramarginal gyri.']],
    ['Blood supply', ['MCA (lateral), ACA (medial strip).']],
    ['Lesion signs', ['Cortical sensory loss: astereognosis, impaired two-point discrimination.',
      s === 'L' ? 'Gerstmann syndrome (angular gyrus), apraxia.' : 'Neglect, anosognosia, dressing apraxia.', 'Contralateral inferior homonymous quadrantanopia.']],
  ],
};
const TEMPORAL = {
  sub: 'Below the lateral fissure; hippocampus and amygdala lie medially.',
  key: s => [
    "Heschl's gyrus = primary auditory cortex.",
    s === 'L' ? "Wernicke's area (posterior superior temporal gyrus): language comprehension." : 'Non-dominant side: recognising faces, music and tone of voice.',
    "Meyer's loop runs here: lesion gives a superior quadrantanopia (\"pie in the sky\").",
  ],
  sections: s => [
    ['Anatomy', ['Superior, middle and inferior temporal gyri; medial temporal lobe (hippocampus, amygdala, uncus).']],
    ['Blood supply', ['MCA (lateral surface), PCA (inferior and medial surfaces).']],
    ['Lesion signs', [s === 'L' ? 'Receptive (Wernicke) aphasia: fluent but meaningless speech, poor comprehension.' : 'Prosopagnosia, amusia.',
      'Memory impairment (hippocampus); complex partial seizures (temporal lobe epilepsy).', 'Uncal herniation can compress CN III: fixed dilated pupil.']],
  ],
};
const OCCIPITAL = {
  sub: 'Posterior pole of the hemisphere, behind the parieto-occipital sulcus.',
  key: () => [
    'Primary visual cortex (V1) lines the calcarine sulcus.',
    'Blood: posterior cerebral artery.',
    'Lesion: contralateral homonymous hemianopia, often with macular sparing (MCA collateral supply to the pole).',
  ],
  sections: () => [
    ['Anatomy', ['V1 (striate cortex) and visual association areas (V2-V5).']],
    ['Blood supply', ['PCA (from the basilar artery); occipital pole also gets MCA branches.']],
    ['Lesion signs', ['Homonymous hemianopia with macular sparing.', 'Bilateral lesions: cortical blindness; Anton syndrome (denial of blindness).']],
  ],
};

export const PARTS = {
  brain: {
    ...Object.fromEntries(['L', 'R'].flatMap(s => [
      [`Frontal_${s}`, brainLobe('frontal', s, FRONTAL)], [`Parietal_${s}`, brainLobe('parietal', s, PARIETAL)],
      [`Temporal_${s}`, brainLobe('temporal', s, TEMPORAL)], [`Occipital_${s}`, brainLobe('occipital', s, OCCIPITAL)]])),
    Cerebellum: {
      title: 'Cerebellum', sub: 'In the posterior cranial fossa, below the tentorium cerebelli.',
      key: ['Coordinates movement on the SAME side of the body.', 'Blood: SCA, AICA, PICA.',
        'Signs (DANISH): dysdiadochokinesia, ataxia, nystagmus, intention tremor, slurred speech, hypotonia.'],
      sections: [
        ['Anatomy', ['Vermis (midline, gait and trunk) and hemispheres (limbs); connects via three peduncles.']],
        ['Blood supply', ['Superior cerebellar, anterior inferior cerebellar and posterior inferior cerebellar arteries.']],
        ['Tumours', ['Children: pilocytic astrocytoma, medulloblastoma (vermis), ependymoma (4th ventricle).', 'Adults: metastases, haemangioblastoma (von Hippel-Lindau).']],
      ],
    },
    Brainstem: {
      title: 'Brainstem', sub: 'Midbrain, pons and medulla, linking the cerebrum to the spinal cord.',
      key: ['Holds cranial nerve nuclei III-XII and the main motor and sensory tracts.', 'Lesions give "crossed" signs: same-side cranial nerve, opposite-side body.',
        'Blood: vertebrobasilar system.'],
      sections: [
        ['Anatomy', ['Midbrain: CN III-IV. Pons: CN V-VIII. Medulla: CN IX-XII.', 'Reticular activating system maintains consciousness.']],
        ['Blood supply', ['Vertebral and basilar arteries with their perforating branches.']],
        ['Tumours', ['Diffuse midline glioma, H3 K27-altered (formerly DIPG): mainly children, poor prognosis.']],
      ],
    },
    PituitaryRegion: {
      title: 'Pituitary gland (sella turcica)', sub: 'Sits in the sella turcica of the sphenoid, just below the optic chiasm.',
      key: ['Anterior lobe makes GH, PRL, ACTH, TSH, FSH and LH; posterior lobe releases ADH and oxytocin.',
        'Optic chiasm lies directly above: upward growth causes bitemporal hemianopia.', 'Blood: hypophyseal arteries and the hypophyseal portal system.'],
      sections: [
        ['Anatomy', ['Adenohypophysis (anterior, from Rathke pouch) and neurohypophysis (posterior, neural tissue).', 'Cavernous sinuses lie on each side (CN III, IV, V1, V2, VI and the internal carotid).']],
        ['Blood supply', ['Superior and inferior hypophyseal arteries; portal veins carry hypothalamic releasing hormones.']],
        ['Clinical', ['Mass effect: headache, bitemporal hemianopia, hypopituitarism.', 'Pituitary apoplexy (haemorrhage or infarction) is an emergency.']],
      ],
    },
  },

  kidney: {
    Cortex: {
      title: 'Renal cortex', sub: 'Outer layer of the kidney under the fibrous capsule.',
      key: ['Contains glomeruli, proximal and distal convoluted tubules.', 'Renal columns (of Bertin) extend between the pyramids.',
        'Kidneys are retroperitoneal, about T12-L3; the right sits a little lower because of the liver.'],
      sections: [
        ['Anatomy', ['About 1 million nephrons per kidney.', 'Surrounded by perirenal fat and renal (Gerota) fascia.']],
        ['Physiology', ['Kidneys receive about 20-25% of cardiac output.', 'Proximal tubule reabsorbs about two thirds of filtered sodium and water.']],
        ['Clinical', ['Clear cell renal cell carcinoma arises from proximal tubule cells.', 'Cortical cysts are common with age (Bosniak classification on CT).']],
      ],
    },
    Medulla: {
      title: 'Renal medulla (pyramids)', sub: '8-18 cone-shaped pyramids whose tips (papillae) point into the minor calyces.',
      key: ['Loops of Henle and collecting ducts concentrate urine (countercurrent multiplication).',
        'Each papilla drains into a minor calyx.', 'Papillary necrosis: NSAIDs, diabetes, sickle cell disease, pyelonephritis.'],
      sections: [
        ['Anatomy', ['Outer and inner medulla; vasa recta keep the medullary concentration gradient.']],
        ['Physiology', ['ADH inserts aquaporin-2 into collecting duct cells to concentrate urine.']],
        ['Clinical', ['Medullary sponge kidney predisposes to stones.', 'Many stones start as Randall plaques at the papillary tips.']],
      ],
    },
    Collecting: {
      title: 'Collecting system (calyces and pelvis)', sub: 'Minor calyces join into 2-3 major calyces, which form the renal pelvis.',
      key: ['Lined by urothelium (transitional epithelium).', 'Common site for kidney stones to sit or form.',
        'Pelviureteric junction is the first narrowing where stones lodge.'],
      sections: [
        ['Anatomy', ['Renal sinus holds the pelvis, calyces, vessels and fat.']],
        ['Clinical', ['Hydronephrosis: dilated calyces and pelvis from obstruction.', 'Upper-tract urothelial carcinoma (smoking, aristolochic acid).', 'Staghorn calculus fills the pelvis and calyces.']],
      ],
    },
    Ureter: {
      title: 'Ureter', sub: 'Muscular tube, about 25-30 cm long, from the renal pelvis to the bladder (shown shortened).',
      key: ['Three narrowings where stones stick: pelviureteric junction, pelvic brim (crossing the iliac vessels), vesicoureteric junction.',
        'Moves urine by peristalsis.', '"Water under the bridge": passes under the uterine artery / vas deferens.'],
      sections: [
        ['Anatomy', ['Runs on psoas major, crosses the iliac bifurcation, enters the bladder obliquely (anti-reflux valve).']],
        ['Blood supply', ['Segmental: renal, gonadal, aortic, iliac and vesical branches.']],
        ['Clinical', ['Renal colic: loin-to-groin pain.', 'At risk in hysterectomy and colorectal surgery.']],
      ],
    },
    RenalArtery: {
      title: 'Renal artery', sub: 'Branches from the abdominal aorta at about L1-L2.',
      key: ['Right renal artery passes behind the IVC.', 'Divides into segmental END arteries: blockage causes wedge infarcts.',
        'Renal artery stenosis: atherosclerosis (older) or fibromuscular dysplasia (young women).'],
      sections: [
        ['Anatomy', ['Hilum order, front to back: vein, artery, pelvis.', 'Accessory renal arteries are common.']],
        ['Clinical', ['Renovascular hypertension activates the renin-angiotensin system.', 'ACE inhibitors can drop GFR in bilateral stenosis.']],
      ],
    },
    RenalVein: {
      title: 'Renal vein', sub: 'Drains into the inferior vena cava.',
      key: ['Left renal vein is longer and passes between the aorta and SMA (nutcracker syndrome).',
        'Left renal vein receives the left gonadal and left adrenal veins.', 'Renal cell carcinoma can grow into the renal vein and IVC.'],
      sections: [
        ['Clinical', ['Left RCC blocking the left renal vein can cause a left varicocele that does not empty when lying down.', 'Renal vein thrombosis: nephrotic syndrome (membranous nephropathy).']],
      ],
    },
    Adrenal: {
      title: 'Adrenal gland', sub: 'Caps the upper pole of the kidney, inside the renal fascia.',
      key: ['Cortex zones: glomerulosa (aldosterone), fasciculata (cortisol), reticularis (androgens): "salt, sugar, sex".',
        'Medulla makes adrenaline and noradrenaline.', 'Incidental adrenal masses are common on CT.'],
      sections: [
        ['Blood supply', ['Superior, middle and inferior suprarenal arteries; single vein (left into the left renal vein, right into the IVC).']],
        ['Clinical', ['Adenoma (Conn or Cushing syndrome), phaeochromocytoma, adrenocortical carcinoma, metastases.']],
      ],
    },
  },

  liver: {
    RightLobe: {
      title: 'Liver: right lobe', sub: 'Anatomical right lobe, to the right of the falciform ligament.',
      key: ['Functional (Couinaud) right liver = segments V-VIII, divided from the left by Cantlie\'s line (gallbladder fossa to IVC).',
        'Dual supply: portal vein about 75% of inflow, hepatic artery about 25%.', 'Drains via hepatic veins into the IVC.'],
      sections: [
        ['Anatomy', ['Eight Couinaud segments, each with its own portal triad: useful for surgical resection.', 'Bare area contacts the diaphragm with no peritoneum.']],
        ['Microscopy', ['Lobules around central veins; zone 3 (centrilobular) is most sensitive to hypoxia and paracetamol toxicity.']],
        ['Clinical', ['Riedel lobe: a normal tongue-like downward extension.', 'Liver biopsy is usually taken from the right lobe.']],
      ],
    },
    LeftLobe: {
      title: 'Liver: left lobe', sub: 'Anatomical left lobe (segments II-III), left of the falciform ligament.',
      key: ['Functional left liver = segments II, III and IV.', 'Caudate lobe (segment I) drains straight into the IVC, so it is spared and enlarges in Budd-Chiari syndrome.',
        'Lies in front of the stomach.'],
      sections: [
        ['Anatomy', ['Falciform ligament carries the ligamentum teres (remnant of the umbilical vein).', 'Quadrate lobe (IVb) sits beside the gallbladder.']],
        ['Clinical', ['Left lateral sectionectomy (II-III) is used in living-donor transplant for children.']],
      ],
    },
    Gallbladder: {
      title: 'Gallbladder', sub: 'Pear-shaped sac in a fossa on the underside of the liver.',
      key: ['Stores and concentrates bile; holds about 30-50 mL.', "Calot's triangle: cystic duct, common hepatic duct, liver edge; contains the cystic artery.",
        "Murphy's sign: inspiration stops when pressing the right upper quadrant (acute cholecystitis)."],
      sections: [
        ['Anatomy', ['Fundus, body, neck (Hartmann pouch), cystic duct with spiral valves of Heister.']],
        ['Blood supply', ['Cystic artery, usually from the right hepatic artery.']],
        ['Clinical', ['Gallstones, acute cholecystitis, gallbladder carcinoma (porcelain gallbladder, large stones).', 'Fundus surface marking: 9th costal cartilage, mid-clavicular line.']],
      ],
    },
    BileDuct: {
      title: 'Cystic and common bile ducts', sub: 'Cystic duct joins the common hepatic duct to form the common bile duct (CBD).',
      key: ['CBD runs in the free edge of the lesser omentum with the hepatic artery and portal vein (portal triad).',
        'Passes behind the duodenum and through the pancreatic head to the ampulla of Vater.', 'Normal CBD diameter is about 6 mm or less.'],
      sections: [
        ['Clinical', ['Choledocholithiasis: stones in the CBD cause obstructive jaundice.', 'Ascending cholangitis: Charcot triad (fever, RUQ pain, jaundice); urgent ERCP.']],
      ],
    },
    PortalVein: {
      title: 'Portal vein', sub: 'Formed behind the neck of the pancreas by the superior mesenteric and splenic veins.',
      key: ['Carries nutrient-rich blood from the gut and spleen: about 75% of liver inflow.',
        'Portal hypertension opens portosystemic shunts: oesophageal varices, caput medusae, rectal varices.', 'Normal portal pressure gradient is under 5 mmHg.'],
      sections: [
        ['Clinical', ['Commonest cause of portal hypertension: cirrhosis.', 'Portal vein thrombosis is linked to cirrhosis, HCC and clotting disorders.']],
      ],
    },
    IVC: {
      title: 'Inferior vena cava (retrohepatic)', sub: 'Runs in a groove on the back of the liver.',
      key: ['Receives the three hepatic veins just below the diaphragm.', 'Budd-Chiari syndrome: blocked hepatic venous outflow (ascites, hepatomegaly, pain).',
        'Pierces the diaphragm at T8.'],
      sections: [['Clinical', ['Can be invaded by HCC or by renal cell carcinoma from below.']]],
    },
  },

  lungs: {
    RUL: {
      title: 'Right upper lobe', sub: 'Above the horizontal fissure (4th costal cartilage) and the oblique fissure.',
      key: ['Apex rises 2-3 cm above the medial third of the clavicle.', 'Pancoast (superior sulcus) tumour here can cause Horner syndrome and arm pain.',
        'Aspiration while lying down often reaches its posterior segment.'],
      sections: [
        ['Anatomy', ['Three segments: apical, posterior, anterior.', 'Right lung: 3 lobes and 10 bronchopulmonary segments.']],
        ['Clinical', ['Reactivation tuberculosis favours the apical and posterior segments.']],
      ],
    },
    RML: {
      title: 'Right middle lobe', sub: 'Wedge between the horizontal and oblique fissures, at the front.',
      key: ['Best heard at the front of the right chest, about the 4th-6th ribs.', 'Middle lobe syndrome: recurrent collapse from a narrow, compressible bronchus.',
        'Consolidation here blurs the right heart border on chest X-ray (silhouette sign).'],
      sections: [['Anatomy', ['Two segments: lateral and medial.']]],
    },
    RLL: {
      title: 'Right lower lobe', sub: 'Below and behind the oblique fissure.',
      key: ['Most common site for aspiration when upright: the right main bronchus is wider, shorter and more vertical.',
        'Best heard from the back.', 'Consolidation blurs the right hemidiaphragm, not the heart border.'],
      sections: [['Anatomy', ['Superior segment plus four basal segments.']]],
    },
    LUL: {
      title: 'Left upper lobe (with lingula)', sub: 'Above and in front of the oblique fissure; includes the lingula.',
      key: ['The lingula is the left-sided equivalent of the right middle lobe.', 'Cardiac notch on its front edge makes room for the heart.',
        'Lingular consolidation blurs the left heart border.'],
      sections: [['Anatomy', ['Left lung: 2 lobes and 8-10 segments (some segments fuse).']]],
    },
    LLL: {
      title: 'Left lower lobe', sub: 'Below and behind the oblique fissure.',
      key: ['Collapse gives a "sail sign" behind the heart on chest X-ray.', 'Consolidation blurs the left hemidiaphragm.',
        'Oblique fissure runs from about T3 behind to the 6th costal cartilage in front.'],
      sections: [['Anatomy', ['Superior segment plus basal segments.']]],
    },
    Airways: {
      title: 'Trachea and bronchi', sub: 'Trachea runs from C6 (cricoid) to the carina at about T4/T5 (sternal angle).',
      key: ['C-shaped cartilage rings; lined by pseudostratified ciliated columnar epithelium.',
        'Right main bronchus is wider, shorter and more vertical: inhaled objects usually go right.', 'Central tumours (small cell, squamous) arise near here.'],
      sections: [
        ['Blood supply', ['Bronchial arteries (from the aorta) feed the airways; pulmonary arteries carry blood for gas exchange.']],
        ['Clinical', ['Bronchoscopy reaches lesions in the main and lobar bronchi.', 'Widened carinal angle can suggest enlarged subcarinal nodes or left atrial enlargement.']],
      ],
    },
  },

  pancreas: {
    Head: {
      title: 'Head of pancreas (with uncinate process)', sub: 'In the C-loop of the duodenum, to the right of the superior mesenteric vessels.',
      key: ['The common bile duct runs through its back: head tumours cause painless jaundice.',
        'Uncinate process hooks behind the superior mesenteric vein.', 'Blood: superior (coeliac) and inferior (SMA) pancreaticoduodenal arteries.'],
      sections: [
        ['Anatomy', ['Neck lies in front of the portal vein / SMV confluence.']],
        ['Clinical', ['60-70% of pancreatic ductal adenocarcinomas start in the head.', 'Pancreaticoduodenectomy (Whipple) removes the head with the duodenum.']],
      ],
    },
    Body: {
      title: 'Body of pancreas', sub: 'Crosses the spine at about L1-L2, in front of the aorta and SMA.',
      key: ['Lies behind the stomach, separated by the lesser sac.', 'Splenic artery runs a wavy course along its upper border.',
        'Exocrine acini secrete about 1.5 L of enzyme-rich juice a day.'],
      sections: [
        ['Clinical', ['Pseudocysts form in the lesser sac after pancreatitis.', 'Body/tail cancers present late, often with back pain.']],
      ],
    },
    Tail: {
      title: 'Tail of pancreas', sub: 'Runs in the splenorenal ligament to the hilum of the spleen.',
      key: ['Has the highest density of islets of Langerhans.', 'At risk of injury during splenectomy (pancreatic fistula).',
        'Blood: branches of the splenic artery.'],
      sections: [['Clinical', ['Distal pancreatectomy (often with splenectomy) for tail tumours.']]],
    },
    PancDuct: {
      title: 'Main pancreatic duct (Wirsung)', sub: 'Runs the length of the gland and joins the CBD at the ampulla of Vater.',
      key: ['Opens at the major duodenal papilla in D2, controlled by the sphincter of Oddi.',
        'Accessory duct (Santorini) opens at the minor papilla.', '"Double duct sign": CBD and pancreatic duct both dilated, suspicious for a head tumour.'],
      sections: [['Clinical', ['Pancreas divisum: ducts fail to fuse; a cause of recurrent pancreatitis.', 'Normal duct calibre is about 3 mm or less.']]],
    },
    BileDuct: {
      title: 'Common bile duct (distal)', sub: 'Passes behind the duodenum and through the pancreatic head.',
      key: ['Joins the pancreatic duct at the ampulla of Vater.', 'Compressed early by pancreatic head masses.', 'Gallstones lodged at the ampulla can cause gallstone pancreatitis.'],
      sections: [['Clinical', ['ERCP with stenting relieves obstructive jaundice.']]],
    },
    Duodenum: {
      title: 'Duodenum', sub: 'C-shaped first part of the small intestine (about 25 cm), wrapped around the pancreatic head.',
      key: ['Four parts; D1 is partly intraperitoneal, the rest retroperitoneal.', 'Major papilla (ampulla of Vater) is in D2.',
        'Posterior D1 ulcers can erode the gastroduodenal artery and bleed heavily.'],
      sections: [['Clinical', ['Duodenal atresia (double bubble sign) is linked to Down syndrome.']]],
    },
  },
};

export const CONDITIONS = {
  brain: {
    glioma: {
      title: 'Glioma', sub: 'Tumours of glial cells; glioblastoma is the most common primary malignant brain tumour in adults.',
      key: ['WHO CNS5 (2021) groups adult gliomas by IDH and 1p/19q status, not only by histology.',
        'MRI: glioblastoma is ring-enhancing with central necrosis and oedema; can cross the corpus callosum ("butterfly").',
        'Treatment: maximal safe resection, then radiotherapy with temozolomide (Stupp protocol).'],
      sections: [
        ['Types', ['Astrocytoma, IDH-mutant (grades 2-4).', 'Oligodendroglioma, IDH-mutant and 1p/19q-codeleted (grades 2-3).', 'Glioblastoma, IDH-wildtype (grade 4).']],
        ['Presentation', ['Headache, seizures, focal deficits, personality change, raised intracranial pressure.']],
        ['Pathology', ['Glioblastoma: pseudopalisading necrosis and microvascular proliferation.']],
        ['Prognosis', ['Glioblastoma median survival is around 15 months with standard treatment.', 'MGMT promoter methylation predicts benefit from temozolomide.']],
      ],
    },
    meningioma: {
      title: 'Meningioma', sub: 'The most common primary intracranial tumour overall (about a third), arising from arachnoid cap cells.',
      key: ['Most are benign (WHO grade 1) and slow-growing; more common in women.', 'MRI: extra-axial, dural-based, evenly enhancing mass with a "dural tail"; may calcify.',
        'Risk factors: prior radiation, neurofibromatosis type 2.'],
      sections: [
        ['Pathology', ['Whorled cells and psammoma bodies.', 'Grades 1-3 (atypical and anaplastic are less common).']],
        ['Management', ['Small, symptom-free tumours are often watched with serial MRI.', 'Surgery (extent graded by Simpson), radiotherapy or radiosurgery.']],
      ],
    },
    pituitary: {
      title: 'Pituitary adenoma (PitNET)', sub: 'Benign tumour of the anterior pituitary; now termed pituitary neuroendocrine tumour.',
      key: ['Microadenoma under 1 cm; macroadenoma 1 cm or more.', 'Prolactinoma is the most common functioning type: first-line treatment is a dopamine agonist (cabergoline).',
        'Mass effect: bitemporal hemianopia, headache, hypopituitarism.'],
      sections: [
        ['Hormone excess', ['Prolactin: galactorrhoea, amenorrhoea, low libido.', 'GH: acromegaly (gigantism in children).', 'ACTH: Cushing disease.']],
        ['Management', ['Transsphenoidal surgery for most non-prolactinomas.', 'Pituitary apoplexy needs urgent steroids and assessment.']],
      ],
    },
  },
  kidney: {
    stones: {
      title: 'Kidney stones (nephrolithiasis)', sub: 'Lifetime risk is roughly 10%, higher in men.',
      key: ['Calcium oxalate is the most common type (calcium stones make up about 80%).', 'Non-contrast CT KUB is the gold-standard test.',
        'Infected, obstructed kidney is an emergency: decompress with a stent or nephrostomy.'],
      sections: [
        ['Types', ['Calcium oxalate / phosphate: radio-opaque.', 'Uric acid: radiolucent on X-ray, seen on CT; acidic urine, gout.', 'Struvite: urease-producing bacteria (Proteus), staghorn calculi.', 'Cystine: hexagonal crystals, inherited.']],
        ['Presentation', ['Renal colic (loin-to-groin pain), haematuria, nausea; fever if infected.']],
        ['Management', ['Under 5 mm: usually pass spontaneously.', 'Distal ureteric 5-10 mm: alpha-blocker (tamsulosin) medical expulsive therapy.', 'Larger: shock-wave lithotripsy, ureteroscopy; renal stones over 2 cm: percutaneous nephrolithotomy (PCNL).']],
      ],
    },
    rcc: {
      title: 'Renal cell carcinoma', sub: 'About 90% of kidney cancers in adults; clear cell type is most common.',
      key: ['Clear cell RCC arises from the proximal tubule and is linked to VHL (chromosome 3p) loss.', 'Classic triad (haematuria, flank pain, mass) occurs in only about 10%.',
        'Can grow into the renal vein and IVC; paraneoplastic polycythaemia, hypercalcaemia, Stauffer syndrome.'],
      sections: [
        ['Risk factors', ['Smoking, obesity, hypertension, von Hippel-Lindau, acquired cystic disease on dialysis.']],
        ['Imaging', ['Enhancing solid renal mass on contrast CT; often found incidentally.']],
        ['Staging (TNM 8)', ['T1a 4 cm or less, T1b over 4-7 cm, T2 over 7 cm (confined to kidney), T3 into major veins or perinephric fat, T4 beyond Gerota fascia.']],
        ['Management', ['Partial nephrectomy for small tumours, radical nephrectomy for larger.', 'Metastatic: immunotherapy combinations and tyrosine kinase inhibitors; resistant to conventional chemotherapy.']],
      ],
    },
  },
  liver: {
    hcc: {
      title: 'Hepatocellular carcinoma', sub: 'The most common primary liver cancer.',
      key: ['Usually arises in cirrhosis; chronic hepatitis B can cause it without cirrhosis.', 'Surveillance in cirrhosis: ultrasound (with or without AFP) every 6 months.',
        'In a cirrhotic liver, arterial enhancement with washout on CT/MRI can diagnose it without biopsy (LI-RADS).'],
      sections: [
        ['Risk factors', ['Cirrhosis of any cause, hepatitis B and C, alcohol, metabolic fatty liver disease, aflatoxin.']],
        ['Transplant (Milan criteria)', ['One tumour up to 5 cm, or up to 3 tumours each up to 3 cm, with no vascular invasion or spread.']],
        ['Management', ['Resection, ablation (small tumours), transplant, TACE.', 'Advanced: systemic therapy such as atezolizumab plus bevacizumab.']],
      ],
    },
    mets: {
      title: 'Liver metastases', sub: 'In Western countries, far more common than primary liver cancer.',
      key: ['Colorectal cancer is the most common source (spread via the portal vein).', 'Usually multiple lesions.',
        'Selected colorectal liver metastases can be cured by resection.'],
      sections: [
        ['Common primaries', ['Colorectal, breast, lung, pancreas, stomach, melanoma, neuroendocrine.']],
        ['Imaging', ['Contrast CT or MRI; often low-density lesions, sometimes "target" appearance.']],
      ],
    },
    gallstones: {
      title: 'Gallstones (cholelithiasis)', sub: 'Present in about 10-15% of adults in Western countries.',
      key: ['Most are cholesterol stones; pigment stones occur with haemolysis, cirrhosis or infection.', 'About 80% never cause symptoms.',
        'Ultrasound is first-line: echogenic focus with acoustic shadowing.'],
      sections: [
        ['Risk factors', ['Female sex, age, obesity, pregnancy, rapid weight loss, family history.']],
        ['Complications', ['Biliary colic, acute cholecystitis, choledocholithiasis, cholangitis, gallstone pancreatitis, gallstone ileus.']],
        ['Management', ['Laparoscopic cholecystectomy for symptomatic stones.', 'ERCP for stones in the common bile duct.']],
      ],
    },
  },
  lungs: {
    adeno: {
      title: 'Lung adenocarcinoma', sub: 'The most common lung cancer overall, and in people who never smoked.',
      key: ['Usually peripheral, often in the upper lobes.', 'Test for driver mutations (EGFR, ALK, ROS1, KRAS G12C and others): targeted drugs exist.',
        'Immunohistochemistry: TTF-1 and napsin A positive.'],
      sections: [
        ['Work-up', ['CT chest and upper abdomen, PET-CT, tissue biopsy; brain MRI for higher stages.']],
        ['Staging (TNM 8, size)', ['T1a 1 cm or less, T1b over 1-2 cm, T1c over 2-3 cm, T2a over 3-4 cm, T2b over 4-5 cm, T3 over 5-7 cm, T4 over 7 cm.']],
        ['Management', ['Early stage: lobectomy, or stereotactic radiotherapy (SBRT) if unfit for surgery.', 'Advanced: targeted therapy or immunotherapy based on biomarkers (including PD-L1).']],
      ],
    },
    central: {
      title: 'Small cell lung cancer', sub: 'About 15% of lung cancers; strongly linked to smoking.',
      key: ['Arises centrally near the main airways and grows fast; most cases have spread at diagnosis.', 'Neuroendocrine: synaptophysin, chromogranin and CD56 positive.',
        'Paraneoplastic: SIADH, ectopic ACTH (Cushing), Lambert-Eaton syndrome.'],
      sections: [
        ['Staging', ['Described as limited or extensive stage (TNM also used).']],
        ['Presentation', ['Cough, haemoptysis, weight loss; superior vena cava obstruction.']],
        ['Management', ['Platinum plus etoposide chemotherapy, with immunotherapy for extensive stage; radiotherapy for limited stage.']],
      ],
    },
    mets: {
      title: 'Lung metastases', sub: 'The lungs are among the most common sites of metastatic spread.',
      key: ['Typically several round nodules ("cannonball" pattern).', 'Common sources: kidney, colorectal, breast, sarcoma, testicular cancer.',
        'Lymphangitic carcinomatosis is a different pattern of spread along lymphatics.'],
      sections: [['Management', ['Depends on the primary cancer; selected few metastases can be removed (metastasectomy).']]],
    },
  },
  pancreas: {
    head: {
      title: 'Pancreatic ductal adenocarcinoma (head)', sub: 'About 90% of pancreatic cancers; most start in the head.',
      key: ['Classic presentation: painless obstructive jaundice and weight loss.', "Courvoisier sign: palpable, non-tender gallbladder with jaundice.",
        'Pancreatic-protocol CT; "double duct sign"; CA 19-9 is not a screening test.'],
      sections: [
        ['Risk factors', ['Smoking, chronic pancreatitis, diabetes, obesity, family history (for example BRCA2).']],
        ['Other signs', ['New-onset diabetes, migratory thrombophlebitis (Trousseau sign).']],
        ['Staging (TNM 8, size)', ['T1 2 cm or less, T2 over 2-4 cm, T3 over 4 cm; T4 involves the coeliac axis, SMA or common hepatic artery.']],
        ['Management', ['Resectable: Whipple procedure with chemotherapy.', 'Overall 5-year survival is only about 10-13%.']],
      ],
    },
    tail: {
      title: 'Pancreatic neuroendocrine tumour (tail)', sub: 'A small share of pancreatic tumours; most are non-functional.',
      key: ['Functional types: insulinoma (Whipple triad), gastrinoma (Zollinger-Ellison), glucagonoma (necrolytic migratory erythema).',
        'Hypervascular on arterial-phase CT; somatostatin-receptor PET (Ga-68 DOTATATE).', 'Associated with MEN1.'],
      sections: [
        ['Grading', ['Ki-67 index: G1 under 3%, G2 3-20%, G3 over 20%.']],
        ['Management', ['Surgery (distal pancreatectomy for tail tumours); somatostatin analogues for advanced disease.', 'Small incidental non-functional tumours (under 2 cm) may be watched.']],
      ],
    },
  },
};

// Short, size-based note under the diameter readout (one factor in staging, never the whole story)
export function sizeNote(organ, cond, d, count) {
  const lung = d <= 1 ? 'T1a' : d <= 2 ? 'T1b' : d <= 3 ? 'T1c' : d <= 4 ? 'T2a' : d <= 5 ? 'T2b' : d <= 7 ? 'T3' : 'T4';
  const rules = {
    'brain/glioma': () => 'Glioma grade depends on histology and molecular markers, not size.',
    'brain/meningioma': () => d < 3 ? 'Small and symptom-free meningiomas are often watched.' : 'Larger meningiomas are more likely to need treatment.',
    'brain/pituitary': () => d < 1 ? 'Microadenoma (under 1 cm).' : d >= 4 ? 'Giant adenoma (4 cm or more).' : 'Macroadenoma (1 cm or more).',
    'kidney/stones': () => d < 0.5 ? 'Under 5 mm: usually passes on its own.' : d < 1 ? '5-10 mm: may pass; medical expulsive therapy is an option for distal ureteric stones.' : d <= 2 ? 'Over 1 cm: usually needs a procedure (lithotripsy or ureteroscopy).' : 'Over 2 cm: PCNL is often considered.',
    'kidney/rcc': () => d <= 4 ? 'Size range of T1a (4 cm or less), if confined to the kidney.' : d <= 7 ? 'Size range of T1b (over 4-7 cm), if confined.' : d <= 10 ? 'Size range of T2a (over 7-10 cm), if confined.' : 'Size range of T2b (over 10 cm), if confined.',
    'liver/hcc': () => d <= 2 ? 'Single and 2 cm or less: BCLC very early stage (with preserved liver function).' : d <= 5 ? 'Single and 5 cm or less: within Milan criteria.' : 'Single tumour over 5 cm: outside Milan criteria.',
    'liver/mets': () => `${count} lesion${count === 1 ? '' : 's'} visible.`,
    'liver/gallstones': () => d >= 3 ? 'Stones of 3 cm or more are linked to a higher gallbladder cancer risk.' : 'Size alone does not decide surgery; symptoms do.',
    'lungs/adeno': () => `Size range of ${lung} (TNM 8), before nodes and spread are considered.`,
    'lungs/central': () => 'Small cell lung cancer is staged as limited or extensive, not mainly by size.',
    'lungs/mets': () => `${count} nodule${count === 1 ? '' : 's'} visible.`,
    'pancreas/head': () => d <= 2 ? 'Size range of T1 (2 cm or less).' : d <= 4 ? 'Size range of T2 (over 2-4 cm).' : 'Size range of T3 (over 4 cm).',
    'pancreas/tail': () => d < 2 ? 'Non-functional and under 2 cm: may be watched.' : 'Over 2 cm: surgery is usually advised.',
  };
  const f = rules[`${organ}/${cond}`];
  return f ? f() : '';
}
