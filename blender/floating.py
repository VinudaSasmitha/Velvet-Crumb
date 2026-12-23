"""Two dark, glowing stills: the floating cake, and a slice being pulled out with stretching caramel.

python blender/floating.py --shot floating|slice [--scale 100] [--samples 96]
"""
import argparse
import math
import random
from pathlib import Path

import bpy
import materials
from build_shop import HERE, SHOTS, set_shot
from cakes import dollop, macarons, strawberry
from kit import ball, disc, light, look_at, mesh, tube
from mathutils import Vector


def scene_base():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    M = materials.build()
    M["gold"] = materials.plain("Gold leaf", "#f0b64a", 0.22, metal=1)
    M["caramel"] = materials.plain("Caramel", "#b9601a", 0.12, soft=0.25, coat=0.8)
    M["ember"] = materials.plain("Ember", "#ff9a3c", 0.4, glow=6)
    scene.world = bpy.data.worlds.new("Night")
    scene.world.use_nodes = True
    scene.world.node_tree.nodes["Background"].inputs[0].default_value = (0.012, 0.009, 0.014, 1)
    light("Key", "AREA", (-1.6, -2.0, 2.4), (1, 0.8, 0.6), 75, 1.1, (0, 0, 0.3))
    light("Amber rim", "AREA", (1.7, 1.3, 1.2), (1, 0.45, 0.14), 130, 0.9, (0, 0, 0.3))
    light("Dusk rim", "AREA", (-1.7, 1.4, 0.6), (0.35, 0.45, 1), 60, 0.9, (0, 0, 0.3))
    light("Under glow", "AREA", (0, -0.6, -1.2), (1, 0.42, 0.13), 22, 1.0, (0, 0, 0.2))
    return scene, M


def wedge(name, r, h, z, a0, a1, mat, soft=0.012):
    """A pie-shaped layer between two angles."""
    n = max(12, int((a1 - a0) * 32))
    ring = [(0.0, 0.0)] + [(r * math.cos(a0 + (a1 - a0) * i / n), r * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]
    k = len(ring)
    v = [(x, y, z) for x, y in ring] + [(x, y, z + h) for x, y in ring]
    f = [tuple(reversed(range(k))), tuple(range(k, 2 * k))] + [(i, (i + 1) % k, (i + 1) % k + k, i + k) for i in range(k)]
    o = mesh(name, v, f, mat, True)
    b = o.modifiers.new("Soft edges", "BEVEL")
    b.width, b.segments, b.angle_limit, b.harden_normals = soft, 3, 0.6, True
    return o


def drips(M, r, top, a0, a1, mat, seed=2):
    rnd = random.Random(seed)
    n = int((a1 - a0) * 4.4)
    for i in range(n):
        a = a0 + (a1 - a0) * (i + 0.5) / n
        long = rnd.uniform(0.06, 0.2)
        x, y = r * math.cos(a), r * math.sin(a)
        tube("Drip", [(x * 0.97, y * 0.97, top + 0.004), (x * 1.015, y * 1.015, top - 0.015), (x * 1.025, y * 1.025, top - long)], 0.019, M[mat])
        ball("Drip end", 0.024, M[mat], (x * 1.025, y * 1.025, top - long), (1, 1, 1.25))


def gold_flakes(M, n, box_, seed):
    rnd = random.Random(seed)
    for _ in range(n):
        x, y, z = (rnd.uniform(-b, b) for b in box_)
        s = rnd.uniform(0.008, 0.024)
        v = [(rnd.uniform(-s, s), rnd.uniform(-s, s), rnd.uniform(-s, s) * 0.5) for _ in range(4)]
        mesh("Gold leaf", v, [(0, 1, 2), (0, 2, 3)], M["gold"], False).location = (x, y, z + 0.3)
        if rnd.random() < 0.35:
            ball("Ember", rnd.uniform(0.002, 0.005), M["ember"], (y, x * 0.6, z + 0.3))


def cake_layers(M, r, a0, a1, layers=3):
    parts, z = [], 0
    for i in range(layers):
        parts.append(wedge("Sponge", r * 0.985, 0.13, z, a0, a1, M["choc" if i % 2 else "velvet"]))
        parts.append(wedge("Cream", r * 0.99, 0.045, z + 0.128, a0, a1, M["icing"]))
        z += 0.17
    parts.append(wedge("Top icing", r * 1.01, 0.035, z, a0, a1, M["icing"], 0.016))
    return parts, z + 0.034


def moved(before, group_name, **place):
    """Everything made since `before`, tied to one handle that can be moved and tilted."""
    g = bpy.data.objects.new(group_name, None)
    bpy.context.scene.collection.objects.link(g)
    for o in set(bpy.context.scene.objects) - before - {g}:
        if o.parent is None:
            o.parent = g
    g.location, g.rotation_euler = place.get("at", (0, 0, 0)), place.get("tilt", (0, 0, 0))
    return g


def decorate(M, r, top, a0, a1, n):
    for i in range(n):
        a = a0 + (a1 - a0) * (i + 0.5) / n
        x, y = r * 0.74 * math.cos(a), r * 0.74 * math.sin(a)
        if i % 2:
            strawberry(M, (x, y, top + 0.075), 0.082, 0.1)
        else:
            dollop(M, (x, y, top), 0.085)


def floating():
    scene, M = scene_base()
    before = set(scene.objects)
    disc("Plate", 0.62, 0.025, M["china"], (0, 0, -0.027), 0.01, 72)
    _, top = cake_layers(M, 0.46, 0, math.tau)
    drips(M, 0.465, top, 0, math.tau, "caramel")
    disc("Caramel top", 0.462, 0.012, M["caramel"], (0, 0, top - 0.002), 0.005, 72)
    decorate(M, 0.46, top, 0, math.tau, 12)
    strawberry(M, (0, 0, top + 0.11), 0.115)
    for i in range(30):
        a = math.tau * i / 30
        ball("Pearl", 0.013, M["gold"], (0.49 * math.cos(a), 0.49 * math.sin(a), 0.012))
    moved(before, "FLOATING_CAKE", tilt=(0.16, -0.09, 0.2), at=(0, 0, 0.02))
    for x, y, z, r, t in ((-0.78, -0.25, 0.75, 0.12, 0.9), (0.76, -0.35, 0.16, 0.13, -0.7), (0.62, 0.3, 1.08, 0.1, 0.5), (-0.7, -0.45, -0.2, 0.11, -1.1), (0.1, 0.3, 1.3, 0.085, 2.2), (0.32, -0.7, -0.33, 0.09, 1.4)):
        strawberry(M, (x, y, z), r, t)
    for x, y, z, tilt in ((0.78, -0.1, 0.68, 0.7), (-0.86, 0.05, 0.26, -0.6), (-0.42, 0.2, 1.16, 0.5), (0.72, -0.2, -0.3, 1.0)):
        b = set(scene.objects)
        macarons(M, (0, 0, 0), (("blush", "icing", "sponge")[int(abs(x * 100)) % 3],))
        moved(b, "MACARON", at=(x, y, z), tilt=(tilt, tilt * 0.6, 0)).scale = (2.2, 2.2, 2.2)
    gold_flakes(M, 90, (1.0, 0.8, 1.2), 6)
    return scene, (0, -4.6, 0.95), (0, 0, 0.42), 64


def pulled_slice():
    scene, M = scene_base()
    r, a0, a1 = 0.6, -1.12, -0.34  # the wedge on the front right
    disc("Plate", 0.75, 0.025, M["china"], (0, 0, -0.027), 0.01, 72)
    _, top = cake_layers(M, r, a1, a0 + math.tau)
    wedge("Caramel top", r * 1.012, 0.014, top - 0.002, a1, a0 + math.tau, M["caramel"], 0.006)
    drips(M, r * 1.01, top, a1 + 0.1, a0 + math.tau - 0.1, "caramel")
    decorate(M, r, top, a1 + 0.15, a0 + math.tau - 0.15, 11)
    before = set(scene.objects)
    _, _ = cake_layers(M, r, a0, a1)
    wedge("Caramel top", r * 1.012, 0.014, top - 0.002, a0, a1, M["caramel"], 0.006)
    drips(M, r * 1.01, top, a0 + 0.08, a1 - 0.08, "caramel", 5)
    mid = (a0 + a1) / 2
    strawberry(M, (r * 0.72 * math.cos(mid), r * 0.72 * math.sin(mid), top + 0.085), 0.09)
    out = Vector((math.cos(mid), math.sin(mid), 0))
    shift = out * 0.4 + Vector((0.06, 0, 0.1))
    moved(before, "SLICE", at=shift)
    rnd = random.Random(8)
    for side in (a0, a1):  # caramel strings hang between the cake and the slice
        for i in range(13):
            d, z = rnd.uniform(0.1, 0.57), rnd.choice((0.15, 0.32, top, top))
            p = Vector((d * math.cos(side), d * math.sin(side), z))
            q = p + shift
            sag = rnd.uniform(0.03, 0.1)
            pts = [p.lerp(q, t) - Vector((0, 0, sag * math.sin(math.pi * t))) for t in [k / 14 for k in range(15)]]
            thick = rnd.uniform(0.008, 0.017)
            o = tube("Caramel string", pts, thick, M["caramel"])
            for k, pt in enumerate(o.data.splines[0].points):
                pt.radius = 0.5 + 1.6 * abs(k / 14 * 2 - 1) ** 2.5
    gold_flakes(M, 70, (1.2, 0.7, 1.1), 9)
    return scene, (-0.35, -4.1, 1.75), (0.2, -0.12, 0.22), 60


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--shot", choices=("floating", "slice"), required=True)
    ap.add_argument("--scale", type=int, default=100)
    ap.add_argument("--samples", type=int, default=96)
    ap.add_argument("--out", default=str(HERE / "renders"))
    a = ap.parse_args()
    scene, pos, target, lens = floating() if a.shot == "floating" else pulled_slice()
    SHOTS[a.shot] = (1080, 1350, pos, target, lens)
    set_shot(scene, a.shot, a.scale, a.samples)
    scene.view_settings.exposure = 0.3
    scene.render.filepath = str(Path(a.out).resolve() / f"{a.shot}.png")
    bpy.ops.render.render(write_still=True)
