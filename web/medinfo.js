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
    WhiteMatter: {
      title: 'White matter', sub: 'Myelinated nerve fibres (axons) under the cortex; the arbor vitae is the white core of the cerebellum.',
      key: ['Association fibres link areas in one hemisphere, commissural fibres cross to the other, projection fibres run to the brainstem and cord.',
        'Looks white because of myelin (fatty insulation), which speeds up signals.', 'Blood: deep perforating and medullary branches of the cerebral arteries.'],
      sections: [
        ['Anatomy', ['Internal capsule carries motor and sensory fibres between the cortex and brainstem.', 'Arbor vitae ("tree of life"): the branching white matter seen when the cerebellum is cut.']],
        ['Tumours', ['Diffuse gliomas spread along white-matter tracts.', 'Primary CNS lymphoma and metastases often lie near the grey-white junction.']],
      ],
    },
    CorpusCallosum: {
      title: 'Corpus callosum', sub: 'The largest commissure: about 200 million axons joining the two hemispheres.',
      key: ['Parts: rostrum, genu, body and splenium.', 'Lets the hemispheres share information.', 'Blood: pericallosal branches of the anterior cerebral artery; splenium from the PCA.'],
      sections: [
        ['Tumours', ['"Butterfly glioma": a glioblastoma crossing the corpus callosum into both hemispheres.', 'Primary CNS lymphoma also crosses the midline here.']],
      ],
    },
    Thalamus: {
      title: 'Thalamus', sub: 'Paired egg-shaped grey matter on each side of the third ventricle.',
      key: ['Relays almost all sensory input (except smell) to the cortex.', 'Helps control sleep, alertness and attention.', 'Blood: thalamoperforating and thalamogeniculate branches of the PCA.'],
      sections: [
        ['Anatomy', ['Nuclei include VPL (body sensation), VPM (face), LGN (vision) and MGN (hearing).']],
        ['Tumours', ['Thalamic gliomas (often diffuse midline glioma in children and young adults) and primary CNS lymphoma.']],
      ],
    },
    BasalGanglia: {
      title: 'Basal ganglia', sub: 'Caudate nucleus, putamen and globus pallidus (with the nucleus accumbens), deep in each hemisphere.',
      key: ['Select and smooth voluntary movement; also habits and reward.', "Loss of dopamine input causes Parkinson's disease; caudate damage in Huntington's disease.",
        'Blood: lenticulostriate branches of the middle cerebral artery.'],
      sections: [
        ['Tumours', ['Gliomas, lymphoma and metastases; germinomas can arise here in young people.']],
      ],
    },
    Hippocampus: {
      title: 'Hippocampus and amygdala', sub: 'In the medial temporal lobe, curving along the floor of the lateral ventricle\'s temporal horn.',
      key: ['Hippocampus: forming new memories (damaged early in Alzheimer\'s disease).', 'Amygdala: fear and emotional memory.', 'A common source of temporal lobe epilepsy.'],
      sections: [
        ['Tumours', ['Low-grade epilepsy-associated tumours such as DNET and ganglioglioma; diffuse gliomas.']],
      ],
    },
    Ventricles: {
      title: 'Ventricles', sub: 'Two lateral ventricles, the third and the fourth ventricle, joined by narrow channels.',
      key: ['Choroid plexus makes about 500 ml of cerebrospinal fluid (CSF) a day.', 'CSF flows lateral -> third -> aqueduct -> fourth ventricle -> around the brain and cord.',
        'A blockage causes hydrocephalus (raised pressure).'],
      sections: [
        ['Tumours', ['Ependymoma (fourth ventricle in children), choroid plexus tumours, colloid cyst of the third ventricle, central neurocytoma.']],
      ],
    },
    Arteries: {
      title: 'Arteries of the brain', sub: 'Internal carotid and vertebral arteries join at the circle of Willis.',
      key: ['Anterior cerebral artery: inner surface of frontal and parietal lobes.', 'Middle cerebral artery: most of the outer surface (most strokes).',
        'Posterior cerebral artery: occipital lobe and lower temporal lobe.'],
      sections: [
        ['In this model', ['The arteries at the base come from a real MR angiogram; the surface branches are traced along the real folds in the usual pattern.']],
        ['Tumours', ['Meningiomas and pituitary tumours can wrap around the carotid arteries; haemangioblastomas are full of blood vessels.']],
      ],
    },
    Veins: {
      title: 'Veins and venous sinuses', sub: 'Superficial veins drain upward into the dural venous sinuses.',
      key: ['Superior sagittal sinus runs along the top midline.', 'Straight, transverse and sigmoid sinuses lead to the internal jugular veins.',
        'Bridging veins can tear with head injury (subdural haematoma).'],
      sections: [
        ['Tumours', ['Parasagittal meningiomas can grow into and block the superior sagittal sinus.']],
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
      key: ['Microadenoma under 10 mm; macroadenoma 10 mm or more; giant adenoma about 40 mm or more.', 'Prolactinoma is the most common functioning type: first-line treatment is a dopamine agonist (cabergoline).',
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
        ['Management', ['Ureteric stones of 5 mm or less pass on their own in about 68% of cases; 5-10 mm in about 47%.', 'Uncomplicated ureteric stones of 10 mm or less can be observed; distal ones can be offered an alpha-blocker (medical expulsive therapy).', 'Kidney stones of 1-2 cm: shock-wave lithotripsy or ureteroscopy; over 2 cm: percutaneous nephrolithotomy (PCNL) first line.']],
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
        ['Size', ['Stones of 3 cm or more carry roughly a tenfold higher gallbladder cancer risk than stones under 1 cm.']],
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
        ['Management', ['Surgery (distal pancreatectomy for tail tumours); somatostatin analogues for advanced disease.', 'Incidental non-functional tumours of 2 cm or smaller may be watched in selected patients (ENETS, NCCN).']],
      ],
    },
  },
};

// Short, size-based note under the diameter readout (one factor in staging, never the whole story).
// d = greatest dimension in cm (the measurement TNM uses); thresholds checked against the sources below.
export function sizeNote(organ, cond, d, count) {
  const lung = d <= 1 ? 'T1a' : d <= 2 ? 'T1b' : d <= 3 ? 'T1c' : d <= 4 ? 'T2a' : d <= 5 ? 'T2b' : d <= 7 ? 'T3' : 'T4';
  const rules = {
    'brain/glioma': () => 'Glioma grade depends on histology and molecular markers, not size.',
    'brain/meningioma': () => 'No fixed size cut-off: symptoms, growth and location guide treatment; small symptom-free tumours are often watched with MRI.',
    'brain/pituitary': () => d < 1 ? 'Microadenoma (under 10 mm).' : d >= 4 ? 'Giant adenoma (about 40 mm or more).' : 'Macroadenoma (10 mm or more).',
    'kidney/stones': () => d <= 0.5 ? 'Ureteric stones of 5 mm or less pass on their own in about 68% of cases.' : d <= 1 ? '5-10 mm: about 47% pass on their own; distal ureteric stones of 10 mm or less can be offered alpha-blocker therapy.' : d <= 2 ? 'Over 1 cm: unlikely to pass; kidney stones of 1-2 cm are treated with lithotripsy or ureteroscopy.' : 'Over 2 cm: PCNL is first-line treatment for a kidney stone this size.',
    'kidney/rcc': () => d <= 4 ? 'Size range of T1a (4 cm or less), if confined to the kidney.' : d <= 7 ? 'Size range of T1b (over 4 cm up to 7 cm), if confined.' : d <= 10 ? 'Size range of T2a (over 7 cm up to 10 cm), if confined.' : 'Size range of T2b (over 10 cm), if confined.',
    'liver/hcc': () => d <= 2 ? 'Single tumour of 2 cm or less: BCLC very early stage (0), if liver function is preserved.' : d <= 5 ? 'Single tumour of 5 cm or less: within the Milan criteria for transplant.' : 'Single tumour over 5 cm: outside the Milan criteria.',
    'liver/mets': () => `${count} lesion${count === 1 ? '' : 's'} visible.`,
    'liver/gallstones': () => d >= 3 ? 'At 3 cm or more, gallbladder cancer risk is roughly 10 times that with stones under 1 cm.' : 'Under 3 cm: size alone does not decide surgery; symptoms do.',
    'lungs/adeno': () => `Size range of ${lung} (TNM 8; size cut-offs unchanged in TNM 9), before nodes and spread are considered.`,
    'lungs/central': () => 'Small cell lung cancer is staged as limited or extensive, not mainly by size.',
    'lungs/mets': () => `${count} nodule${count === 1 ? '' : 's'} visible.`,
    'pancreas/head': () => d <= 2 ? 'Size range of T1 (2 cm or less).' : d <= 4 ? 'Size range of T2 (over 2 cm up to 4 cm).' : 'Size range of T3 (over 4 cm).',
    'pancreas/tail': () => d <= 2 ? 'Non-functioning and 2 cm or smaller: guidelines allow surveillance in selected patients.' : 'Over 2 cm: resection is generally recommended.',
  };
  const f = rules[`${organ}/${cond}`];
  return f ? f() : '';
}

// Where the size thresholds come from
export const SIZE_SOURCES = {
  'brain/pituitary': ['StatPearls: Pituitary adenoma', 'https://www.ncbi.nlm.nih.gov/books/NBK554451/'],
  'kidney/stones': ['AUA surgical guideline; passage-rate meta-analysis', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4707902'],
  'kidney/rcc': ['AJCC 8th edition (PathologyOutlines)', 'https://pathologyoutlines.com/topic/kidneytumormalignantstaging.html'],
  'liver/hcc': ['Milan criteria and BCLC 2022', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10565545'],
  'liver/gallstones': ['Best evidence topic: large gallstones', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7777178'],
  'lungs/adeno': ['IASLC 8th edition T categories', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6178296'],
  'pancreas/head': ['AJCC 8th edition (American Cancer Society)', 'https://www.cancer.org/cancer/types/pancreatic-cancer/detection-diagnosis-staging/staging.html'],
  'pancreas/tail': ['Small non-functioning PNENs: guidelines review', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9821009'],
};

// One published, de-identified case report per condition (summarised; read the original for details)
export const CASES = {
  'brain/glioma': {
    points: ['77-year-old man with about 3 months of confusion, word-finding difficulty, slurred speech, memory lapses and irritability.',
      'MRI: 2.5 x 2.4 x 2.7 cm cystic, ring-enhancing mass with central necrosis in the left temporal lobe, with about 6 mm midline shift.',
      'Gross total resection: glioblastoma, IDH-wildtype. Radiotherapy to 60 Gy; temozolomide stopped after 2 weeks because of low platelets.',
      'Rapid cognitive decline; he died about 4 months after diagnosis. Autopsy also showed Lewy body disease.'],
    teach: 'A left temporal tumour shows up as language and memory problems. Older patients often tolerate the Stupp protocol poorly.',
    cite: 'Wong ET et al. Lewy body disease as a potential negative outcome modifier of glioblastoma treatment: a case report. BMC Neurology 2023;23:257.',
    url: 'https://doi.org/10.1186/s12883-023-03313-4' },
  'brain/meningioma': {
    points: ['35-year-old woman with loss of consciousness, urinary incontinence and 2 months of impulsiveness and irritability; right arm and leg weakness.',
      'X-ray and CT: large calcified left frontal extra-axial mass with enlarged meningeal artery grooves. MRI: dural-based enhancing mass with a dural tail.',
      'Craniotomy and total removal (347 g): psammomatous meningioma, WHO grade 1.',
      'Symptoms gradually improved; no recurrence on MRI at 6 months.'],
    teach: 'A frontal mass can present as a personality change. Slow growth lets meningiomas become very large before causing symptoms.',
    cite: 'Khairy S, Orz Y. Giant meningioma in skull radiograph. BMJ Case Reports 2017:bcr2017220833.',
    url: 'https://doi.org/10.1136/bcr-2017-220833' },
  'brain/pituitary': {
    points: ['28-year-old man with 2 years of headaches and blurred vision, behavioural change and weight gain; bitemporal field defect and low testosterone.',
      'MRI: 76 mm pituitary mass (a giant adenoma). Prolactin 158,700 uU/mL (normal 58-254).',
      'First operated on as a suspected craniopharyngioma; then cabergoline up to 5 mg/week after a poor response to bromocriptine; second operation for cyst regrowth.',
      'At 10 years: prolactin down about 97% and vision recovered, but he needs hormone replacement and has ongoing seizures.'],
    teach: 'Check prolactin before operating on a sellar mass: very high levels point to a prolactinoma, which is usually treated with medicine first.',
    cite: 'Fernandes V, Santos MJ, Almeida R, Marques O. Ten-year follow-up of a giant prolactinoma. BMJ Case Reports 2015:bcr2015212221.',
    url: 'https://doi.org/10.1136/bcr-2015-212221' },
  'kidney/stones': {
    points: ['45-year-old man with intermittent dull loin pain for several years; pus cells in the urine.',
      'X-ray and ultrasound: 10 x 7.5 cm staghorn stone filling the right renal pelvis and upper and middle calyces, plus a 2.7 x 2.3 cm lower-calyx stone; hydronephrotic kidney.',
      'Single-puncture percutaneous nephrolithotomy (3 hours), with a stent and nephrostomy tube.',
      'Stones cleared; uneventful recovery and discharge within a few days.'],
    teach: 'Staghorn stones can grow silently for years. Stones over 2 cm in the kidney are treated with PCNL first.',
    cite: 'Gavande PM, Gavande HP. Extra-large renal calculi removal using single puncture percutaneous nephrolithotomy. Urology Annals 2019;11(2):214-216.',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6476204/' },
  'kidney/rcc': {
    points: ['57-year-old man with a cough; chest CT showed a lung nodule and, by chance, a right kidney mass.',
      'MRI: 11.4 x 12.2 x 13 cm tumour with tumour thrombus up the IVC to the level of the liver (Mayo level III). Lung biopsy: clear cell RCC.',
      'About 26 months of pembrolizumab plus axitinib shrank the kidney tumour to 6.2 x 4.5 cm and cleared the lung nodule.',
      'Radical nephrectomy, adrenalectomy, partial hepatectomy and IVC resection: no viable cancer left (pathological complete response).'],
    teach: 'RCC likes to grow into the renal vein and IVC. Venous extension makes it T3 whatever its size, and lung spread makes it stage IV.',
    cite: 'Wong R et al. Pembrolizumab and axitinib induced pathological complete response in metastatic clear cell renal cell carcinoma with inferior vena cava thrombus: a case report. SAGE Open Medical Case Reports 2025;13.',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11694286/' },
  'liver/hcc': {
    points: ['Man with hepatitis B-related cirrhosis. At age 60 a 9 cm HCC was found in the right lobe and segments 7/8 were resected (well-differentiated HCC).',
      'One year later it recurred in the left lateral segment and was treated with radiofrequency ablation.',
      'Nine years after the first diagnosis it recurred again as a rare variant (with osteoclast-like giant cells); after treatment there was no recurrence for 1.5 years.'],
    teach: 'A single 9 cm tumour is outside the Milan criteria (one tumour up to 5 cm). HCC often recurs, so surveillance continues for life.',
    cite: 'Tsukimoto M et al. Recurrent hepatocellular carcinoma with osteoclast-like giant cells: a case report. Journal of Medical Case Reports 2022;16:142.',
    url: 'https://doi.org/10.1186/s13256-022-03355-1' },
  'liver/mets': {
    points: ['34-year-old woman with sigmoid colon adenocarcinoma and about 50 liver metastases, with no other spread.',
      '12 cycles of chemotherapy with bevacizumab (FOLFIRINOX, then FOLFIRI); 28 lesions were still visible afterwards.',
      'One operation: sigmoid colectomy, liver resection (segment VI and half of V), five wedge resections and radiofrequency ablation of 13 more lesions.',
      'No recurrence on imaging 10 months after surgery.'],
    teach: 'For colorectal liver metastases, the number of lesions alone no longer rules out surgery; leaving enough healthy liver is what matters.',
    cite: 'Kykalos S, Vergadis C, Garoufalia Z, Sotiropoulos GC. Treatment of colon cancer with multiple liver metastases. Proceedings (Baylor University Medical Center) 2019;33(1).',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6988693/' },
  'liver/gallstones': {
    points: ['47-year-old man treated as an emergency for gallstone disease.',
      'Laparoscopic cholecystectomy removed a 12 cm gallbladder holding a single stone of 8.7 x 4.2 x 3.4 cm (178 g).',
      'The procedure was completed safely without converting to open surgery.'],
    teach: 'Stones over about 3 cm carry a higher gallbladder cancer risk, and giant stones make laparoscopic surgery technically harder.',
    cite: 'Alfehaid M. Laparoscopic cholecystectomy for a giant gallstone: a case report. Cureus 2022;14(11):e31546.',
    url: 'https://doi.org/10.7759/cureus.31546' },
  'lungs/adeno': {
    points: ['45-year-old man who had never smoked, with metastatic lung adenocarcinoma.',
      'Two sequencing panels found no targetable change, and the cancer progressed on chemo-immunotherapy.',
      'Broader testing found a rare EGFR-RAD51 fusion; osimertinib gave a dramatic response that was still holding about a year later.'],
    teach: 'In never-smokers, search hard for driver alterations: EGFR changes are found in over half of non-small cell lung cancers in this group.',
    cite: 'Lai SY, Richardson NH, Tran M, Hanna NH, Shields MD. Adenocarcinoma harboring EGFR-RAD51 fusion treated with osimertinib: a case report. JTO Clinical and Research Reports 2024;5(4):100652.',
    url: 'https://doi.org/10.1016/j.jtocrr.2024.100652' },
  'lungs/central': {
    points: ['54-year-old woman, 18 pack-year smoker, with 3 weeks of vertigo, headache, nausea and vomiting and a worsening cough.',
      'Sodium 100 mEq/L (normal 135-145) with low osmolality: SIADH.',
      'CT: right perihilar mass. Bronchoscopic biopsy: small cell carcinoma (TTF-1, CD56, synaptophysin positive; Ki-67 90%). PET: spread to lymph nodes and bone.',
      'Sodium was raised slowly with hypertonic saline, fluid restriction and salt; it normalised only after etoposide-cisplatin chemotherapy began.'],
    teach: 'Severe unexplained hyponatraemia in a smoker should prompt a search for small cell lung cancer. Correct sodium slowly to avoid osmotic demyelination.',
    cite: 'Oliveira N, San Martin F, Amorim R. SIADH and lung small cell carcinoma: a clinical case. Cureus 2025.',
    url: 'https://doi.org/10.7759/cureus.97425' },
  'lungs/mets': {
    points: ['62-year-old woman found unresponsive at home, in kidney failure with a high potassium.',
      'Chest X-ray: many large, round lung nodules ("cannonball" metastases). CT: a large bladder mass.',
      'Biopsy: high-grade transitional cell (urothelial) carcinoma.',
      'She chose hospice and palliative care.'],
    teach: 'Cannonball nodules mean blood-borne spread. Look for a primary in the kidney, bladder, bowel, testis or a sarcoma.',
    cite: 'Ammannagari N, Polu V. "Cannon ball" pulmonary metastases. BMJ Case Reports 2013:bcr2012008158.',
    url: 'https://doi.org/10.1136/bcr-2012-008158' },
  'pancreas/head': {
    points: ['65-year-old woman with 1 week of painless jaundice; raised bilirubin, alkaline phosphatase and GGT.',
      'CT: low-enhancing mass in the pancreatic head; the body and tail were congenitally absent (dorsal pancreatic agenesis).',
      'Pancreatoduodenectomy (Whipple), which here removed the whole pancreas.',
      'Pathology: pT1 N0 ductal adenocarcinoma (2 cm or less) with clear margins; she then needed insulin for diabetes.'],
    teach: 'Painless jaundice plus a head mass is the classic picture. Blocking the bile duct can reveal a head tumour while it is still small (T1).',
    cite: 'Julianov AE, Saroglu AS. Pancreatic head cancer in a patient with complete agenesis of dorsal pancreas. Hepatobiliary Surgery and Nutrition 2019;8(3):327-328.',
    url: 'https://doi.org/10.21037/hbsn.2019.03.22' },
  'pancreas/tail': {
    points: ['Patient with chronic alcoholic pancreatitis, operated on for a delayed traumatic rupture of the spleen.',
      'A 1.5 cm non-functioning neuroendocrine tumour was found by chance in the pancreatic tail.',
      'Distal splenopancreatectomy: well-differentiated tumour confined to the pancreas.'],
    teach: 'Most pancreatic NETs are non-functioning and found incidentally. At 2 cm or less, guidelines allow watching selected patients; here surgery was already under way.',
    cite: 'Surlin V et al. Incidental intraoperative discovery of a pancreatic neuroendocrine tumor associated with chronic pancreatitis. Diagnostic Pathology 2012;7:132.',
    url: 'https://doi.org/10.1186/1746-1596-7-132' },
};

// ---------------------------------------------------------------------------------------
// How each condition grows and spreads (Med student level). Figures come from the linked
// studies; general statements follow standard pathology texts (see REFERENCES).
// ---------------------------------------------------------------------------------------
export const GROWTH = {
  'brain/glioma': [
    'Diffusely infiltrative: tumour cells migrate along white-matter tracts, around blood vessels and under the ependyma, so cells lie beyond the enhancing edge seen on MRI. That is why even a "complete" resection usually recurs.',
    'Can cross the corpus callosum to the other hemisphere ("butterfly" glioma).',
    'Recurrence is usually local, within the brain. Spread outside the nervous system is rare: about 0.4-2% of glioblastomas.'],
  'brain/meningioma': [
    'Grows from arachnoid cap cells on the dura and expands slowly, pushing on the brain rather than infiltrating it.',
    'Symptom-free meningiomas typically grow about 2-4 mm a year (linear growth); some stop growing, a few grow fast.',
    'Can thicken or invade the overlying skull (hyperostosis on CT). Brain invasion counts as a criterion for WHO grade 2 on its own.',
    'About 81% are grade 1, 17% grade 2 and under 2% grade 3.'],
  'brain/pituitary': [
    'Expands out of the sella: upward through the diaphragma sellae toward the optic chiasm (suprasellar extension, seen in about three quarters of surgical cases).',
    'Sideways into the cavernous sinus (Knosp grade 3-4 means invasion), seen in roughly 10-40% of surgical series; downward into the sphenoid sinus.',
    'Cavernous sinus invasion is the commonest reason surgery cannot remove the whole tumour.'],
  'kidney/stones': [
    'Stones form when urine is supersaturated with a salt (most often calcium oxalate); crystals nucleate, grow and stick together.',
    'Many calcium oxalate stones begin attached to the tips of the papillae, then break off into the collecting system.',
    'Infection stones (struvite) from urease-producing bacteria can grow quickly to fill the pelvis and calyces (staghorn).',
    'Stones that move into the ureter lodge at its three narrowings and cause colic and obstruction.'],
  'kidney/rcc': [
    'Grows as an expanding mass in the cortex, then breaks out into perinephric or renal sinus fat (T3a).',
    'Characteristically grows into the renal vein and on up the IVC as a tumour thrombus (in roughly 4-10% of cases).',
    'About a third of patients have metastases at diagnosis. In clear cell RCC the commonest sites are lung (about 70% of patients with metastases), lymph nodes (45%), bone (32%), liver (18%) and adrenal (10%).'],
  'liver/hcc': [
    'Spreads inside the liver through portal vein branches, producing satellite nodules (intrahepatic metastases).',
    'Progression runs from capsular invasion to extracapsular invasion, then vascular invasion, then intrahepatic metastasis.',
    'Risk rises with size: in one surgical series portal vein invasion went from about 28% at 1-2 cm to about 59% at 5-10 cm.',
    'Outside the liver, lung is the most common site, then lymph nodes, bone and adrenal glands.'],
  'liver/mets': [
    'The liver filters blood from the gut through the portal vein (plus the hepatic artery), so it catches circulating tumour cells, especially from bowel, stomach and pancreas.',
    'About 20-25% of people with colorectal cancer develop liver metastases; 15-25% of those are present at diagnosis.',
    'Liver metastases are present at diagnosis in about 40% of pancreatic, 16% of colorectal and 13% of lung cancers (population data).'],
  'liver/gallstones': [
    'Three classic steps: bile becomes supersaturated with cholesterol (the liver secretes too much), cholesterol nucleates into crystals, and crystals are retained and grow into stones.',
    'Crystals nucleate in mucin gel on the gallbladder wall; poor gallbladder emptying (hypomotility) lets them stay and enlarge.',
    'Stones may later pass into the cystic duct or common bile duct, causing colic, cholecystitis, cholangitis or pancreatitis.'],
  'lungs/adeno': [
    'Early or in situ tumours spread along intact alveolar walls (lepidic pattern). Invasive patterns are acinar, papillary, micropapillary and solid; micropapillary and solid behave more aggressively.',
    'Spreads by lymphatics to hilar and mediastinal nodes and by blood to brain, bone, adrenal glands and liver.',
    'About 57% of lung adenocarcinomas are metastatic when found. Brain metastases are especially common in EGFR- and ALK-driven tumours.'],
  'lungs/central': [
    'Grows around the central bronchi, often under the lining, with bulky hilar and mediastinal nodes.',
    'Spreads through the blood very early; liver and brain are common sites (liver more often than with other lung cancer types).',
    'Very high proliferation (Ki-67 often 80-90% or more) explains its fast doubling and early relapse.'],
  'lungs/mets': [
    'Tumour cells from almost any organ reach the lungs through the venous blood and pulmonary arteries, so the lungs act as the first capillary filter.',
    'This gives several round, well-defined nodules in both lungs ("cannonball" pattern).',
    'A different pattern, lymphangitic carcinomatosis, spreads along lung lymphatics (classically breast, stomach and lung primaries).'],
  'pancreas/head': [
    'Perineural invasion is found in about 70-100% of tumours, more than in any other solid cancer, and causes back pain.',
    'Grows into nearby vessels (superior mesenteric artery and vein, portal vein, coeliac axis); vessel contact decides whether it can be removed.',
    'Spreads early to lymph nodes, liver (present at diagnosis in about 40% of pancreatic cancers) and peritoneum.'],
  'pancreas/tail': [
    'Usually grows slowly, so tail tumours can become large before causing symptoms.',
    'The liver is the main site of spread: about 18% of pancreatic NETs have liver metastases at diagnosis (SEER data).',
    'Tumour size, grade (Ki-67) and nodal spread predict liver metastases.'],
};

// Sources for the GROWTH figures, plus standard textbooks and guidelines
export const REFERENCES = {
  core: ['Robbins & Cotran Pathologic Basis of Disease, 10th edition (Kumar, Abbas, Aster)',
    "Gray's Anatomy for Students / Moore's Clinically Oriented Anatomy",
    'AJCC Cancer Staging Manual, 8th edition (lung: IASLC 9th edition, same size cut-offs)'],
  'brain/glioma': [['WHO Classification of CNS Tumours, 5th ed. (2021) and EANO glioma guideline', ''], ['Extraneural glioblastoma metastasis review', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8153825']],
  'brain/meningioma': [['EANO meningioma guideline (2021)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8563316'], ['Meningioma growth and grading review', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6123887']],
  'brain/pituitary': [['StatPearls: Pituitary adenoma', 'https://www.ncbi.nlm.nih.gov/books/NBK554451/'], ['Knosp and Hardy grading in 228 cases', 'https://pubmed.ncbi.nlm.nih.gov/35127519/']],
  'kidney/stones': [['EAU urolithiasis guideline', 'https://uroweb.org/guidelines/urolithiasis'], ['AUA surgical management guideline', 'https://www.auanet.org/guidelines/guidelines/kidney-stones-surgical-management-guideline']],
  'kidney/rcc': [['Metastatic sites by RCC subtype (JAMA Netw Open 2021)', 'https://pmc.ncbi.nlm.nih.gov/articles/7821027'], ['EAU renal cell carcinoma guideline', 'https://uroweb.org/guidelines/renal-cell-carcinoma']],
  'liver/hcc': [['Portal invasion and intrahepatic metastasis by size', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8237791'], ['BCLC 2022 / Milan criteria review', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10565545']],
  'liver/mets': [['StatPearls: Hepatic metastasis', 'https://www.ncbi.nlm.nih.gov/books/NBK553118/'], ['Liver metastasis at diagnosis, population study', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7269791']],
  'liver/gallstones': [['Pathogenesis of cholesterol gallstones (update)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8118137'], ['Large gallstones and cancer risk', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7777178']],
  'lungs/adeno': [['WHO Classification of Thoracic Tumours, 5th ed. (2021)', ''], ['Metastasis patterns in lung adenocarcinoma (SEER)', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10082283/'], ['Progression and metastasis of lung cancer (review)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4821869']],
  'lungs/central': [['Progression and metastasis of lung cancer (review)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4821869'], ['Extrathoracic metastasis by lung cancer type', 'https://www.mdpi.com/1718-7729/29/11/691']],
  'lungs/mets': [['Robbins: lung tumours and metastases', ''], ['"Cannon ball" metastases case', 'https://doi.org/10.1136/bcr-2012-008158']],
  'pancreas/head': [['Perineural invasion in PDAC (review)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6678884'], ['AJCC 8th ed. pancreas staging', 'https://www.cancer.org/cancer/types/pancreatic-cancer/detection-diagnosis-staging/staging.html']],
  'pancreas/tail': [['Liver metastasis in pancreatic NETs (SEER, 2025)', 'https://www.frontiersin.org/journals/medicine/articles/10.3389/fmed.2025.1533132/epub'], ['Small non-functioning PNENs: guidelines', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9821009']],
};

// ---------------------------------------------------------------------------------------
// "Simple" reading level: plain-language versions for anyone (no medical background needed)
// ---------------------------------------------------------------------------------------
const lobeSimple = (what, side) => ({ sub: what[0], key: what.slice(1).concat(side) });
export const SIMPLE_PARTS = {
  brain: {
    Frontal_L: lobeSimple(['The front of the brain, behind your forehead.', 'Helps you plan, decide and control your behaviour.', 'Moves the right side of your body.'], 'In most people it also helps you speak.'),
    Frontal_R: lobeSimple(['The front of the brain, behind your forehead.', 'Helps you plan, decide and control your behaviour.', 'Moves the left side of your body.'], 'Damage here can change personality.'),
    Parietal_L: lobeSimple(['The top-back part of the brain.', 'Feels touch, pain and temperature from the right side.'], 'Helps with reading, writing and numbers.'),
    Parietal_R: lobeSimple(['The top-back part of the brain.', 'Feels touch, pain and temperature from the left side.'], 'Helps you know where things are around you.'),
    Temporal_L: lobeSimple(['The side of the brain, just above your ear.', 'Hearing and memory.'], 'Helps you understand words.'),
    Temporal_R: lobeSimple(['The side of the brain, just above your ear.', 'Hearing and memory.'], 'Helps you recognise faces and music.'),
    Occipital_L: lobeSimple(['The very back of the brain.', 'Turns signals from your eyes into pictures.'], 'Handles what you see on your right side.'),
    Occipital_R: lobeSimple(['The very back of the brain.', 'Turns signals from your eyes into pictures.'], 'Handles what you see on your left side.'),
    Cerebellum: { sub: 'The "little brain" at the back, under the main brain.', key: ['Keeps your balance.', 'Makes your movements smooth and steady.'] },
    Brainstem: { sub: 'The stalk that joins the brain to the spinal cord.', key: ['Runs automatic jobs like breathing and heartbeat.', 'All messages between brain and body pass through it.'] },
    WhiteMatter: { sub: 'The wiring under the grey surface.', key: ['Made of nerve fibres that carry messages between brain areas.', 'It looks white because the fibres are wrapped in fat (myelin).'] },
    CorpusCallosum: { sub: 'A thick bridge between the left and right brain.', key: ['Lets the two halves of the brain talk to each other.'] },
    Thalamus: { sub: 'Two egg-shaped centres deep in the middle of the brain.', key: ['A relay station: passes what you see, hear and feel on to the right part of the brain.', 'Helps control sleep and being awake.'] },
    BasalGanglia: { sub: 'Groups of nerve cells deep inside the brain.', key: ['Help you start and smooth your movements.', 'Problems here cause Parkinson\'s disease.'] },
    Hippocampus: { sub: 'Curled structures deep in the side of the brain.', key: ['The hippocampus stores new memories.', 'The amygdala handles fear and strong feelings.'] },
    Ventricles: { sub: 'Fluid-filled spaces inside the brain.', key: ['Make the clear fluid (CSF) that cushions the brain.', 'If the fluid is blocked, pressure builds up in the head.'] },
    Arteries: { sub: 'The red tubes: blood vessels bringing fresh blood.', key: ['They bring oxygen and food to the brain.', 'A blocked artery causes a stroke.'] },
    Veins: { sub: 'The purple tubes: blood vessels taking used blood away.', key: ['They drain into big channels (sinuses) and then to the neck.'] },
    PituitaryRegion: { sub: 'A pea-sized gland under the brain, behind your eyes.', key: ['The "master gland": it tells other glands what hormones to make.', 'It sits right under the nerves for vision, so a growth here can affect eyesight.'] },
  },
  kidney: {
    Cortex: { sub: 'The outer layer of the kidney.', key: ['Holds about a million tiny filters that clean your blood.'] },
    Medulla: { sub: 'Cone-shaped areas inside the kidney.', key: ['Concentrate the filtered fluid into urine.'] },
    Collecting: { sub: 'The funnel inside the kidney that collects urine.', key: ['Kidney stones often sit here.'] },
    Ureter: { sub: 'The tube that carries urine down to the bladder.', key: ['A stone stuck here causes very bad pain.'] },
    RenalArtery: { sub: 'The pipe that brings blood into the kidney.', key: ['About a fifth of all the blood your heart pumps goes to the kidneys.'] },
    RenalVein: { sub: 'The pipe that takes cleaned blood back to the heart.', key: ['Kidney cancer can grow along it.'] },
    Adrenal: { sub: 'A small gland sitting on top of the kidney.', key: ['Makes stress and salt hormones, like adrenaline and cortisol.'] },
  },
  liver: {
    RightLobe: { sub: 'The big right side of the liver.', key: ['Stores energy, makes bile for digestion and clears toxins.'] },
    LeftLobe: { sub: 'The smaller left side of the liver.', key: ['Does the same jobs as the right side.'] },
    Gallbladder: { sub: 'A small bag under the liver.', key: ['Stores bile and squeezes it out after a fatty meal.'] },
    BileDuct: { sub: 'The tube that carries bile to the gut.', key: ['If it gets blocked, the skin turns yellow (jaundice).'] },
    PortalVein: { sub: 'The big vein bringing blood from the gut to the liver.', key: ['Lets the liver process everything you absorb from food.'] },
    IVC: { sub: 'The large vein behind the liver that returns blood to the heart.', key: ['The liver drains straight into it.'] },
  },
  lungs: {
    RUL: { sub: 'Top part of the right lung.', key: ['Reaches up to just above the collarbone.'] },
    RML: { sub: 'Middle part of the right lung.', key: ['Only the right lung has a middle part.'] },
    RLL: { sub: 'Bottom part of the right lung.', key: ['Food or drink that "goes down the wrong way" often ends up here.'] },
    LUL: { sub: 'Top part of the left lung.', key: ['Has a dip to make room for the heart.'] },
    LLL: { sub: 'Bottom part of the left lung.', key: ['Sits on the diaphragm, the main breathing muscle.'] },
    Airways: { sub: 'The windpipe and its two main branches.', key: ['Carry air in and out of the lungs.'] },
  },
  pancreas: {
    Head: { sub: 'The wide end of the pancreas, tucked into the curve of the gut.', key: ['The bile tube runs through it, so a lump here can cause yellow skin.'] },
    Body: { sub: 'The middle of the pancreas, behind the stomach.', key: ['Makes juices that digest food.'] },
    Tail: { sub: 'The thin end of the pancreas, near the spleen.', key: ['Has lots of insulin-making cells.'] },
    PancDuct: { sub: 'The tube running through the pancreas.', key: ['Carries digestive juice into the gut.'] },
    BileDuct: { sub: 'The tube that carries bile from the liver to the gut.', key: ['It passes right through the head of the pancreas.'] },
    Duodenum: { sub: 'The first part of the small intestine.', key: ['Bile and pancreatic juice pour into it here.'] },
  },
};
export const SIMPLE_CONDITIONS = {
  'brain/glioma': { sub: 'A cancer that starts in the brain\'s support cells.', key: ['Its cells creep into nearby brain tissue, so it is hard to remove completely.', 'Can cause headaches, seizures or changes in speech or behaviour.', 'Treated with surgery, radiotherapy and chemotherapy.'],
    grows: ['It sends thin "roots" of cells along the brain\'s wiring, like ivy on a wall.', 'It almost never spreads outside the brain.'] },
  'brain/meningioma': { sub: 'A usually harmless growth from the brain\'s outer covering.', key: ['Most are not cancer and grow very slowly.', 'Small ones are often just watched with scans.', 'Big ones can press on the brain and are removed by surgery.'],
    grows: ['It grows outward like a balloon, pressing on the brain instead of creeping into it.', 'Often only a few millimetres a year.'] },
  'brain/pituitary': { sub: 'A usually harmless growth in the pea-sized hormone gland.', key: ['Can make too much of a hormone, or too little.', 'If it grows upward it can press on the nerves for vision.', 'Many are treated with tablets; others with surgery through the nose.'],
    grows: ['It pushes up out of its little bony cup toward the eye nerves.', 'It can also spread sideways next to big blood vessels.'] },
  'kidney/stones': { sub: 'Hard little pebbles that form from minerals in urine.', key: ['Very common: about 1 in 10 people get one.', 'Tiny stones usually pass out on their own; big ones need treatment.', 'Drinking plenty of water helps prevent them.'],
    grows: ['Minerals in urine form crystals that clump together, like sugar crystals growing in syrup.', 'A stone that moves into the ureter can get stuck and cause sudden, severe pain.'] },
  'kidney/rcc': { sub: 'The most common kidney cancer in adults.', key: ['Often found by chance on a scan done for something else.', 'Small ones can be removed while keeping the rest of the kidney.', 'Newer medicines help even when it has spread.'],
    grows: ['It grows as a ball inside the kidney, then can push out into the fat around it.', 'It can grow along the kidney\'s vein, and spread to the lungs or bones.'] },
  'liver/hcc': { sub: 'A cancer that starts in liver cells.', key: ['Usually happens in a liver already scarred (for example by hepatitis or alcohol).', 'People with a scarred liver get regular ultrasound checks to catch it early.', 'Small ones can be removed, burned away or treated with a transplant.'],
    grows: ['It spreads through the liver\'s own blood vessels, making small "satellite" lumps nearby.', 'The bigger it gets, the more likely it is to spread.'] },
  'liver/mets': { sub: 'Cancer that started somewhere else and spread to the liver.', key: ['Much more common than cancer that starts in the liver.', 'Often comes from the bowel.', 'Some people can still be cured with surgery.'],
    grows: ['Blood from the gut flows through the liver first, so stray cancer cells often get caught there.'] },
  'liver/gallstones': { sub: 'Stones that form in the gallbladder from bile.', key: ['Very common, and most never cause problems.', 'Can cause pain after fatty meals.', 'If they cause trouble, the gallbladder is removed with keyhole surgery.'],
    grows: ['Too much cholesterol in bile forms crystals, and if the gallbladder doesn\'t empty well they build up into stones.'] },
  'lungs/adeno': { sub: 'The most common type of lung cancer.', key: ['Also the most common type in people who have never smoked.', 'Often starts in the outer part of the lung.', 'Tests on the tumour can find a "driver" that a targeted tablet can block.'],
    grows: ['At first it can creep along the walls of the tiny air sacs.', 'Later it can spread to lymph nodes, the brain or the bones.'] },
  'lungs/central': { sub: 'A fast-growing lung cancer, strongly linked to smoking.', key: ['Starts near the big airways in the middle of the chest.', 'Can make hormones that upset salt levels in the body.', 'Usually treated with chemotherapy and immunotherapy.'],
    grows: ['It grows very fast and spreads through the blood early, often before it is found.'] },
  'lungs/mets': { sub: 'Cancer that started somewhere else and spread to the lungs.', key: ['Shows up as several round spots in both lungs.', 'Treatment depends on where the cancer started.'],
    grows: ['All the blood in the body passes through the lungs, so cancer cells in the blood often get stuck there.'] },
  'pancreas/head': { sub: 'The most common pancreatic cancer, often in the head of the gland.', key: ['A lump here can block the bile tube and turn the skin yellow.', 'Often found late, because early on it may cause no symptoms.', 'If it can be removed, a big operation called a Whipple is done.'],
    grows: ['It grows along nerves and around nearby blood vessels.', 'It often spreads to the liver.'] },
  'pancreas/tail': { sub: 'A rarer, usually slower-growing tumour of the hormone-making cells.', key: ['Most don\'t make extra hormones and are found by chance.', 'Very small ones may just be watched.', 'Bigger ones are removed by surgery.'],
    grows: ['It usually grows slowly; if it spreads, it usually goes to the liver.'] },
};
