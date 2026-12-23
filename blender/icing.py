"""The chef ices a cake: the cake turns, she pipes one swirl after another, then the berries land.

python blender/icing.py --frames 48 [--only 0 24 47] [--scale 50] [--samples 32]
"""
import argparse
import math
import random
import time
from pathlib import Path

import bpy
from build_shop import HERE, build, set_shot
from cakes import dollop, stand, strawberry
from chef import Chef
from kit import ball, disc, light, look_at, tube
from mathutils import Vector
from walk_in import ease

CAKE, SIZE, SWIRLS = Vector((-0.03, 2.2, 1.08)), 0.185, 12
PIPE_ANGLE = -0.2  # where the nozzle works, seen from above


def clear_counter():
    """Make room: hide the display cakes, candles and jars that stand in the middle of the counter."""
    for o in bpy.context.scene.objects:
        p = o.matrix_world.translation
        if 1.9 < p.y < 2.6 and 1.07 < p.z < 2.0 and -0.62 < p.x < 0.62 and not o.name.startswith("Counter"):
            o.hide_render = True


class Icing:
    def __init__(self, M):
        bpy.context.view_layer.update()
        clear_counter()
        top = stand(M, CAKE, SIZE * 1.25, 0.1, "china")
        self.turn = bpy.data.objects.new("TURNTABLE", None)
        bpy.context.scene.collection.objects.link(self.turn)
        self.turn.location = top
        z = 0
        for i in range(3):
            disc("Sponge", SIZE * 0.97, 0.052, M["velvet"], (0, 0, z), 0.012, parent=self.turn)
            disc("Cream", SIZE * 1.02, 0.03, M["icing"], (0, 0, z + 0.047), 0.014, parent=self.turn)
            z += 0.07
        disc("Smooth top", SIZE * 1.02, 0.03, M["icing"], (0, 0, z - 0.022), 0.014, parent=self.turn)
        self.top = z + 0.006
        self.swirls = []
        for i in range(SWIRLS):
            a = PIPE_ANGLE - math.tau * i / SWIRLS
            d = dollop(M, (SIZE * 0.76 * math.cos(a), SIZE * 0.76 * math.sin(a), self.top), SIZE * 0.215, "blush" if i % 2 else "icing")
            d.parent = self.turn
            self.swirls.append(d)
        self.berries = []
        for x, y, s in ((0, 0, 0.3), (0.42, 0.05, 0.22), (-0.34, 0.26, 0.22), (-0.16, -0.4, 0.23), (0.2, 0.42, 0.2), (0.24, -0.36, 0.2)):
            b = strawberry(M, (x * SIZE, y * SIZE, 0), SIZE * s, 0.12 * (1 if x > 0 else -1))
            b.parent = self.turn
            self.berries.append((b, self.top + SIZE * s * 0.9))
        self.pearls = []
        rnd = random.Random(3)
        for i in range(36):
            a = math.tau * i / 36
            self.pearls.append(ball("Gold pearl", 0.0065, M["brass"], (SIZE * 1.03 * math.cos(a), SIZE * 1.03 * math.sin(a), 0.012), parent=self.turn))
        self.flour = [(ball("Flour", rnd.uniform(0.0016, 0.0035), M["spark"], (0, 0, 0)), rnd.uniform(-0.6, 0.6), rnd.uniform(1.7, 2.7), rnd.random(), rnd.uniform(0.6, 1.4)) for _ in range(34)]
        self.stream = tube("Cream stream", [(0, 0, 0), (0, 0, 0.02)], 0.008, M["icing"])

    def pipe_point(self):
        x, y, z = self.turn.location
        return Vector((x + SIZE * 0.76 * math.cos(PIPE_ANGLE), y + SIZE * 0.76 * math.sin(PIPE_ANGLE), z + self.top))


def pose(job, chef, t):
    """t runs 0..1 with the scroll: piping until 0.76, berries until 0.9, then a proud smile."""
    work = min(1, t / 0.76) * SWIRLS
    done = min(int(work), SWIRLS)
    part = work - done
    squeeze = math.sin(math.pi * min(1, part / 0.62)) if done < SWIRLS else 0
    grow = ease(part, 0, 0.6)
    turned = done + ease(part, 0.62, 1) if done < SWIRLS else SWIRLS - 1
    extra = 0.7 * ease(t, 0.76, 1)
    job.turn.rotation_euler.z = math.tau * turned / SWIRLS + extra
    for i, s in enumerate(job.swirls):
        g = 1 if i < done else (grow if i == done else 0)
        s.hide_render = g < 0.03
        s.scale = (0.45 + 0.55 * g, 0.45 + 0.55 * g, max(g, 0.05))
    for i, (b, rest) in enumerate(job.berries):
        k = ease(t, 0.77 + i * 0.016, 0.83 + i * 0.016)
        b.hide_render = k <= 0
        b.location.z = rest + 0.32 * (1 - k) ** 2
    for ob, x, y, start, speed in job.flour:
        f = (start + t * speed) % 1
        ob.location = (x + 0.05 * math.sin(6 * f + x * 9), y, 1.15 + 1.0 * f)
    lift = ease(t, 0.76, 0.86)
    height = 0.012 + SIZE * 0.24 * grow * (1 if done < SWIRLS else 0) + 0.03 * ease(part, 0.62, 0.8) * (1 - ease(part, 0.84, 1))
    tip = job.pipe_point() + Vector((0, 0, height))
    job.stream.hide_render = squeeze < 0.1
    for p, co in zip(job.stream.data.splines[0].points, (tip + Vector((0, 0, 0.006)), tip - Vector((0, 0, 0.012)))):
        p.co = (*co, 1)
    blink = done in (3, 8) and 0.62 < part < 0.95
    chef.pose(tip, squeeze, lift, smile=t > 0.88, blink=blink, nod=0.03 * squeeze, sway=0.025 * math.sin(work * 0.9))
    rest = Vector((CAKE.x - SIZE * 1.12, CAKE.y + 0.1, CAKE.z + 0.13))
    cheer = Vector((-0.47, 2.52, 1.62))
    chef.left.reach(chef.at + Vector((-0.155, 0, -0.075)), rest.lerp(cheer, ease(t, 0.84, 0.95)))


def setup(scale, samples):
    import materials
    kept = {}
    real = materials.build
    materials.build = lambda: kept.setdefault("M", real())
    scene = build()
    materials.build = real
    M = kept["M"]
    M["spark"] = materials.plain("Flour", "#fff1dc", 0.8, glow=0.6)
    job, chef = Icing(M), Chef(M, (-0.1, 2.74, 1.42))
    set_shot(scene, "phone", scale, samples)
    cam = scene.camera
    cam.location, cam.data.lens = (0.0, 0.62, 1.62), 39
    look_at(cam, (0.01, 2.4, 1.52))
    cam.data.dof.use_dof, cam.data.dof.focus_distance, cam.data.dof.aperture_fstop = True, 1.75, 2.2
    bpy.data.objects["Room glow"].data.energy = 9
    scene.view_settings.exposure = -0.3
    light("Chef key", "AREA", (-0.9, 1.2, 2.3), (1, 0.86, 0.7), 24, 0.7, (0, 2.5, 1.55))
    light("Chef rim", "AREA", (0.9, 3.4, 2.3), (1, 0.5, 0.22), 14, 0.5, (0.05, 2.7, 1.7))
    light("Dusk fill", "AREA", (1.2, 0.8, 1.6), (0.55, 0.62, 1), 9, 0.9, (0, 2.5, 1.5))
    return scene, job, chef


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--frames", type=int, default=48)
    ap.add_argument("--only", type=int, nargs="+")
    ap.add_argument("--scale", type=int, default=50)
    ap.add_argument("--samples", type=int, default=32)
    ap.add_argument("--out", default=str(HERE / "renders" / "icing"))
    a = ap.parse_args()
    scene, job, chef = setup(a.scale, a.samples)
    for i in a.only or range(a.frames):
        target = Path(a.out).resolve() / f"icing-{i:02d}.png"
        if target.exists() and not a.only:
            continue
        pose(job, chef, i / (a.frames - 1))
        scene.render.filepath = str(target)
        start = time.time()
        bpy.ops.render.render(write_still=True)
        print(f"frame {i}: {time.time() - start:.0f}s", flush=True)
