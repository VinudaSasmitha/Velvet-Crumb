"""Our own pastry chef: a cheerful young woman with a big hat, a braid and a berry-red apron."""
import math

import bpy
from kit import ball, disc, lathe, mesh, tube
from materials import plain
from mathutils import Vector

R = 0.2  # head size; everything on the face is placed from this


def palette(M):
    M.update({
        "skin": plain("Skin", "#eeb088", 0.5, soft=0.2), "cheek": plain("Cheeks", "#e8836f", 0.6, soft=0.2),
        "hair": plain("Hair", "#3a1a10", 0.38, coat=0.25), "eye": plain("Eyes", "#1d0d0a", 0.08, coat=1.0),
        "spark": plain("Eye sparkle", "#ffffff", 0.3, glow=2.5), "lip": plain("Smile", "#8f2a2a", 0.5),
        "linen": plain("Chef whites", "#fbf0e0", 0.8), "apron": plain("Apron", "#a81f2b", 0.75),
        "bag": plain("Piping bag", "#f7e6da", 0.45, soft=0.15), "steel": plain("Nozzle", "#c9c3bd", 0.2, metal=1),
    })


def shell(name, r, scale, keep, mat, parent, thick=0.012):
    """Part of a ball: only the faces whose middle passes `keep`."""
    n, m, v, f = 40, 28, [], []
    for j in range(m + 1):
        for i in range(n):
            a, b = math.tau * i / n, math.pi * j / m
            v.append((r * scale[0] * math.sin(b) * math.cos(a), r * scale[1] * math.sin(b) * math.sin(a), r * scale[2] * math.cos(b)))
    for j in range(m):
        for i in range(n):
            q = (j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n)
            c = sum((Vector(v[k]) for k in q), Vector()) / 4 / r
            if keep(c):
                f.append(q)
    o = mesh(name, v, f, mat, True, parent)
    s = o.modifiers.new("Thick", "SOLIDIFY")
    s.thickness, s.offset = thick, 1
    o.modifiers.new("Soft", "SUBSURF").render_levels = 1
    return o


def on_face(x, z, lift=0.0):
    """Point on the front of the face, x and z in head sizes."""
    y = -math.sqrt(max(0.0, 1 - x * x - z * z)) * 0.94
    return (x * R, y * R - lift, z * R)


def face(M, head):
    ball("Head", R, M["skin"], (0, 0, 0), (1, 0.94, 0.97), head)
    open_eyes, happy = [], []
    for s in (-1, 1):
        ball("Ear", 0.035, M["skin"], (s * R * 0.98, 0.01, -0.02), (0.5, 0.8, 1.1), head)
        ball("Earring", 0.011, M["brass"], (s * R * 1.03, -0.005, -0.062), parent=head)
        eye = ball("Eye", 0.037, M["eye"], on_face(s * 0.37, -0.1, -0.012), (0.82, 0.5, 1.2), head)
        a = ball("Sparkle", 0.0105, M["spark"], on_face(s * 0.37 + 0.055, -0.0, 0.0095), (1, 0.5, 1), head)
        b = ball("Sparkle", 0.005, M["spark"], on_face(s * 0.37 - 0.05, -0.2, 0.0095), (1, 0.5, 1), head)
        lash = tube("Lash", [on_face(s * (0.37 + 0.2 * k), 0.12 - 0.15 * k * k - 0.02 * k, 0.008) for k in (-0.9, -0.5, 0, 0.5, 0.9, 1.2)], 0.0048, M["eye"], head)
        open_eyes += [eye, a, b, lash]
        happy.append(tube("Happy eye", [on_face(s * 0.37 + 0.17 * k, -0.13 + 0.14 * (1 - k * k), 0.006) for k in [i / 6 - 1 for i in range(13)]], 0.0065, M["eye"], head))
        tube("Brow", [on_face(s * (0.37 + 0.18 * k), 0.29 - 0.07 * k * k, 0.006) for k in (-1, -0.5, 0, 0.5, 1)], 0.0055, M["hair"], head)
        ball("Cheek", 0.04, M["cheek"], on_face(s * 0.58, -0.36, -0.006), (0.95, 0.35, 0.7), head).rotation_euler.z = s * 0.55
    ball("Nose", 0.016, M["skin"], on_face(0, -0.25, 0.004), (1, 0.9, 0.8), head)
    tube("Smile", [on_face(0.19 * k, -0.45 - 0.09 * (1 - k * k), 0.004) for k in [i / 6 - 1 for i in range(13)]], 0.006, M["lip"], head)
    laugh = lathe("Laugh", [(0.0001, 0), (0.03, 0.001), (0.036, 0.005), (0.0001, 0.007)], M["lip"], on_face(0, -0.47, 0.004), 24, head)
    laugh.rotation_euler, laugh.scale = (math.pi / 2 - 0.45, 0, 0), (1.15, 0.75, 1)
    return open_eyes, [*happy, laugh]


def hair_and_hat(M, head):
    def keep(c):
        hairline = 0.42 - 0.5 * abs(c.x) ** 2.2
        return c.y > 0.05 or c.z > hairline or (abs(c.x) > 0.86 and c.y > -0.3)
    shell("Hair", R * 1.05, (1.03, 1.0, 1.02), keep, M["hair"], head, 0.014)
    for x, z, w, tilt in ((-0.52, 0.5, 1.25, 0.75), (-0.2, 0.61, 1.35, 0.35), (0.16, 0.6, 1.3, -0.3), (0.52, 0.47, 1.25, -0.8)):
        o = ball("Fringe", 0.052, M["hair"], on_face(x, z, 0.0), (w, 0.42, 0.72), head)
        o.rotation_euler = (0, tilt, x * 0.9)
    for s in (-1, 1):
        lock = ball("Side lock", 0.03, M["hair"], (s * R * 0.99, -0.045, -0.055), (0.55, 0.7, 2.5), head)
        lock.rotation_euler.y = s * 0.12
    for i in range(8):  # braid resting on her shoulder
        t = i / 7
        ball("Braid", 0.05 - 0.014 * t, M["hair"], (R * 0.86 + 0.045 * math.sin(t * 2.6), 0.045 - 0.13 * t, -0.13 - 0.21 * t), (1.0, 0.85, 0.72), head).rotation_euler.y = 0.5 * (-1) ** i
    disc("Braid ribbon", 0.024, 0.022, M["apron"], (R * 0.9, -0.09, -0.375), 0.006, 20, head)
    ball("Braid end", 0.03, M["hair"], (R * 0.9, -0.09, -0.4), (0.8, 0.8, 1.3), head)
    hat = bpy.data.objects.new("HAT", None)
    bpy.context.scene.collection.objects.link(hat)
    hat.parent, hat.location, hat.rotation_euler = head, (0, 0.03, R * 0.74), (-0.12, 0.09, 0)
    disc("Hat band", 0.158, 0.085, M["linen"], (0, 0, 0), 0.012, 56, hat)
    disc("Hat ribbon", 0.1605, 0.022, M["apron"], (0, 0, 0.008), 0.004, 56, hat)
    puff = [(0.145, 0.07), (0.17, 0.1), (0.212, 0.15), (0.225, 0.195), (0.205, 0.24), (0.15, 0.272), (0.075, 0.284), (0.0001, 0.284)]
    lathe("Hat puff", puff, M["linen"], (0, 0, 0), 120, hat, 0.045, 11).modifiers.new("Soft", "SUBSURF").render_levels = 1


def body(M, root):
    prof = [(0.21, -0.75), (0.2, -0.55), (0.165, -0.4), (0.15, -0.3), (0.162, -0.18), (0.168, -0.09), (0.135, -0.025), (0.075, 0.01), (0.055, 0.03)]
    lathe("Chef whites", prof, M["linen"], (0, 0, 0), 48, root).scale = (1.08, 0.82, 1)
    lathe("Neck", [(0.052, -0.02), (0.048, 0.03), (0.05, 0.1)], M["skin"], (0, 0, 0), 24, root)

    def bib(r_, z_):
        return [(r_ * 1.08 * math.sin(a), -r_ * 0.82 * math.cos(a), z_) for a in [(-1 + i / 8) * w for i in range(17)]]
    v, f = [], []
    for r_, z_, w in ((0.177, -0.1, 0.62), (0.174, -0.18, 0.72), (0.163, -0.29, 0.85), (0.176, -0.4, 1.5), (0.215, -0.56, 1.6), (0.225, -0.74, 1.6)):
        v += bib(r_, z_)
    for j in range(5):
        f += [(j * 17 + i, j * 17 + i + 1, (j + 1) * 17 + i + 1, (j + 1) * 17 + i) for i in range(16)]
    o = mesh("Apron", v, f, M["apron"], True, root)
    o.modifiers.new("Thick", "SOLIDIFY").thickness = 0.008
    o.modifiers.new("Soft", "SUBSURF").render_levels = 2
    for s in (-1, 1):
        tube("Apron strap", [(s * 0.1, -0.12, -0.1), (s * 0.108, -0.105, -0.04), (s * 0.085, -0.045, 0.012), (s * 0.06, 0.03, 0.03)], 0.012, M["apron"], root)
        ball("Gold button", 0.013, M["brass"], (s * 0.098, -0.136, -0.112), (1, 0.6, 1), root)
        ball("Collar", 0.05, M["linen"], (s * 0.04, -0.042, 0.018), (1, 0.55, 0.5), root).rotation_euler.y = s * 0.55
    ball("Scarf knot", 0.02, M["apron"], (0, -0.078, 0.01), parent=root)


def curve(a, b, c, n=14):
    a, b, c = Vector(a), Vector(b), Vector(c)
    return [a * (1 - t) ** 2 + b * 2 * t * (1 - t) + c * t * t for t in [i / (n - 1) for i in range(n)]]


class Arm:
    """A sleeve, a cuff and a mitten hand that reach from the shoulder to wherever the hand must be."""

    def __init__(self, M, side):
        self.side = side
        self.sleeve = tube("Sleeve", [(0, 0, i) for i in range(14)], 0.05, M["linen"])
        self.fore = tube("Forearm", [(0, 0, i) for i in range(14)], 0.031, M["skin"])
        self.cuff = ball("Cuff", 0.056, M["linen"], (0, 0, 0), (1, 1, 0.6))
        self.hand = bpy.data.objects.new("HAND", None)
        bpy.context.scene.collection.objects.link(self.hand)
        ball("Palm", 0.041, M["skin"], (0, 0, 0), (0.95, 0.8, 1), self.hand)
        for i in range(4):
            ball("Finger", 0.0155, M["skin"], (-side * 0.03, -0.024, 0.027 - 0.0185 * i), (1.5, 1.05, 0.95), self.hand)
        ball("Thumb", 0.0165, M["skin"], (-side * 0.016, -0.036, 0.034), (0.9, 1.0, 1.4), self.hand)

    def reach(self, shoulder, hand):
        sh, ha = Vector(shoulder), Vector(hand)
        elbow = (sh + ha) / 2 + Vector((self.side * 0.14, 0.05, -0.13))
        pts = curve(sh, elbow, ha)
        for obj, part in ((self.sleeve, curve(*[pts[0], pts[4], pts[8]])), (self.fore, curve(*[pts[7], pts[10], pts[13]]))):
            for p, co in zip(obj.data.splines[0].points, part):
                p.co = (*co, 1)
        self.cuff.location = pts[8]
        self.cuff.rotation_euler = (pts[9] - pts[7]).to_track_quat("Z", "Y").to_euler()
        self.hand.location = ha


class Chef:
    def __init__(self, M, at):
        palette(M)
        new = lambda n: bpy.data.objects.new(n, None)
        self.root, self.head = new("CHEF"), new("CHEF_HEAD")
        for o in (self.root, self.head):
            bpy.context.scene.collection.objects.link(o)
        self.at = Vector(at)  # the base of her neck
        self.head.parent = self.root
        body(M, self.root)
        self.eyes, self.happy = face(M, self.head)
        hair_and_hat(M, self.head)
        self.right, self.left = Arm(M, 1), Arm(M, -1)
        self.bag = bpy.data.objects.new("PIPING_BAG", None)
        bpy.context.scene.collection.objects.link(self.bag)
        lathe("Nozzle", [(0.005, 0), (0.007, 0.0), (0.014, 0.04), (0.012, 0.04)], M["steel"], (0, 0, 0), 24, self.bag)
        lathe("Bag", [(0.012, 0.032), (0.03, 0.08), (0.046, 0.13), (0.05, 0.165), (0.036, 0.195), (0.016, 0.215), (0.022, 0.25), (0.034, 0.275), (0.0001, 0.27)], M["bag"], (0, 0, 0), 60, self.bag, 0.035, 9)

    def pose(self, tip, squeeze=0.0, lift=0.0, smile=False, blink=False, nod=0.0, sway=0.0):
        """tip: where the nozzle points. lift: bag raised, with a cheerful look at the camera."""
        self.root.location = self.at + Vector((sway * 0.4, 0, 0.004 * math.sin(squeeze * math.pi)))
        self.root.rotation_euler.y = sway * 0.3
        self.head.location = (0, -0.012, 0.225)
        self.head.rotation_euler = (0.2 * (1 - lift) + nod, 0.1 * (1 - lift) - 0.13 * lift + sway, -0.12 * (1 - lift))
        for o in self.eyes:
            o.hide_render = smile or blink
        for i, o in enumerate(self.happy):
            o.hide_render = not (smile or (blink and i < 2))
        tip = Vector(tip) + Vector((0.12, 0.05, 0.1)) * lift
        self.bag.location, self.bag.rotation_euler = tip, (-0.42 + 0.15 * lift, 0.42 + 0.1 * lift, 0)
        up = self.bag.rotation_euler.to_matrix() @ Vector((0, 0, 1))
        grip = 0.165 - 0.012 * squeeze
        self.right.reach(self.at + Vector((0.155, 0, -0.075)), tip + up * grip + Vector((0.03, 0.012, 0)))
        return up


