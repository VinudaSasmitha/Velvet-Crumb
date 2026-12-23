"""The shop front: wall, wooden frame, door, awning and glowing sign."""
import math
import bpy
from kit import arch, ball, box, disc, light, mesh, panel, rect, text, tube
from pathlib import Path

FONTS = Path(__file__).parent / "fonts"
SCRIPT, SERIF = str(FONTS / "parisienne-400.ttf"), str(FONTS / "fraunces-600.ttf")


def walls(M):
    panel("Shop wall", rect(-1.88, 1.88, 0, 6.6), [rect(-1.62, 1.62, 0.05, 2.98), rect(-0.95, 0.95, 4.98, 6.4)], 0, 0.2, M["plaster"])
    lights = [arch(s * 1.09 - 0.42, s * 1.09 + 0.42, 0.84, 2.34) for s in (-1, 1)]
    holes = [*lights, rect(-0.5, 0.5, 0.12, 2.48), rect(-0.5, 0.5, 2.58, 2.86)]
    panel("Wooden shop front", rect(-1.62, 1.62, 0.05, 2.98), holes, -0.03, 0.14, M["wood"], 0.014)
    for s in (-1, 1):
        c = s * 1.09
        panel("Window trim", arch(c - 0.46, c + 0.46, 0.8, 2.34), [arch(c - 0.405, c + 0.405, 0.84, 2.34)], -0.06, 0.08, M["wood"])
        box("Window bar, across", (c, -0.01, 2.3), (0.84, 0.045, 0.045), M["beam"])
        box("Window bar, up", (c, -0.01, 2.54), (0.04, 0.045, 0.45), M["wood"])
        box("Window glass", (c, 0.03, 1.8), (0.84, 0.004, 1.95), M["glass"], 0)
        box("Window sill", (c, -0.1, 0.8), (1.1, 0.24, 0.075), M["beam"])
        box("Lower panel", (c, -0.05, 0.45), (1.04, 0.12, 0.62), M["panel"])
        panel("Lower panel trim", rect(c - 0.41, c + 0.41, 0.22, 0.68), [rect(c - 0.375, c + 0.375, 0.255, 0.645)], -0.13, 0.03, M["panel"], 0.008)
        box("Skirting", (c, -0.08, 0.08), (1.1, 0.18, 0.17), M["red"], 0.02)
        for x in (s * 0.57, s * 1.61):
            box("Post", (x, -0.07, 1.5), (0.1, 0.12, 2.98), M["wood"], 0.018)
        box("Awning bracket", (s * 1.72, -0.22, 2.75), (0.06, 0.07, 0.75), M["wood"], 0.015, rot=(0.5, 0, 0))
    box("Transom bar", (0, -0.07, 2.53), (1.05, 0.12, 0.1), M["beam"], 0.018)
    box("Transom glass", (0, 0.03, 2.72), (1, 0.004, 0.28), M["glass"], 0)
    box("Door step", (0, -0.2, 0.05), (1.16, 0.5, 0.13), M["stone"], 0.02)
    box("Door mat", (0, -0.72, 0.012), (1.0, 0.36, 0.024), M["mat"], 0.01)


def door(M):
    """Everything hangs from one hinge, so the door can swing open in the walk-in shot."""
    hinge = bpy.data.objects.new("DOOR_HINGE", None)
    bpy.context.scene.collection.objects.link(hinge)
    parts = [
        panel("Door", rect(-0.49, 0.49, 0.13, 2.47), [rect(-0.35, 0.35, 1.07, 2.33), rect(-0.36, 0.36, 0.27, 0.93)], -0.02, 0.07, M["wood"]),
        panel("Door glass trim", rect(-0.375, 0.375, 1.045, 2.355), [rect(-0.34, 0.34, 1.08, 2.32)], -0.035, 0.03, M["wood"], 0.008),
        box("Door lower board", (0, 0.03, 0.6), (0.74, 0.03, 0.68), M["wood"], 0),
        box("Door raised board", (0, 0.005, 0.6), (0.6, 0.04, 0.54), M["wood"], 0.018),
        box("Door glass", (0, 0.015, 1.7), (0.72, 0.004, 1.28), M["glass"], 0),
        box("Handle plate", (-0.425, -0.03, 1.27), (0.055, 0.02, 0.34), M["metal"], 0.01),
        tube("Handle", [(-0.425, -0.03, 1.33), (-0.425, -0.085, 1.33), (-0.31, -0.085, 1.32)], 0.013, M["metal"]),
    ]
    hinge.location = (0.49, 0.02, 0)
    for p in parts:
        p.parent = hinge
        p.location = p.location - hinge.location
    return hinge


def awning(M, stripes=13):
    top_y, top_z, low_y, low_z = -0.06, 3.58, -1.0, 3.02
    for i in range(stripes):
        a, b = i / stripes * 2 - 1, (i + 1) / stripes * 2 - 1
        verts, faces, cols = [], [], 12
        for r in range(9):  # sloping cloth, sagging a little
            t = r / 8
            half, sag = 1.68 + 0.2 * t, 0.035 * math.sin(math.pi * t)
            for c in range(cols + 1):
                verts.append(((a + (b - a) * c / cols) * half, top_y + (low_y - top_y) * t, top_z + (low_z - top_z) * t - sag))
        for r in range(1, 6):  # hanging edge with a round scallop
            for c in range(cols + 1):
                u = c / cols * 2 - 1
                drop = 0.15 + 0.13 * math.sqrt(max(0, 1 - u * u))
                verts.append(((a + (b - a) * c / cols) * 1.88, low_y - 0.015, low_z - drop * r / 5))
        w = cols + 1
        faces = [(r * w + c, r * w + c + 1, (r + 1) * w + c + 1, (r + 1) * w + c) for r in range(13) for c in range(cols)]
        o = mesh("Awning stripe", verts, faces, M["ivory" if i % 2 else "red"])
        o.modifiers.new("Cloth", "SOLIDIFY").thickness = 0.012
    tube("Awning rail", [(-1.88, low_y, low_z), (1.88, low_y, low_z)], 0.014, M["wood"])


def notched(w, h, r, steps=8):
    """A rectangle whose corners are scooped inwards, like a ticket."""
    pts = []
    for sx, sz, start in ((1, 1, 270), (-1, 1, 360), (-1, -1, 90), (1, -1, 180)):
        for i in range(steps + 1):
            a = math.radians(start - 90 * i / steps)
            pts.append((sx * w + r * math.cos(a), sz * h + r * math.sin(a)))
    return pts


def sign(M, z=4.13):
    up = lambda pts: [(x, y + z) for x, y in pts]
    for name, bz, d in (("Beam under sign", 3.63, 0.24), ("Cornice", 4.83, 0.42)):
        box(name, (0, -d / 2 + 0.02, bz), (3.95, d, 0.11 if d < 0.3 else 0.15), M["beam"], 0.02)
    box("Cornice lip", (0, -0.12, 4.72), (3.8, 0.24, 0.07), M["beam"], 0.02)
    for s in (-1, 1):
        box("Cornice bracket", (s * 1.72, -0.13, 4.6), (0.12, 0.24, 0.22), M["wood"], 0.03)
    panel("Sign board", up(notched(1.0, 0.34, 0.1)), [], -0.05, 0.06, M["slate"])
    panel("Sign frame", up(notched(1.05, 0.39, 0.1)), [up(notched(1.0, 0.34, 0.1))], -0.09, 0.1, M["wood"], 0.01)
    text("Sign letters", "Velvet & Crumb", SCRIPT, 0.385, (0, -0.09, z + 0.045), M["neon"], 0.012)
    text("Sign line", "BOUTIQUE  CAKE  SHOP", SERIF, 0.082, (0, -0.085, z - 0.225), M["neon"], 0.004)
    w, h, spots = 1.13, 0.47, []
    spots += [(-0.96 + 1.92 * i / 12, s * h) for i in range(13) for s in (-1, 1)]
    spots += [(s * w, -0.33 + 0.66 * i / 4) for i in range(5) for s in (-1, 1)]
    for x, dz in spots:
        disc("Bulb cup", 0.026, 0.03, M["brass"], (x, -0.02, z + dz), 0.005, 16).rotation_euler = (math.pi / 2, 0, 0)
        ball("Bulb", 0.03, M["bulb"], (x, -0.075, z + dz))
    light("Sign glow", "AREA", (0, -0.7, z), (1, 0.55, 0.22), 26, 2.6, (0, 0, z), 0.8)


def upstairs(M):
    box("Upstairs glass", (0, 0.12, 5.7), (2, 0.02, 1.6), M["dusk"], 0)
    panel("Upstairs frame", rect(-1.06, 1.06, 4.9, 6.5), [rect(-0.95 + i * 0.49, -0.52 + i * 0.49, 5.02, 6.4) for i in range(4)], -0.03, 0.12, M["wood"])
