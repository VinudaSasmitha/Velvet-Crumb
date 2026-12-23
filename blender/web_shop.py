"""Prepares the live 3D shop for the website: fewer corners, hidden parts removed, evening light painted in.

    python blender/web_shop.py [--size 2048] [--samples 64]

Writes blender/renders/web/{street,room}.png (the light) and shop.bin (the shapes). web_pack.py shrinks them.
"""
import argparse
import math
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import bpy  # noqa: E402
import web_kit  # noqa: E402  (must come before the shop: it swaps in the lighter helpers)
from mathutils import Vector  # noqa: E402
from mathutils.bvhtree import BVHTree  # noqa: E402
import build_shop  # noqa: E402
import icing  # noqa: E402
import interior  # noqa: E402
from web_file import Pieces  # noqa: E402

GLOSS = {"Brass": 1, "Dark iron": 0.7, "China": 0.8, "Strawberry": 0.8, "Chocolate": 0.8, "Icing": 0.4, "Blush icing": 0.4, "Warm wood": 0.3,
         "Warm wood, sideways": 0.3, "Shop floor": 0.35, "Wet road": 1, "Lamp shade": 0.4, "Leaf": 0.4, "Dark leaf": 0.4, "Sign board": 0.3,
         "Dusk window": 0.9, "Stool": 0.3, "Amber shade": 0.5}
# Big calm surfaces need fewer dots than cakes and signs do
CALM = {"Wet road": 0.3, "Next door": 0.45, "Cream paint": 0.5, "Shop wall": 0.6, "Evening plaster": 0.7, "Pavement": 0.8, "Grout": 0.3, "Pipe": 0.4, "Curb": 0.5,
        "Chalk": 1.6, "Sign letters": 1.2}
LIGHTS = {"Bulb": 0.16, "Tiny bulb": 0.09, "Lamp bulb": 0.42, "Flame": 0.13, "Street lamp": 0.9}


def eyes():
    """Every place the visitor's camera can be, with some room to look around."""
    for i in range(18):
        y = 2.35 - 12.55 * (1.55 / 12.55) ** (i / 17)
        reach = 0.12 + 0.05 * abs(y)
        for dx, dz in ((0, 0), (-1, 0), (1, 0), (0, 0.7), (0, -0.7)):
            yield Vector((dx * reach, y, 1.7 + dz * reach))


def gather(names_out):
    """Real, final geometry of every object, in world places."""
    dg = bpy.context.evaluated_depsgraph_get()
    got = []
    for o in list(bpy.context.scene.objects):
        if o.type not in ("MESH", "CURVE", "FONT") or o.hide_render:
            continue
        e = o.evaluated_get(dg)
        me = bpy.data.meshes.new_from_object(e, depsgraph=dg)
        if not me.polygons:
            continue
        me.transform(o.matrix_world)
        name = o.name.split(".")[0]
        mats = [m.name for m in me.materials if m]
        if "Window glass" in mats:
            continue
        if name in LIGHTS:
            c = sum((v.co for v in me.vertices), Vector()) / len(me.vertices)
            names_out.append((name, *[round(k, 3) for k in c], LIGHTS[name]))
        door = o.parent and o.parent.name == "DOOR_HINGE"
        y = min(v.co.y for v in me.vertices)
        got.append((name, me, "door" if door else "room" if y > 0.1 and max(v.co.y for v in me.vertices) < 3.96 and abs(me.vertices[0].co.x) < 2.01 and me.vertices[0].co.z < 3.25 else "street"))
    return got


def cull(got):
    """Which faces can ever be seen? The rest stay in the bake (they still block light) but are not sent to the visitor."""
    v, f, owner = [], [], []
    for k, (name, me, group) in enumerate(got):
        base = len(v)
        v += [x.co.copy() for x in me.vertices]
        if group != "door":
            f += [[base + i for i in p.vertices] for p in me.polygons]
    tree, look = BVHTree.FromPolygons(v, f), list(eyes())
    keep = []
    for name, me, group in got:
        seen = set()
        for p in me.polygons:
            if p.area > 0.03 and any((p.center - e).dot(p.normal) < 0 for e in look):
                seen.add(p.index)  # a big board may peep out somewhere we did not test
                continue
            pts = [p.center] + [p.center.lerp(me.vertices[i].co, 0.8) for i in p.vertices[:4]]
            for e in look:
                to = p.center - e
                if to.y < 0.12 or to.dot(p.normal) > 0.02 * to.length or abs(to.x) > to.y * 1.25 + 0.1 or abs(to.z) > to.y * 0.75 + 0.1:
                    continue
                if any(((hit := tree.ray_cast(e, (q - e).normalized(), (q - e).length - 0.012))[0] is None) for q in pts):
                    seen.add(p.index)
                    break
        touched = {i for k in seen for i in me.polygons[k].vertices}
        keep.append(seen | {p.index for p in me.polygons if any(i in touched for i in p.vertices)})
    return keep


def nearest(co):
    """How close the camera gets: near things get a sharper picture."""
    best = min((co - e).length for e in LOOK if co.y - e.y > 0.2) if any(co.y - e.y > 0.2 for e in LOOK) else 1
    return 1 / max(best, 0.7)


def part(mesh_list, name, mats):
    """Joins pieces into one object with one material list."""
    v, f, smooth, mi, weight, normals = [], [], [], [], [], []
    for me, faces in mesh_list:
        base = {}
        slots = [mats.setdefault(m.name, len(mats)) if m else 0 for m in me.materials] or [0]
        w = nearest(sum((x.co for x in me.vertices), Vector()) / len(me.vertices))
        w *= CALM.get(me.materials[0].name if me.materials else "", 1)
        for p in me.polygons:
            if p.index not in faces:
                continue
            row = []
            for li in p.loop_indices:
                i = me.loops[li].vertex_index
                if i not in base:
                    base[i] = len(v)
                    v.append(me.vertices[i].co.copy())
                row.append(base[i])
                normals.append(me.corner_normals[li].vector.copy())
            f.append(row); smooth.append(p.use_smooth); mi.append(slots[p.material_index if p.material_index < len(slots) else 0]); weight.append(w)
    out = bpy.data.meshes.new(name)
    out.from_pydata(v, [], f)
    out.polygons.foreach_set("use_smooth", smooth)
    ob = bpy.data.objects.new(name, out)
    bpy.context.scene.collection.objects.link(ob)
    for m in sorted(mats, key=mats.get):
        out.materials.append(bpy.data.materials[m])
    out.polygons.foreach_set("material_index", mi)
    out.normals_split_custom_set(normals)
    out.attributes.new("near", "FLOAT", "FACE").data.foreach_set("value", weight)
    return ob


def unwrap(objects):
    """One flat map for several objects: even detail first, then more for whatever the visitor stands close to."""
    bpy.ops.object.select_all(action="DESELECT")
    for o in objects:
        o.select_set(True)
        o.data.uv_layers.new(name="Light")
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=0, area_weight=0.6)
    bpy.ops.uv.select_all(action="SELECT")
    bpy.ops.uv.average_islands_scale()
    bpy.ops.object.mode_set(mode="OBJECT")
    for o in objects:
        near, uv = o.data.attributes["near"].data, o.data.uv_layers["Light"].data
        for p in o.data.polygons:
            for li in p.loop_indices:
                uv[li].uv = uv[li].uv * near[p.index].value
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.uv.select_all(action="SELECT")
    bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method="FRACTION", margin=0.0012, shape_method="CONCAVE")
    bpy.ops.object.mode_set(mode="OBJECT")


def paint(scene, objects, name, size, samples, exposure, camera):
    image = bpy.data.images.new(name, size, size, float_buffer=True)
    for o in objects:
        for m in o.data.materials:
            nodes = m.node_tree.nodes
            n = nodes.get("BAKE") or nodes.new("ShaderNodeTexImage")
            n.name, n.image = "BAKE", image
            nodes.active = n
    scene.camera.location, scene.cycles.samples = camera, samples
    scene.render.bake.view_from, scene.render.bake.margin = "ACTIVE_CAMERA", 5
    bpy.ops.object.select_all(action="DESELECT")
    for o in objects:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    start = time.time()
    bpy.ops.object.bake(type="COMBINED", use_clear=True)
    image.filepath_raw, image.file_format = str(OUT / f"{name}.exr"), "OPEN_EXR"
    image.save()
    print(f"{name}: {time.time() - start:.0f}s", flush=True)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--size", type=int, default=2048)
    ap.add_argument("--samples", type=int, default=64)
    ap.add_argument("--only-shapes", action="store_true")
    a = ap.parse_args()
    OUT, LOOK = HERE / "renders" / "web", list(eyes())
    OUT.mkdir(parents=True, exist_ok=True)
    counter = interior.counter

    def close_up(M):  # the counter is what you stand in front of at the end
        web_kit.detail["k"] = 0.72
        counter(M)
        web_kit.detail["k"] = 0.42

    web_kit.detail["k"] = 0.42
    interior.counter = close_up
    scene = build_shop.build()
    for m in bpy.data.materials:  # light inside tiny cream and leaves only makes noise in a painted picture
        if m.node_tree and "Principled BSDF" in m.node_tree.nodes:
            m.node_tree.nodes["Principled BSDF"].inputs["Subsurface Weight"].default_value = 0
    bpy.context.view_layer.update()
    icing.clear_counter()
    glows = []
    got = gather(glows)
    keep = cull(got)
    print("faces", sum(len(m.polygons) for _, m, _ in got), "seen", sum(map(len, keep)), flush=True)
    if a.only_shapes:
        count = {}
        for (n, m, g), k in zip(got, keep):
            count[n] = count.get(n, 0) + sum(len(m.polygons[i].vertices) - 2 for i in k)
        print(sorted(count.items(), key=lambda x: -x[1])[:22])
    for o in list(scene.objects):
        if o.type in ("MESH", "CURVE", "FONT"):
            bpy.data.objects.remove(o)
    parts = {}
    for group in ("street", "room", "door"):
        mats = {}
        parts[group] = part([(m, k) for (_, m, g), k in zip(got, keep) if g == group and k], group, mats)
    part([(m, {p.index for p in m.polygons} - k) for (_, m, _), k in zip(got, keep)], "rest", {})
    build_shop.set_shot(scene, "phone", 100, a.samples)
    pieces = Pieces(glows)
    for group, members in (("street", ("street",)), ("room", ("room", "door"))):
        objects = [parts[m] for m in members]
        unwrap(objects)
        for m in members:
            pieces.baked(m, group, parts[m], GLOSS)
    pieces.save(OUT / "shop.json")
    if not a.only_shapes:
        room = bpy.data.objects["Room glow"].data
        paint(scene, [parts["street"]], "street", a.size, a.samples, 0.35, (0, -7.5, 1.75))
        room.energy = 34
        paint(scene, [parts["room"], parts["door"]], "room", a.size, a.samples, 0, (0, -0.4, 1.65))
