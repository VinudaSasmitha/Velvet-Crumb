"""Small modelling helpers shared by every Velvet & Crumb scene."""
import math
import bpy
from mathutils import Vector


def link(obj, mat=None, parent=None):
    if obj.name not in bpy.context.scene.collection.all_objects:
        bpy.context.scene.collection.objects.link(obj)
    if mat:
        obj.data.materials.append(mat)
    if parent:
        obj.parent = parent
    return obj


def mesh(name, verts, faces, mat, smooth=True, parent=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.polygons.foreach_set("use_smooth", [smooth] * len(me.polygons))
    me.update()
    return link(bpy.data.objects.new(name, me), mat, parent)


def bevel(obj, width, segments=3):
    mod = obj.modifiers.new("Soft edges", "BEVEL")
    mod.width, mod.segments, mod.limit_method = width, segments, "ANGLE"
    mod.harden_normals = True
    return obj


def box(name, center, size, mat, soft=0.015, parent=None, rot=(0, 0, 0)):
    x, y, z = (s / 2 for s in size)
    v = [(a, b, c) for a in (-x, x) for b in (-y, y) for c in (-z, z)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    obj = mesh(name, v, f, mat, True, parent)
    obj.location, obj.rotation_euler = center, rot
    return bevel(obj, min(soft, min(size) * 0.45)) if soft else obj


def lathe(name, profile, mat, at=(0, 0, 0), steps=40, parent=None, wobble=0.0, waves=0):
    """Spin (radius, height) points round the Z axis. waves/wobble make piped cream ridges."""
    verts, faces, n = [], [], len(profile)
    for s in range(steps):
        a = math.tau * s / steps
        for i, (r, z) in enumerate(profile):
            k = 1 + wobble * math.cos(waves * (a + i * 0.16)) if waves else 1
            verts.append((r * k * math.cos(a), r * k * math.sin(a), z))
        t = (s + 1) % steps
        faces += [(s * n + i, t * n + i, t * n + i + 1, s * n + i + 1) for i in range(n - 1)]
    obj = mesh(name, verts, faces, mat, True, parent)
    obj.location = at
    return obj


def disc(name, r, h, mat, at, soft=0.02, steps=48, parent=None):
    """A cylinder with rounded edges, standing on `at`."""
    s = min(soft, h * 0.49, r * 0.49)
    arc = [(r - s + s * math.sin(t * math.pi / 8), s - s * math.cos(t * math.pi / 8)) for t in range(5)]
    top = [(p[0], h - p[1]) for p in reversed(arc)]
    return lathe(name, [(0.0001, 0)] + arc + top + [(0.0001, h)], mat, at, steps, parent)


def ball(name, r, mat, at, scale=(1, 1, 1), parent=None):
    prof = [(max(r * math.sin(math.pi * i / 14), 1e-4), -r * math.cos(math.pi * i / 14)) for i in range(15)]
    obj = lathe(name, prof, mat, at, 24, parent)
    obj.scale = scale
    return obj


def panel(name, outer, holes, y, depth, mat, soft=0.012, parent=None):
    """Flat board facing the street, cut from (x, z) outlines; its front face is at `y`."""
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions, cu.fill_mode = "2D", "BOTH"
    cu.extrude, cu.bevel_depth, cu.bevel_resolution = depth / 2 - soft, soft, 2
    cu.offset = -soft
    for pts in [outer, *holes]:
        sp = cu.splines.new("POLY")
        sp.points.add(len(pts) - 1)
        for p, (x, z) in zip(sp.points, pts):
            p.co = (x, z, 0, 1)
        sp.use_cyclic_u = True
    obj = link(bpy.data.objects.new(name, cu), mat, parent)
    obj.rotation_euler = (math.pi / 2, 0, 0)
    obj.location = (0, y + depth / 2, 0)
    return obj


def rect(x0, x1, z0, z1):
    return [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]


def arch(x0, x1, z0, spring, steps=24):
    c, r = (x0 + x1) / 2, (x1 - x0) / 2
    top = [(c + r * math.cos(math.pi * i / steps), spring + r * math.sin(math.pi * i / steps)) for i in range(steps + 1)]
    return [(x0, z0), (x1, z0), *top]


def tube(name, pts, r, mat, parent=None):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution = "3D", r, 3
    sp = cu.splines.new("POLY")
    sp.points.add(len(pts) - 1)
    for p, co in zip(sp.points, pts):
        p.co = (*co, 1)
    cu.use_fill_caps = True
    return link(bpy.data.objects.new(name, cu), mat, parent)


def text(name, body, font, size, at, mat, depth=0.01, parent=None, rot=(math.pi / 2, 0, 0)):
    cu = bpy.data.curves.new(name, "FONT")
    cu.body, cu.font, cu.size = body, bpy.data.fonts.load(font, check_existing=True), size
    cu.align_x, cu.align_y = "CENTER", "CENTER"
    cu.extrude, cu.bevel_depth = depth, depth * 0.4
    obj = link(bpy.data.objects.new(name, cu), mat, parent)
    obj.location, obj.rotation_euler = at, rot
    return obj


def look_at(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()


def light(name, kind, at, color, watts, size=0.1, target=None, size_y=None):
    d = bpy.data.lights.new(name, kind)
    d.color, d.energy = color, watts
    if kind == "AREA":
        d.size = size
        if size_y:
            d.shape, d.size_y = "RECTANGLE", size_y
    else:
        d.shadow_soft_size = size
    obj = link(bpy.data.objects.new(name, d))
    obj.location = at
    obj.visible_glossy = False  # lights must not show up as shapes in the glass
    if target:
        look_at(obj, target)
    return obj
