"""
NeuroLens - 3D half. Re-creates Steps 1-7 from scratch, then saves the .blend (Step 8).

Run (any of):
  blender --background --python neurolens_blender.py -- --out ./neurolens_out
  blender --background --python neurolens_blender.py -- --out ./out --source "MyBrainMesh"
  python3 neurolens_blender.py --out ./neurolens_out        (pip install bpy)
  ...or paste into Blender's Text Editor and press Run (writes to ./neurolens_out
     next to the .blend, or your home folder if unsaved).

Options:
  --source NAME     name of an imported single brain mesh to split by position
                    (it is copied, never modified, and then hidden)
  --no-turntable    skip the 120-frame MP4
  --turntable-res N turntable resolution (default 512)
  --samples N       render samples (default 32)
  --real DIR        build the REAL-ANATOMY brain from the meshes made by tools/real_brain/
                    (segment.py, mesh.py, cortex_fs.py, allen_parts.py, vessels.py): FreeSurfer fsaverage
                    cortex split into lobes, white matter, corpus callosum, thalamus, basal ganglia,
                    hippocampus, ventricles, cerebellum with folia, brainstem (Allen atlas), pituitary,
                    arteries (base from a real MR angiogram) and veins. Real size, coloured like tissue.

Conventions: +Z up, the face points to -Y, the patient's LEFT side is +X.
After running, highlight(["Temporal_L"]) etc. can be called from the Python console.
"""
import bpy, bmesh, math, os, sys, json, struct
from mathutils import Vector, Matrix, noise

# --------------------------------------------------------------------------------------
# Data: geometry layout, colors and metadata for each part
# loc/scale are in "design units" and are normalised later so the brain is 1 unit wide.
# --------------------------------------------------------------------------------------
L, R = +1, -1
PARTS = {
    # name:          (loc, scale, rot_deg_xyz, color, label, function, tumors, gyri)
    "Frontal_L":   ((0.25*L, -0.30, 0.12), (0.23, 0.36, 0.31), (0, 0, 0), (0.80, 0.52, 0.42),
                    "Left frontal lobe",
                    "Planning, decisions, personality and movement of the right side of the body, plus speech production (Broca's area) in most people.",
                    ["glioma", "meningioma"], "cortex"),
    "Frontal_R":   ((0.25*R, -0.30, 0.12), (0.23, 0.36, 0.31), (0, 0, 0), (0.72, 0.45, 0.36),
                    "Right frontal lobe",
                    "Planning, decisions, personality and movement of the left side of the body.",
                    ["glioma", "meningioma"], "cortex"),
    "Parietal_L":  ((0.25*L, 0.17, 0.22), (0.23, 0.30, 0.26), (0, 0, 0), (0.85, 0.75, 0.45),
                    "Left parietal lobe",
                    "Touch and body sensation from the right side, plus reading, writing and number skills.",
                    ["glioma", "meningioma", "metastasis"], "cortex"),
    "Parietal_R":  ((0.25*R, 0.17, 0.22), (0.23, 0.30, 0.26), (0, 0, 0), (0.76, 0.66, 0.38),
                    "Right parietal lobe",
                    "Touch and body sensation from the left side, plus spatial awareness and attention.",
                    ["glioma", "meningioma", "metastasis"], "cortex"),
    "Temporal_L":  ((0.33*L, -0.06, -0.11), (0.15, 0.34, 0.17), (0, 0, 0), (0.50, 0.70, 0.55),
                    "Left temporal lobe",
                    "Memory, language understanding (Wernicke's area) and hearing.",
                    ["glioma"], "cortex"),
    "Temporal_R":  ((0.33*R, -0.06, -0.11), (0.15, 0.34, 0.17), (0, 0, 0), (0.42, 0.62, 0.48),
                    "Right temporal lobe",
                    "Memory, recognising faces and music, and hearing.",
                    ["glioma"], "cortex"),
    "Occipital_L": ((0.20*L, 0.50, 0.05), (0.19, 0.18, 0.22), (0, 0, 0), (0.50, 0.60, 0.80),
                    "Left occipital lobe",
                    "Vision: processes what you see in the right half of your visual field.",
                    ["glioma", "meningioma", "metastasis"], "cortex"),
    "Occipital_R": ((0.20*R, 0.50, 0.05), (0.19, 0.18, 0.22), (0, 0, 0), (0.42, 0.52, 0.72),
                    "Right occipital lobe",
                    "Vision: processes what you see in the left half of your visual field.",
                    ["glioma", "meningioma", "metastasis"], "cortex"),
    "Cerebellum":  ((0.0, 0.42, -0.26), (0.34, 0.19, 0.14), (-12, 0, 0), (0.68, 0.52, 0.72),
                    "Cerebellum",
                    "Balance, posture and the smooth coordination of movement.",
                    ["medulloblastoma", "pilocytic astrocytoma", "hemangioblastoma", "metastasis"], "folia"),
    "Brainstem":   ((0.0, 0.15, -0.33), (0.095, 0.095, 0.21), (-15, 0, 0), (0.62, 0.62, 0.58),
                    "Brainstem",
                    "Breathing, heart rate and consciousness, and the main pathway between the brain and spinal cord.",
                    ["diffuse midline glioma", "glioma"], "smooth"),
    "PituitaryRegion": ((0.0, -0.12, -0.33), (0.05, 0.05, 0.045), (0, 0, 0), (0.85, 0.85, 0.62),
                    "Pituitary region (marker)",
                    "Hormone control of growth, metabolism, stress and reproduction through the pituitary gland.",
                    ["pituitary adenoma", "craniopharyngioma"], "smooth"),
}
LOBES = ["Frontal_L", "Frontal_R", "Parietal_L", "Parietal_R",
         "Temporal_L", "Temporal_R", "Occipital_L", "Occipital_R"]
# Extra parts of the real-anatomy brain (--real). Same tuple layout; loc/scale/rot unused.
REAL_EXTRA = {
    "Cortex_L":    ((0, 0, 0), (1, 1, 1), (0, 0, 0), (0.80, 0.63, 0.59),
                    "Cerebral cortex, left (grey matter)",
                    "The folded outer layer of nerve cells, about 2-4 mm thick. Grooves are sulci, ridges are gyri.",
                    ["glioma", "metastasis"], "cap"),
    "Cortex_R":    ((0, 0, 0), (1, 1, 1), (0, 0, 0), (0.80, 0.63, 0.59),
                    "Cerebral cortex, right (grey matter)",
                    "The folded outer layer of nerve cells, about 2-4 mm thick. Grooves are sulci, ridges are gyri.",
                    ["glioma", "metastasis"], "cap"),
    "WhiteMatter": ((0, 0, 0), (1, 1, 1), (0, 0, 0), (0.94, 0.90, 0.83),
                    "White matter",
                    "Bundles of nerve fibres that connect brain areas to each other and to the spinal cord; the branching white core of the cerebellum is the arbor vitae.",
                    ["glioma", "lymphoma", "metastasis"], "inner"),
    "CorpusCallosum": ((0, 0, 0), (1, 1, 1), (0, 0, 0), (0.95, 0.92, 0.86),
                    "Corpus callosum",
                    "The thick bridge of about 200 million nerve fibres joining the left and right hemispheres.",
                    ["glioma (butterfly glioma)", "lymphoma"], "inner"),
    "Thalamus":    ((0, 0, 0), (1, 1, 1), (0, 0, 0), (0.74, 0.58, 0.55),
                    "Thalamus",
                    "The brain's relay station: passes sight, sound, touch and taste signals on to the cortex, and helps control sleep and alertness.",
                    ["glioma", "lymphoma"], "inner"),
    "BasalGanglia": ((0, 0, 0), (1, 1, 1), (0, 0, 0), (0.71, 0.55, 0.52),
                    "Basal ganglia (caudate, putamen, globus pallidus)",
                    "Deep grey matter that helps start and smooth movements and forms habits; affected in Parkinson's disease.",
                    ["glioma", "lymphoma"], "inner"),
    "Hippocampus": ((0, 0, 0), (1, 1, 1), (0, 0, 0), (0.78, 0.60, 0.56),
                    "Hippocampus and amygdala",
                    "Inside the temporal lobe: the hippocampus forms new memories, the amygdala handles fear and emotion.",
                    ["glioma", "DNET (in young people with seizures)"], "inner"),
    "Ventricles":  ((0, 0, 0), (1, 1, 1), (0, 0, 0), (0.62, 0.80, 0.92),
                    "Ventricles (cerebrospinal fluid)",
                    "Fluid-filled spaces that make and drain cerebrospinal fluid, which cushions the brain.",
                    ["ependymoma", "choroid plexus tumour", "colloid cyst"], "inner"),
    "Arteries":    ((0, 0, 0), (1, 1, 1), (0, 0, 0), (0.72, 0.10, 0.08),
                    "Arteries",
                    "Bring oxygen-rich blood: the carotid and basilar arteries join in the circle of Willis at the base, then the anterior, middle and posterior cerebral arteries spread over the surface. Base arteries are from a real MR angiogram.",
                    [], "vessel"),
    "Veins":       ((0, 0, 0), (1, 1, 1), (0, 0, 0), (0.30, 0.22, 0.46),
                    "Veins and venous sinuses",
                    "Drain used blood: surface veins run up to the superior sagittal sinus, which flows back through the straight, transverse and sigmoid sinuses to the neck.",
                    [], "vessel"),
}
REAL_LAYER = {"WhiteMatter": 1, "CorpusCallosum": 1, "Thalamus": 2, "BasalGanglia": 2, "Hippocampus": 2,
              "Ventricles": 3, "Arteries": 4, "Veins": 5}
REAL_INNER = {"WhiteMatter", "CorpusCallosum", "Thalamus", "BasalGanglia", "Hippocampus", "Ventricles", "Cortex_L", "Cortex_R"}
REAL_CAP = {"WhiteMatter": (0.95, 0.92, 0.86), "CorpusCallosum": (0.96, 0.93, 0.87), "Thalamus": (0.70, 0.55, 0.52),
            "BasalGanglia": (0.67, 0.52, 0.49), "Hippocampus": (0.74, 0.57, 0.53), "Ventricles": (0.74, 0.86, 0.94),
            "Arteries": (0.62, 0.08, 0.06), "Veins": (0.26, 0.18, 0.40), "Brainstem": (0.90, 0.85, 0.78),
            "PituitaryRegion": (0.85, 0.62, 0.55), "Cerebellum": (0.72, 0.56, 0.53)}
REAL_LABEL = {"PituitaryRegion": "Pituitary gland and stalk"}

CLASS_TO_PARTS = {  # simplified, typical-location teaching map (not a diagnosis)
    "glioma":     ["Frontal_L", "Frontal_R", "Temporal_L", "Temporal_R"],
    "meningioma": LOBES,
    "pituitary":  ["PituitaryRegion", "Brainstem"],
    "notumor":    [],
}
GLOW_COLOR = (0.90, 0.07, 0.04)
MUTED_ALPHA = 0.65          # about 35% transparent
SUBDIV = {"cortex": 5, "folia": 5, "smooth": 4}   # bmesh levels: 5 -> 5120 tris, 4 -> 1280

# --------------------------------------------------------------------------------------
def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
    a = {"out": None, "source": None, "turntable": True, "tt_res": 512, "samples": 32, "real": None}
    i = 0
    while i < len(argv):
        k = argv[i]
        if k == "--out": a["out"] = argv[i+1]; i += 1
        elif k == "--source": a["source"] = argv[i+1]; i += 1
        elif k == "--no-turntable": a["turntable"] = False
        elif k == "--turntable-res": a["tt_res"] = int(argv[i+1]); i += 1
        elif k == "--samples": a["samples"] = int(argv[i+1]); i += 1
        elif k == "--real": a["real"] = os.path.abspath(argv[i+1]); i += 1
        i += 1
    if not a["out"]:
        base = os.path.dirname(bpy.data.filepath) if bpy.data.filepath else os.path.expanduser("~")
        a["out"] = os.path.join(base, "neurolens_out")
    a["out"] = os.path.abspath(a["out"])
    return a

def log(msg): print(f"[NeuroLens] {msg}", flush=True)

# ------------------------------- Step 0: inspect ---------------------------------------
OURS = set(PARTS) | set(REAL_EXTRA) | {"NL_Camera", "NL_Rig", "NL_Target", "NL_Key", "NL_Fill", "NL_Rim"}

def inspect_and_clean():
    log("Scene objects: " + ", ".join(f"{o.name}({o.type})" for o in bpy.data.objects))
    # remove only what this script created on an earlier run
    for name in OURS:
        o = bpy.data.objects.get(name)
        if o: bpy.data.objects.remove(o, do_unlink=True)
    for name in list(PARTS) + list(REAL_EXTRA):
        for coll in (bpy.data.meshes, bpy.data.materials):
            d = coll.get(name)
            if d and d.users == 0: coll.remove(d)
        c = bpy.data.collections.get("NL_" + name)
        if c: bpy.data.collections.remove(c)
    # everything else is the user's: hide it, never delete it
    for o in bpy.data.objects:
        o.hide_render = True
        o.hide_viewport = True

# ------------------------------- Step 1: build -----------------------------------------
def surface_offset(kind, w):
    """Displacement along the normal: grooves where noise crosses zero (sulci)."""
    if kind == "cortex":
        n = noise.noise(w * 9.0)
        n2 = noise.noise(w * 17.0 + Vector((3, 1, 2)))
        return 0.022 * (min(abs(n) * 3.0, 1.0) - 0.6) + 0.004 * n2
    if kind == "folia":
        return 0.006 * math.sin(w.z * 110.0 + 2.0 * noise.noise(w * 6.0))
    return 0.0

def build_part_mesh(name, loc, scale, rot, kind):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=SUBDIV[kind], radius=1.0)
    rmat = (Matrix.Rotation(math.radians(rot[2]), 3, 'Z') @
            Matrix.Rotation(math.radians(rot[1]), 3, 'Y') @
            Matrix.Rotation(math.radians(rot[0]), 3, 'X'))
    for v in bm.verts:
        v.co = rmat @ Vector((v.co.x*scale[0], v.co.y*scale[1], v.co.z*scale[2]))
    bm.normal_update()
    if kind != "smooth":
        offs = [surface_offset(kind, v.co + Vector(loc)) for v in bm.verts]
        for v, d in zip(bm.verts, offs):
            v.co += v.normal * d
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    return me

def ellipsoid_score(p, part):
    loc, scale, rot = Vector(PARTS[part][0]), PARTS[part][1], PARTS[part][2]
    rmat = (Matrix.Rotation(math.radians(rot[2]), 3, 'Z') @ Matrix.Rotation(math.radians(rot[1]), 3, 'Y') @
            Matrix.Rotation(math.radians(rot[0]), 3, 'X'))
    q = rmat.inverted() @ (p - loc)
    return (q.x/scale[0])**2 + (q.y/scale[1])**2 + (q.z/scale[2])**2

def split_source_mesh(src):
    """Copy an imported single brain mesh, fit it to the layout box, and split faces
    by the nearest part ellipsoid. Returns {name: mesh} or None if it fails."""
    me = src.data.copy()
    me.transform(src.matrix_world)
    xs = [v.co for v in me.vertices]
    lo = Vector((min(p.x for p in xs), min(p.y for p in xs), min(p.z for p in xs)))
    hi = Vector((max(p.x for p in xs), max(p.y for p in xs), max(p.z for p in xs)))
    # target box = the procedural layout without the pituitary marker
    t_lo, t_hi = Vector((-0.5, -0.66, -0.58)), Vector((0.5, 0.68, 0.43))
    size, t_size = hi - lo, t_hi - t_lo
    me.transform(Matrix.Translation(t_lo) @ Matrix.Diagonal(
        (t_size.x/size.x, t_size.y/size.y, t_size.z/size.z, 1)) @ Matrix.Translation(-lo))
    names = [n for n in PARTS if n != "PituitaryRegion"]
    bm = bmesh.new(); bm.from_mesh(me)
    owner = [min(names, key=lambda n: ellipsoid_score(f.calc_center_median(), n)) for f in bm.faces]
    bm.free()
    out = {}
    for n in names:
        b = bmesh.new(); b.from_mesh(me)
        b.faces.ensure_lookup_table()
        kill = [f for f, o in zip(b.faces, owner) if o != n]
        bmesh.ops.delete(b, geom=kill, context='FACES')
        if len(b.faces) == 0:
            b.free(); bpy.data.meshes.remove(me); return None
        m = bpy.data.meshes.new(n); b.to_mesh(m); b.free()
        cen = sum((v.co for v in m.vertices), Vector()) / len(m.vertices)
        m.transform(Matrix.Translation(-cen))
        out[n] = (m, cen)
    bpy.data.meshes.remove(me)
    return out

def build_brain(source_name=None):
    root = bpy.data.collections.get("NeuroLens") or bpy.data.collections.new("NeuroLens")
    if root.name not in bpy.context.scene.collection.children:
        bpy.context.scene.collection.children.link(root)
    split = None
    if source_name and source_name in bpy.data.objects:
        src = bpy.data.objects[source_name]
        for attempt in (1, 2):                      # at most two attempts
            try:
                split = split_source_mesh(src)
                if split: break
            except Exception as e:
                log(f"split attempt {attempt} failed: {e}")
        log("Imported mesh split OK" if split else "Split failed twice: building stylised brain instead")
        src.hide_viewport = src.hide_render = True  # never deleted
    objs = {}
    for name, (loc, scale, rot, color, label, func, tumors, kind) in PARTS.items():
        if split and name in split:
            me, loc = split[name]
        else:
            me = build_part_mesh(name, loc, scale, rot, kind)
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
        me.update()
        ob = bpy.data.objects.new(name, me)
        ob.location = loc
        col = bpy.data.collections.new("NL_" + name)
        root.children.link(col)
        col.objects.link(ob)
        objs[name] = ob
    normalise(objs)
    return objs

def normalise(objs, width=1.0):
    """Bake rotation/scale into the meshes, origin at each part's centre, whole brain
    centred on the world origin and `width` units wide (X)."""
    # objects have no rotation/scale yet, so world position = location + vertex
    # (matrix_world is stale until the depsgraph updates, so don't use it here)
    pts = [o.location + v.co for o in objs.values() for v in o.data.vertices]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    centre, s = (lo + hi) / 2, width / (hi.x - lo.x)
    for o in objs.values():
        o.data.transform(Matrix.Scale(s, 4))
        loc = (o.location - centre) * s
        # re-centre origin on geometry bounds
        vs = [v.co for v in o.data.vertices]
        c = Vector(((min(v.x for v in vs)+max(v.x for v in vs))/2, (min(v.y for v in vs)+max(v.y for v in vs))/2,
                    (min(v.z for v in vs)+max(v.z for v in vs))/2))
        o.data.transform(Matrix.Translation(-c))
        o.location = loc + c
        o.rotation_euler = (0, 0, 0); o.scale = (1, 1, 1)
    bpy.context.view_layer.update()

# ------------------------------- Step 1 (real anatomy) --------------------------------
REAL = False
def build_real(folder):
    """Import the real-anatomy part meshes (MNI millimetres) at true size.
    1 Blender unit = 12 cm, the patient's left is +X, the face points to -Y, +Z up."""
    import numpy as np
    global REAL
    REAL = True
    PARTS.update(REAL_EXTRA)
    objs = {}
    order = LOBES + ["Cortex_L", "Cortex_R", "Cerebellum", "Brainstem", "PituitaryRegion", "WhiteMatter", "CorpusCallosum",
                     "Thalamus", "BasalGanglia", "Hippocampus", "Ventricles", "Arteries", "Veins"]
    for name in order:
        f = os.path.join(folder, name + ".npz")
        if not os.path.exists(f): log(f"missing {f}"); continue
        z = np.load(f)
        v = z["verts"].astype(np.float64); fc = z["faces"].astype(np.int64); col = z["colors"].astype(np.float32)
        v = np.stack([-v[:, 0], -v[:, 1], v[:, 2]], 1) / 120.0
        me = bpy.data.meshes.new(name)
        me.vertices.add(len(v)); me.vertices.foreach_set("co", v.ravel().astype(np.float32))
        me.loops.add(fc.size); me.loops.foreach_set("vertex_index", fc.ravel().astype(np.int32))
        me.polygons.add(len(fc)); me.polygons.foreach_set("loop_start", (np.arange(len(fc)) * 3).astype(np.int32))
        me.polygons.foreach_set("loop_total", np.full(len(fc), 3, np.int32))
        me.update(calc_edges=True); me.validate(verbose=False)
        ca = me.color_attributes.new("Col", 'FLOAT_COLOR', 'POINT')
        rgba = np.c_[col, np.ones(len(col), np.float32)]
        ca.data.foreach_set("color", rgba.ravel())
        me.shade_smooth()
        ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
        objs[name] = ob
    return objs

# ------------------------------- Step 2: metadata --------------------------------------
def add_metadata(objs):
    for name, ob in objs.items():
        _, _, _, _, label, func, tumors, _ = PARTS[name]
        ob["label"] = label
        ob["function"] = func
        ob["typical_tumor_types"] = list(tumors)
        ob["is_cortex"] = name in LOBES
        ob["glow"] = 0.0          # drives the material's emission strength
        if REAL:
            ob["layer"] = REAL_LAYER.get(name, 0)           # cut-face drawing order on the website (outer first)
            ob["lobe_color"] = list(PARTS[name][3])        # colour for the colour-coded view
            ob["cap_color"] = list(REAL_CAP.get(name, (0.74, 0.60, 0.57)))   # colour of a cut face (grey matter by default)
            if name in REAL_LABEL: ob["label"] = REAL_LABEL[name]
            if name in LOBES: ob["no_cap"] = True                    # open surface: cut faces come from Cortex_L/R
            if name.startswith("Cortex_"): ob["cap_only"] = True     # closed surface used only for the grey cut faces

# ------------------------------- Step 3: materials -------------------------------------
def bsdf_of(mat):
    return next(n for n in mat.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')

def fresh_tissue(nt, b, col, strength=1.0):
    """Make a part look like fresh tissue: fine red capillaries and blotchy colour painted on top of the
    vertex colour, and a slightly bumpy surface. All procedural, so no image files are needed."""
    N = nt.nodes
    def node(kind, key):
        n = N.get(key) or N.new(kind); n.name = key; return n
    tc = node("ShaderNodeTexCoord", "NL_TC")
    def ridge(key, scale, detail, distortion, width):
        nz = node("ShaderNodeTexNoise", key); nz.inputs["Scale"].default_value = scale
        nz.inputs["Detail"].default_value = detail; nz.inputs["Distortion"].default_value = distortion
        nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
        sub = node("ShaderNodeMath", key + "_s"); sub.operation = 'SUBTRACT'; sub.inputs[1].default_value = 0.5
        ab = node("ShaderNodeMath", key + "_a"); ab.operation = 'ABSOLUTE'
        rp = node("ShaderNodeMapRange", key + "_r")
        rp.inputs["From Min"].default_value = 0.0; rp.inputs["From Max"].default_value = width
        rp.inputs["To Min"].default_value = 1.0; rp.inputs["To Max"].default_value = 0.0
        nt.links.new(nz.outputs["Fac"], sub.inputs[0]); nt.links.new(sub.outputs[0], ab.inputs[0]); nt.links.new(ab.outputs[0], rp.inputs["Value"])
        return rp.outputs["Result"]
    big = ridge("NL_V1", 7.0, 3.0, 1.0, 0.013)          # larger surface vessels
    fine = ridge("NL_V2", 30.0, 4.0, 1.3, 0.016)        # capillary web
    mx = node("ShaderNodeMath", "NL_Vmax"); mx.operation = 'MAXIMUM'
    sc = node("ShaderNodeMath", "NL_Vfine"); sc.operation = 'MULTIPLY'; sc.inputs[1].default_value = 0.55
    nt.links.new(fine, sc.inputs[0]); nt.links.new(big, mx.inputs[0]); nt.links.new(sc.outputs[0], mx.inputs[1])
    st = node("ShaderNodeMath", "NL_Vstr"); st.operation = 'MULTIPLY'; st.inputs[1].default_value = 0.62 * strength
    nt.links.new(mx.outputs[0], st.inputs[0])
    # blotchy colour (fresh tissue is never one even colour)
    bl = node("ShaderNodeTexNoise", "NL_Blot"); bl.inputs["Scale"].default_value = 3.0; bl.inputs["Detail"].default_value = 2.0
    nt.links.new(tc.outputs["Object"], bl.inputs["Vector"])
    br = node("ShaderNodeValToRGB", "NL_BlotR")
    br.color_ramp.elements[0].position = 0.35; br.color_ramp.elements[0].color = (0.92, 0.94, 0.98, 1)
    br.color_ramp.elements[1].position = 0.65; br.color_ramp.elements[1].color = (1.08, 0.96, 0.93, 1)
    nt.links.new(bl.outputs["Fac"], br.inputs["Fac"])
    m1 = node("ShaderNodeMix", "NL_Mix1"); m1.data_type = 'RGBA'; m1.blend_type = 'MULTIPLY'; m1.inputs["Factor"].default_value = 1.0
    nt.links.new(col.outputs["Color"], m1.inputs["A"]); nt.links.new(br.outputs["Color"], m1.inputs["B"])
    m2 = node("ShaderNodeMix", "NL_Mix2"); m2.data_type = 'RGBA'; m2.blend_type = 'MIX'
    m2.inputs["B"].default_value = (0.36, 0.035, 0.04, 1)
    nt.links.new(st.outputs[0], m2.inputs["Factor"]); nt.links.new(m1.outputs["Result"], m2.inputs["A"])
    nt.links.new(m2.outputs["Result"], b.inputs["Base Color"])
    # fine surface grain + raised vessels
    gn = node("ShaderNodeTexNoise", "NL_Grain"); gn.inputs["Scale"].default_value = 60.0; gn.inputs["Detail"].default_value = 4.0
    nt.links.new(tc.outputs["Object"], gn.inputs["Vector"])
    ad = node("ShaderNodeMath", "NL_BumpH"); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = 0.6
    nt.links.new(st.outputs[0], ad.inputs[0]); nt.links.new(gn.outputs["Fac"], ad.inputs[2])
    bp = node("ShaderNodeBump", "NL_Bump"); bp.inputs["Strength"].default_value = 0.12; bp.inputs["Distance"].default_value = 0.004
    nt.links.new(ad.outputs[0], bp.inputs["Height"]); nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])

def make_materials(objs):
    for name, ob in objs.items():
        mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
        try: mat.use_nodes = True
        except Exception: pass
        b = bsdf_of(mat)
        b.inputs["Base Color"].default_value = (*PARTS[name][3], 1)
        b.inputs["Roughness"].default_value = 0.55
        if REAL:   # tissue colour painted per vertex (darker in the grooves), moist surface
            nt = mat.node_tree
            ca = nt.nodes.get("NL_Col") or nt.nodes.new("ShaderNodeVertexColor")
            ca.name = "NL_Col"; ca.layer_name = "Col"
            nt.links.new(ca.outputs["Color"], b.inputs["Base Color"])
            b.inputs["Roughness"].default_value = 0.42
            vessel = name in ("Arteries", "Veins")
            for k, val in (("Coat Weight", 0.75), ("Coat Roughness", 0.12),          # wet film on fresh tissue
                           ("Subsurface Weight", 0.15 if vessel else 0.45),         # light soaks in and glows red
                           ("Subsurface Scale", 0.018),                             # about 2 mm (1 unit = 12 cm)
                           ("Subsurface Radius", (1.0, 0.32, 0.2)),
                           ("Subsurface Anisotropy", 0.3)):
                if k in b.inputs: b.inputs[k].default_value = val
            if not vessel: fresh_tissue(nt, b, ca, strength=1.0 if name in LOBES or name in ("Cerebellum", "Brainstem") else 0.4)
        b.inputs["Emission Color"].default_value = (*GLOW_COLOR, 1)
        b.inputs["Emission Strength"].default_value = 0.0
        b.inputs["Alpha"].default_value = 1.0
        for attr, val in (("surface_render_method", "DITHERED"), ("use_transparency_overlap", True)):
            if hasattr(mat, attr): setattr(mat, attr, val)
        # driver: Emission Strength = glow * 1.2  (set object["glow"] between 0 and 1)
        inp = b.inputs["Emission Strength"]
        try: inp.driver_remove("default_value")
        except Exception: pass
        fc = inp.driver_add("default_value")
        drv = fc.driver; drv.type = 'SCRIPTED'
        var = drv.variables.new(); var.name = "glow"; var.type = 'SINGLE_PROP'
        var.targets[0].id_type = 'OBJECT'; var.targets[0].id = ob
        var.targets[0].data_path = '["glow"]'
        drv.expression = "glow * 1.2"
        ob.data.materials.clear(); ob.data.materials.append(mat)

# ------------------------------- Step 5: highlight -------------------------------------
def _refresh():
    sc = bpy.context.scene
    sc.frame_set(sc.frame_current)
    bpy.context.view_layer.update()

def highlight(parts, glow_color=GLOW_COLOR, muted_alpha=MUTED_ALPHA):
    """Listed parts glow red; every other part is muted (greyed) and ~35% transparent."""
    parts = set(parts)
    unknown = parts - set(PARTS)
    if unknown: raise ValueError(f"Unknown parts: {sorted(unknown)}")
    for name in PARTS:
        ob = bpy.data.objects.get(name)
        if ob is None: continue
        b = bsdf_of(ob.active_material)
        if REAL:
            inner = name in REAL_INNER
            b.inputs["Alpha"].default_value = 1.0 if name in parts else (0.0 if inner else muted_alpha * 0.5)
            ob.hide_render = inner
            ob["glow"] = 1.0 if name in parts else 0.0
            continue
        if name in parts:
            b.inputs["Base Color"].default_value = (*glow_color, 1)
            b.inputs["Alpha"].default_value = 1.0
            ob["glow"] = 1.0
        else:
            c = PARTS[name][3]; g = 0.62
            b.inputs["Base Color"].default_value = (*(g + (x - g) * 0.35 for x in c), 1)
            b.inputs["Alpha"].default_value = muted_alpha
            ob["glow"] = 0.0
    _refresh()

def show_overview():
    """Every part in its own distinct colour, opaque, no glow."""
    for name in PARTS:
        ob = bpy.data.objects.get(name)
        if ob is None: continue
        b = bsdf_of(ob.active_material)
        if not REAL: b.inputs["Base Color"].default_value = (*PARTS[name][3], 1)
        b.inputs["Alpha"].default_value = 1.0
        ob.hide_render = REAL and name in REAL_INNER   # inner parts hidden in renders
        ob["glow"] = 0.0
    _refresh()

# ------------------------------- Step 4: render setup ----------------------------------
def setup_render(samples=32):
    sc = bpy.context.scene
    sc.render.engine = 'BLENDER_EEVEE'
    if REAL:   # headless-friendly: Cycles on the CPU with denoising
        sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = samples
        try: sc.cycles.use_denoising = True
        except Exception: pass
    sc.render.resolution_x = sc.render.resolution_y = 1024
    sc.render.resolution_percentage = 100
    sc.render.film_transparent = False
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGB'
    try: sc.eevee.taa_render_samples = samples
    except Exception: pass
    try: sc.view_settings.view_transform = 'Standard'
    except Exception: pass
    # world: neutral light grey
    w = sc.world or bpy.data.worlds.new("World"); sc.world = w
    try: w.use_nodes = True
    except Exception: pass
    nt = w.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    amb = nt.nodes.new("ShaderNodeBackground")      # what lights the brain (soft, low)
    amb.inputs["Color"].default_value = (0.8, 0.8, 0.8, 1); amb.inputs["Strength"].default_value = 0.35
    vis = nt.nodes.new("ShaderNodeBackground")      # what the camera sees: light grey
    vis.inputs["Color"].default_value = (0.72, 0.72, 0.72, 1); vis.inputs["Strength"].default_value = 1.0
    lp = nt.nodes.new("ShaderNodeLightPath"); mix = nt.nodes.new("ShaderNodeMixShader")
    outn = nt.nodes.new("ShaderNodeOutputWorld")
    nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs[0])
    nt.links.new(amb.outputs[0], mix.inputs[1]); nt.links.new(vis.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], outn.inputs["Surface"])
    # rig: camera + lights orbit together around the brain (driven turntable)
    target = bpy.data.objects.new("NL_Target", None); sc.collection.objects.link(target)
    rig = bpy.data.objects.new("NL_Rig", None); sc.collection.objects.link(rig)
    cam_data = bpy.data.cameras.new("NL_Camera"); cam_data.lens = 50
    cam = bpy.data.objects.new("NL_Camera", cam_data); sc.collection.objects.link(cam)
    cam.parent = rig; cam.location = (3.1 if REAL else 2.55, 0.0, 0.11)       # patient's left side (+X)
    _track(cam, target); sc.camera = cam
    for name, loc, power, size in (("NL_Key", (1.6, -1.3, 1.15), 23, 1.1),
                                   ("NL_Fill", (1.7, 1.35, 0.15), 8, 1.4),
                                   ("NL_Rim", (-1.4, 0.45, 1.4), 20, 0.85)):
        ld = bpy.data.lights.new(name, 'AREA'); ld.energy = power; ld.size = size
        lo = bpy.data.objects.new(name, ld); sc.collection.objects.link(lo)
        lo.parent = rig; lo.location = loc; _track(lo, target)
    return rig

def _track(ob, target):
    c = ob.constraints.new('TRACK_TO'); c.target = target
    c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'

def render_to(path):
    sc = bpy.context.scene
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    log(f"rendered {path}")

# ------------------------------- Step 6: turntable -------------------------------------
def turntable(rig, out_dir, res=512):
    sc = bpy.context.scene
    sc.frame_start, sc.frame_end = 1, 120
    sc.render.fps = 30
    fc = rig.driver_add("rotation_euler", 2)
    fc.driver.type = 'SCRIPTED'
    fc.driver.expression = "(frame - 1) / 120 * 2 * pi"     # 360 degrees, seamless loop
    old = (sc.render.resolution_x, sc.render.filepath)
    sc.render.resolution_x = sc.render.resolution_y = res
    show_overview()
    path = os.path.join(out_dir, "turntable.mp4")
    try:
        ims = sc.render.image_settings
        if hasattr(ims, "media_type"): ims.media_type = 'VIDEO'
        ims.file_format = 'FFMPEG'
        sc.render.ffmpeg.format = 'MPEG4'; sc.render.ffmpeg.codec = 'H264'
        sc.render.ffmpeg.constant_rate_factor = 'MEDIUM'
        sc.render.ffmpeg.ffmpeg_preset = 'REALTIME'
        sc.render.filepath = path
        bpy.ops.render.render(animation=True)
        made = [f for f in os.listdir(out_dir) if f.startswith("turntable") and f.endswith(".mp4")]
        if made and made[0] != "turntable.mp4":
            os.replace(os.path.join(out_dir, made[0]), path)
        log(f"turntable -> {path}")
    except Exception as e:  # fallback: PNG frames, encode with ffmpeg yourself
        log(f"MP4 output unavailable ({e}); writing PNG frames instead")
        if hasattr(sc.render.image_settings, "media_type"): sc.render.image_settings.media_type = 'IMAGE'
        sc.render.image_settings.file_format = 'PNG'
        sc.render.filepath = os.path.join(out_dir, "turntable_frames", "f_")
        bpy.ops.render.render(animation=True)
        log("encode: ffmpeg -framerate 30 -i turntable_frames/f_%04d.png -c:v libx264 "
            "-preset veryfast -pix_fmt yuv420p turntable.mp4")
    if hasattr(sc.render.image_settings, "media_type"): sc.render.image_settings.media_type = 'IMAGE'
    sc.render.image_settings.file_format = 'PNG'
    sc.render.resolution_x = sc.render.resolution_y = old[0]
    sc.render.filepath = old[1]
    sc.frame_set(1)

# ------------------------------- Step 7: export ----------------------------------------
def export_glb(objs, path):
    show_overview()
    for o in bpy.context.view_layer.objects: o.select_set(False)
    for o in objs.values():
        o.hide_viewport = False; o.select_set(True)
    bpy.context.view_layer.objects.active = next(iter(objs.values()))
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True,
                              export_extras=True, export_apply=True, export_yup=True,
                              export_materials='EXPORT', export_cameras=False, export_lights=False,
                              **({"export_draco_mesh_compression_enable": True, "export_draco_mesh_compression_level": 7,
                                  "export_draco_position_quantization": 14, "export_draco_normal_quantization": 10,
                                  "export_draco_color_quantization": 8} if REAL else {}))
    return read_glb_nodes(path)

def read_glb_nodes(path):
    """Open-check: parse the GLB's JSON chunk and list node names + extras."""
    with open(path, "rb") as f:
        f.read(12); ln, _ = struct.unpack("<II", f.read(8))
        gl = json.loads(f.read(ln))
    rows = [(n.get("name"), gl["meshes"][n["mesh"]]["name"] if "mesh" in n else None,
             sorted((n.get("extras") or {}).keys())) for n in gl.get("nodes", [])]
    mats = [m["name"] for m in gl.get("materials", [])]
    return rows, mats

def count_tris(objs):
    t = 0
    for o in objs.values():
        t += sum(len(p.vertices) - 2 for p in o.data.polygons)
    return t

# ------------------------------- main --------------------------------------------------
def main():
    a = parse_args()
    out, rdir = a["out"], os.path.join(a["out"], "renders")
    os.makedirs(rdir, exist_ok=True)
    log(f"output: {out}")
    inspect_and_clean()
    objs = build_real(a["real"]) if a["real"] else build_brain(a["source"])
    dims = [max((o.matrix_world @ v.co)[i] for o in objs.values() for v in o.data.vertices) -
            min((o.matrix_world @ v.co)[i] for o in objs.values() for v in o.data.vertices) for i in range(3)]
    log(f"built {len(objs)} parts, {count_tris(objs)} triangles, size X/Y/Z = "
        + " / ".join(f"{d:.3f}" for d in dims))
    add_metadata(objs)
    make_materials(objs)
    rig = setup_render(a["samples"])
    for cls, fname in (("glioma", "glioma.png"), ("meningioma", "meningioma.png"),
                       ("pituitary", "pituitary.png"), ("notumor", "notumor.png")):
        highlight(CLASS_TO_PARTS[cls]); render_to(os.path.join(rdir, fname))
    show_overview(); render_to(os.path.join(rdir, "overview.png"))
    if a["turntable"]:
        turntable(rig, out, a["tt_res"])
    rows, mats = export_glb(objs, os.path.join(out, "brain.glb"))
    log("GLB nodes: " + json.dumps(rows))
    log("GLB materials: " + ", ".join(mats))
    # keep this script inside the .blend so highlight() is one click away
    try:
        src = open(__file__).read()
        t = bpy.data.texts.get("neurolens_blender.py") or bpy.data.texts.new("neurolens_blender.py")
        t.clear(); t.write(src)
    except Exception:
        pass
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out, "neurolens.blend"))
    log("saved neurolens.blend - done")

if __name__ == "__main__":
    main()
