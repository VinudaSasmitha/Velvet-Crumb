"""Pavement, wet road, neighbours, plants and the chalkboard."""
import math
import random
from cakes import RIB
from facade import SCRIPT, SERIF
from kit import ball, box, disc, lathe, light, mesh, panel, rect, text, tube


def ground(M):
    rnd = random.Random(4)
    box("Pavement base", (0, -0.85, -0.1), (30, 1.9, 0.16), M["grout"], 0)
    for row in range(5):
        x, y = -8 - rnd.random() * 0.5, -0.2 - row * 0.34
        while x < 8:
            w = rnd.uniform(0.42, 0.72)
            box("Paving stone", (x + w / 2, y, -0.025 + rnd.uniform(-0.003, 0.003)), (w - 0.012, 0.328, 0.05), M["stone"], 0.008)
            x += w
    for i in range(18):
        box("Curb stone", (-8.1 + i * 0.95, -1.9, -0.08), (0.94, 0.22, 0.2), M["curb"], 0.03)
    box("Road", (0, -7.95, -0.2), (40, 12, 0.08), M["road"], 0)
    box("Road line", (0, -2.35, -0.1595), (40, 0.06, 0.002), M["line"], 0)


def leaf(M, base, yaw, lean, length, width, mat="leaf"):
    """One curved leaf with a fold down the middle."""
    verts, faces, n = [], [], 9
    for i in range(n):
        t = i / (n - 1)
        out, up = length * math.sin(lean * t) / max(lean, 0.01), length * (1 - math.cos(lean * t)) / max(lean, 0.01)
        w = width * math.sin(math.pi * min(1, t * 0.93 + 0.06)) ** 0.8
        z = length * t * math.cos(lean) + out * 0.25 - up * 0.45
        r = length * t * math.sin(lean) + up * 0.25
        for s, dz in ((-1, 0.18), (0, 0), (1, 0.18)):
            verts.append((r * math.cos(yaw) - s * w * math.sin(yaw), r * math.sin(yaw) + s * w * math.cos(yaw), z + dz * w))
    for i in range(n - 1):
        faces += [(i * 3 + k, i * 3 + k + 1, i * 3 + k + 4, i * 3 + k + 3) for k in (0, 1)]
    o = mesh("Leaf", verts, faces, M[mat])
    o.location = base
    o.modifiers.new("Smooth", "SUBSURF").render_levels = 1
    o.modifiers.new("Thick", "SOLIDIFY").thickness = 0.004
    return o


def pot(M, at, r, h):
    prof = [(0.0001, 0), (r * 0.68, 0), (r * 0.72, 0.01), (r * 0.93, h * 0.76), (r * 1.05, h * 0.78), (r * 1.07, h * 0.98), (r, h), (r * 0.9, h * 0.98), (r * 0.88, h * 0.85)]
    lathe("Pot", prof, M["terra"], at, 48)
    disc("Soil", r * 0.89, 0.02, M["soil"], (at[0], at[1], at[2] + h * 0.85))
    return (at[0], at[1], at[2] + h * 0.86)


def rubber_plant(M, at, size=1.0, n=11, seed=1):
    rnd = random.Random(seed)
    x, y, z = pot(M, at, 0.23 * size, 0.44 * size)
    for i in range(n):
        yaw, lean, tall = i * 2.4 + rnd.uniform(-0.2, 0.2), rnd.uniform(0.35, 1.15), rnd.uniform(0.1, 0.42) * size
        tip = (x + 0.12 * size * math.cos(yaw), y + 0.12 * size * math.sin(yaw), z + tall)
        tube("Stem", [(x, y, z), (x + 0.05 * size * math.cos(yaw), y + 0.05 * size * math.sin(yaw), z + tall * 0.6), tip], 0.008 * size, M["leaf"])
        leaf(M, tip, yaw, lean, rnd.uniform(0.38, 0.5) * size, 0.085 * size, "leaf" if i % 3 else "leaf2")


def bush(M, at, r, n=70, seed=2, mat="leaf", in_pot=True):
    rnd = random.Random(seed)
    x, y, z = pot(M, at, r, r * 1.7) if in_pot else at
    for _ in range(n):
        yaw, t = rnd.uniform(0, math.tau), rnd.random()
        d = r * 0.85 * math.sqrt(t)
        p = (x + d * math.cos(yaw), y + d * math.sin(yaw), z + r * 1.1 * (1 - t * 0.7) * rnd.uniform(0.5, 1))
        leaf(M, p, yaw + rnd.uniform(-0.5, 0.5), 0.35 + t, r * rnd.uniform(0.45, 0.7), r * 0.17, mat)


def stool(M, at):
    x, y, z = at
    box("Stool seat", (x, y, z + 0.47), (0.56, 0.3, 0.055), M["stool"], 0.02)
    for sx in (-1, 1):
        for sy in (-1, 1):
            box("Stool leg", (x + sx * 0.215, y + sy * 0.1, z + 0.22), (0.045, 0.045, 0.46), M["stool"], 0.012, rot=(-sy * 0.08, -sx * 0.08, 0))
        box("Stool rail", (x + sx * 0.225, y, z + 0.17), (0.03, 0.22, 0.03), M["stool"], 0.008)
    box("Stool rail", (x, y, z + 0.2), (0.45, 0.03, 0.03), M["stool"], 0.008)


def chalkboard(M, at):
    import bpy
    root = bpy.data.objects.new("CHALKBOARD", None)
    bpy.context.scene.collection.objects.link(root)
    parts = [
        panel("Chalkboard frame", rect(-0.25, 0.25, 0, 0.98), [rect(-0.2, 0.2, 0.17, 0.92)], 0, 0.035, M["wood"], 0.008),
        box("Blackboard", (0, 0.02, 0.55), (0.42, 0.015, 0.78), M["board"], 0),
        text("Chalk title", "Today's", SCRIPT, 0.125, (0, 0.008, 0.82), M["chalk"], 0.001),
        text("Chalk title 2", "cakes", SCRIPT, 0.125, (0, 0.008, 0.715), M["chalk"], 0.001),
        tube("Chalk cake", [(-0.09, 0.008, 0.36), (-0.09, 0.008, 0.46), (0.09, 0.008, 0.46), (0.09, 0.008, 0.36), (-0.09, 0.008, 0.36)], 0.0035, M["chalk"]),
        tube("Chalk icing", [(-0.09 + 0.18 * i / 24, 0.008, 0.425 + 0.013 * math.sin(i * math.pi / 3)) for i in range(25)], 0.003, M["chalk"]),
        tube("Chalk plate", [(-0.13, 0.008, 0.35), (0.13, 0.008, 0.35)], 0.0035, M["chalk"]),
        tube("Chalk heart", [(0.045 * math.sin(t) ** 3, 0.008, 0.54 + 0.003 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))) for t in [i * math.tau / 30 for i in range(31)]], 0.0035, M["chalk"]),
        text("Chalk small", "please come in", SERIF, 0.043, (0, 0.008, 0.25), M["chalk"], 0.001),
    ]
    back = panel("Chalkboard back", rect(-0.25, 0.25, 0, 0.96), [rect(-0.2, 0.2, 0.17, 0.9)], 0, 0.03, M["wood"], 0.008)
    back.rotation_euler, back.location = (math.pi / 2 + 0.3, 0, 0), (0, 0.42, 0.01)
    for p in [*parts, back]:
        p.parent = root
    root.location, root.rotation_euler = at, (-0.13, 0, -0.28)


def neighbours(M):
    for s in (-1, 1):
        x = s * 5.0
        rows = [rect(x + dx - 0.42, x + dx + 0.42, z, z + 1.35) for dx in (-2.2, -0.75, 0.75, 2.2) for z in (1.0, 3.7)]
        panel("Next door wall", rect(x - 3.05, x + 3.05, -0.05, 7), rows, 0.3, 0.2, M["next"])
        for i, r in enumerate(rows):
            cx, cz = (r[0][0] + r[1][0]) / 2, (r[0][1] + r[2][1]) / 2
            box("Next door glass", (cx, 0.46, cz), (0.9, 0.02, 1.4), M["home" if i in (3, 4) else "dusk"], 0)
            if i in (3, 4):  # someone is home: curtains
                for side in (-1, 1):
                    folds = [(cx + side * (0.41 - 0.022 * k), 0.43 + 0.012 * (k % 2)) for k in range(11)]
                    v = [(px, py, cz + dz) for px, py in folds for dz in (-0.67, 0.67)]
                    mesh("Curtain", v, [(k * 2, k * 2 + 2, k * 2 + 3, k * 2 + 1) for k in range(10)], M["curtain"])
            if i in (0, 2, 5, 7):
                box("Flower box", (cx, 0.1, cz - 0.62), (0.8, 0.16, 0.15), M["terra"], 0.02)
                for k in range(5):
                    bush(M, (cx - 0.3 + k * 0.15, 0.1, cz - 0.58), 0.1, 16, i * 9 + k, "leaf2", False)
                    ball("Flower", 0.03, M["blush" if k % 2 else "red"], (cx - 0.3 + k * 0.15, 0.03, cz - 0.44 - 0.03 * (k % 2)))
            box("Next door bar", (cx, 0.38, cz), (0.05, 0.05, 1.36), M["pipe"])
            box("Next door bar", (cx, 0.38, cz + 0.2), (0.84, 0.05, 0.05), M["pipe"])
            box("Next door sill", (cx, 0.22, cz - 0.71), (1.0, 0.2, 0.07), M["next"])
        box("Next door ledge", (x, 0.2, 3.1), (6.1, 0.28, 0.14), M["next"], 0.03)
        box("Next door base", (x, 0.25, 0.25), (6.1, 0.18, 0.5), M["pipe"], 0.03)
    tube("Drain pipe", [(-2.0, 0.08, 0), (-2.0, 0.08, 7)], 0.055, M["pipe"])
    for z in (1.4, 3.6, 5.2):
        disc("Pipe ring", 0.072, 0.05, M["pipe"], (-2.0, 0.08, z))


def lamp_post(M, x):
    tube("Lamp post", [(x, -1.5, 0), (x, -1.5, 2.75)], 0.035, M["metal"])
    disc("Lamp foot", 0.09, 0.22, M["metal"], (x, -1.5, 0), 0.03)
    ball("Street lamp", 0.15, M["lamp"], (x, -1.5, 2.9))
    disc("Lamp cap", 0.1, 0.05, M["metal"], (x, -1.5, 3.03), 0.02)
    light("Street light", "POINT", (x, -1.72, 2.85), (1, 0.6, 0.28), 45, 0.15)


def build(M):
    ground(M); neighbours(M)
    rubber_plant(M, (-1.98, -0.62, 0)); bush(M, (-1.52, -0.78, 0), 0.15)
    stool(M, (-1.05, -0.5, 0)); chalkboard(M, (1.6, -0.85, 0.005))
    for x, r, seed, mat in ((-1.65, 0.13, 5, "leaf"), (-0.95, 0.16, 6, "leaf2"), (1.0, 0.12, 7, "leaf2"), (1.6, 0.14, 8, "leaf")):
        bush(M, (x, -0.2, 4.905), r, 45, seed, mat)
    rubber_plant(M, (2.75, -0.35, 0), 1.15, 12, 9); bush(M, (3.3, -0.5, 0), 0.2, 80, 10, "leaf2")
    lamp_post(M, -4.0); lamp_post(M, 4.0)
