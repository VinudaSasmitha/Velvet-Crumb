"""The scroll shot: from the street, through the opening door, up to the counter.

python blender/walk_in.py --frames 40 [--only 0 20 39] [--scale 50] [--samples 32]
"""
import argparse
import math
import time
from pathlib import Path

import bpy
from build_shop import HERE, build, set_shot
from kit import look_at

COUNTER, FAR, NEAR = 2.35, 12.55, 1.95  # y of the counter, then the camera's distance from it


def ease(t, a, b):
    t = min(1, max(0, (t - a) / (b - a)))
    return t * t * (3 - 2 * t)


START = {"phone": (45.5, 1.78), "desktop": (32, 2.12)}  # lens and look-at height of the still picture


def pose(scene, t, shot="phone"):
    """t runs 0..1 with the scroll. Each step shrinks the distance by the same share, so the walk feels even."""
    cam = scene.camera
    inside = ease(t, 0.45, 1)
    lens, aim = START[shot]
    cam.location = (0, COUNTER - FAR * (NEAR / FAR) ** t, 1.75 - 0.15 * inside)
    cam.data.lens = lens + (25 - lens) * inside
    bpy.data.objects["Room glow"].data.energy = 72 - 58 * inside  # candle light takes over indoors
    scene.view_settings.exposure = 0.35 - 0.6 * inside
    look_at(cam, (0, COUNTER, aim + (1.42 - aim) * inside))
    bpy.data.objects["DOOR_HINGE"].rotation_euler.z = -math.radians(100) * ease(t, 0.3, 0.74)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--frames", type=int, default=40)
    ap.add_argument("--shot", choices=START, default="phone")
    ap.add_argument("--only", type=int, nargs="+")
    ap.add_argument("--scale", type=int, default=50)
    ap.add_argument("--samples", type=int, default=32)
    ap.add_argument("--out", default="")
    a = ap.parse_args()
    a.out = a.out or str(HERE / "renders" / ("walk" if a.shot == "phone" else "walk-wide"))
    scene = build()
    set_shot(scene, a.shot, a.scale, a.samples)
    for i in a.only or range(a.frames):
        target = Path(a.out).resolve() / f"walk-{i:02d}.png"
        if target.exists() and not a.only:
            continue  # carry on where an earlier run stopped
        pose(scene, i / (a.frames - 1), a.shot)
        scene.render.filepath = str(target)
        start = time.time()
        bpy.ops.render.render(write_still=True)
        print(f"frame {i}: {time.time() - start:.0f}s", flush=True)
