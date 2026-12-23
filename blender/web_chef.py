"""The live chef and her cake for the website: separate moving parts, colours in the corners, soft shade in the folds.

    python blender/web_chef.py
"""
import math
import random
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import bpy  # noqa: E402
import web_kit  # noqa: E402  (must come first: it swaps in the lighter helpers)
from mathutils import Matrix, Vector  # noqa: E402
from mathutils.bvhtree import BVHTree  # noqa: E402
import icing  # noqa: E402
import materials  # noqa: E402
from cakes import strawberry  # noqa: E402
from chef import Chef  # noqa: E402
from web_file import Pieces  # noqa: E402

web_kit.detail["k"] = 0.8
RAYS = [Vector((math.cos(i * 2.4) * math.sqrt(1 - z * z), math.sin(i * 2.4) * math.sqrt(1 - z * z), z)) for i in range(28) for z in [1 - 2 * (i + 0.5) / 28]]


def meshes(dg, keep):
    """Final corners of every object `keep` accepts, in world places."""
    for o in bpy.context.scene.objects:
        if o.type in ("MESH", "CURVE") and keep(o):
            me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg)
            me.transform(o.matrix_world)
            if o.matrix_world.determinant() < 0:
                me.flip_normals()
            yield o, me


def under(o, root):
    while o:
        if o == root:
            return True
        o = o.parent
    return False


def shade(tree, co, n):
    """0.45 in a deep fold, 1 in the open."""
    hit = total = 0
    for r in RAYS:
        d = r if r.dot(n) > 0 else -r
        w = d.dot(n)
        total += w
        found = tree.ray_cast(co + n * 0.003, d, 0.16)
        if found[0]:
            hit += w * (1 - found[3] / 0.16)
    return 1 - 0.62 * hit / total


def piece(out, dg, tree, name, keep, base):
    """One moving part, seen from its own turning point `base`."""
    rows, tris, back = [], [], base.inverted()
    turn = back.to_3x3()
    for o, me in meshes(dg, keep):
        b = me.materials[0].node_tree.nodes["Principled BSDF"].inputs
        colour, rough = b["Base Color"].default_value, b["Roughness"].default_value
        if b["Base Color"].is_linked:
            ramp = next(n for n in me.materials[0].node_tree.nodes if n.type == "VALTORGB").color_ramp.elements
            colour = [(ramp[0].color[i] + ramp[1].color[i]) / 2 for i in range(3)]
        dark = [shade(tree, v.co, v.normal) for v in me.vertices]
        me.calc_loop_triangles()
        start = len(rows)
        for li, l in enumerate(me.loops):
            k = dark[l.vertex_index]
            tint = [min(1, max(0, colour[i])) * k ** (1, 1.12, 1.2)[i] for i in range(3)]  # folds go warm, not grey
            srgb = [12.92 * c if c < 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055 for c in tint]
            rows.append((*(back @ me.vertices[l.vertex_index].co), *(turn @ me.corner_normals[li].vector).normalized(), *srgb, rough))
        tris += [[start + i for i in t.loops] for t in me.loop_triangles]
    out.add(name, rows, tris)


def soften(me):
    """The hairline was cut out of a grid: smooth its stair steps away."""
    count = {}
    for p in me.polygons:
        for k in p.edge_keys:
            count[k] = count.get(k, 0) + 1
    near = {}
    for (a, b), n in count.items():
        if n == 1:
            near.setdefault(a, []).append(b)
            near.setdefault(b, []).append(a)
    for _ in range(9):
        moved = {i: me.vertices[i].co * 0.4 + sum((me.vertices[k].co for k in ks), Vector()) / len(ks) * 0.6 for i, ks in near.items()}
        for i, co in moved.items():
            size = me.vertices[i].co.length
            me.vertices[i].co = co.normalized() * size


if __name__ == "__main__":
    random.seed(1)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    M = materials.build()
    M["spark"] = materials.plain("Flour", "#fff1dc", 0.8)
    job, chef = icing.Icing(M), Chef(M, (-0.1, 2.74, 1.42))
    for o in bpy.context.scene.objects:
        if o.name.startswith("Hair"):
            soften(o.data)
        for m in o.modifiers:
            if m.type == "SUBSURF" and o.name.startswith("Hair"):
                m.levels = 0
    icing.pose(job, chef, 0.5)
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    hidden = {o for o in chef.happy} | {b for b, _ in job.berries} | {b for b, *_ in job.flour} | {job.stream}
    v, f = [], []
    for o, me in meshes(dg, lambda o: o not in hidden and not under(o.parent, chef.happy[0]) and not any(under(o, b) for b, _ in job.berries)):
        base = len(v)
        v += [x.co.copy() for x in me.vertices]
        f += [[base + i for i in p.vertices] for p in me.polygons]
    tree = BVHTree.FromPolygons(v, f)
    out, one = Pieces(), Matrix.Identity(4)
    eyes, happy = set(chef.eyes), chef.happy
    arms = {a.cuff for a in (chef.left, chef.right)}
    add = lambda name, keep, base: piece(out, dg, tree, name, keep, base)
    add("body", lambda o: under(o, chef.root) and not under(o, chef.head), chef.root.matrix_world)
    add("head", lambda o: under(o, chef.head) and o not in eyes and o not in happy, chef.head.matrix_world)
    add("eyes", lambda o: o in eyes, chef.head.matrix_world)
    add("wink", lambda o: o in happy[:2], chef.head.matrix_world)
    add("laugh", lambda o: o == happy[2], chef.head.matrix_world)
    add("bag", lambda o: under(o, chef.bag), chef.bag.matrix_world)
    add("cuff", lambda o: o == chef.right.cuff, chef.right.cuff.matrix_world)
    add("right", lambda o: under(o, chef.right.hand), chef.right.hand.matrix_world)
    add("left", lambda o: under(o, chef.left.hand), chef.left.hand.matrix_world)
    add("stand", lambda o: o.name.startswith("Cake stand"), one)
    add("cake", lambda o: o.parent == job.turn and o not in job.swirls and not any(o == b for b, _ in job.berries), job.turn.matrix_world)
    for name, s in (("swirl", job.swirls[0]), ("blush", job.swirls[1])):
        add(name, lambda o, s=s: o == s, s.matrix_world)
    web_kit.detail["k"] = 0.5
    berry = strawberry(M, (3, 0, 0), 0.08)  # one good berry with seeds and leaves, used six times
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    add("berry", lambda o: under(o, berry), berry.matrix_world)
    out.head["berries"] = [[round(x, 5) for x in (*b.location[:2], rest, *b.rotation_euler, b.dimensions.x / berry.dimensions.x)] for b, rest in job.berries]
    out.head["cake"] = {"at": [round(x, 5) for x in job.turn.location], "top": round(job.top, 5), "size": icing.SIZE}
    print(out.head["berries"][0], out.head["cake"])
    (HERE / "renders" / "web").mkdir(parents=True, exist_ok=True)
    out.save(HERE / "renders" / "web" / "chef.json")
