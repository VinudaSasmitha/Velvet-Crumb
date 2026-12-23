"""Builds the evening shop, saves shop.blend and renders it.

python blender/build_shop.py --shot phone|desktop [--scale 40] [--samples 48] [--save]
"""
import argparse
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import bpy  # noqa: E402
import facade, interior, materials, street  # noqa: E402,E401
from kit import light, look_at  # noqa: E402

# name: width, height, camera position, look-at point, lens in mm (36 mm sensor on the long side)
SHOTS = {
    "phone": (1080, 1920, (0, -10.2, 1.75), (0, 0, 1.78), 45.5),
    "desktop": (1920, 1080, (0, -10.2, 1.75), (0, 0, 2.12), 32),
}


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    M = materials.build()
    facade.walls(M); facade.door(M); facade.awning(M); facade.sign(M); facade.upstairs(M)
    interior.build(M); street.build(M)
    world = scene.world or bpy.data.worlds.new("Dusk")
    scene.world, world.use_nodes = world, True
    bg = world.node_tree.nodes["Background"].inputs
    bg[0].default_value, bg[1].default_value = (0.13, 0.17, 0.42, 1), 0.55
    light("Evening sky", "AREA", (-5, -7, 8), (0.42, 0.5, 1), 260, 6, (0, 0, 2))
    light("Under awning", "AREA", (0, -0.55, 2.95), (1, 0.6, 0.27), 32, 3.0, (0, -0.35, 0), 0.4)
    light("Door spill", "AREA", (0, -0.12, 1.8), (1, 0.55, 0.22), 60, 2.6, (0, -3.5, -0.3), 1.2)
    for x, w in ((-1.09, 0.8), (0, 0.7), (1.09, 0.8)):  # warm glitter on the wet road, nothing else
        glint = light("Road glint", "AREA", (x, -0.14, 1.75), (1, 0.52, 0.2), 60, w, (x, -5, 1.0), 1.5)
        glint.visible_diffuse, glint.visible_glossy = False, True
    return scene


def set_shot(scene, name, scale, samples):
    w, h, pos, target, lens = SHOTS[name]
    cam = bpy.data.objects.new(f"Camera {name}", bpy.data.cameras.new(name))
    scene.collection.objects.link(cam)
    cam.location, cam.data.lens = pos, lens
    look_at(cam, target)
    scene.camera = cam
    r = scene.render
    r.engine, r.resolution_x, r.resolution_y, r.resolution_percentage = "CYCLES", w, h, scale
    c = scene.cycles
    c.device, c.samples, c.use_denoising, c.use_adaptive_sampling = "CPU", samples, True, True
    c.max_bounces, c.transparent_max_bounces, c.sample_clamp_indirect = 6, 12, 4
    c.caustics_reflective = c.caustics_refractive = False
    r.use_persistent_data = True
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.view_settings.exposure = 0.35


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--shot", choices=SHOTS, default="phone")
    ap.add_argument("--scale", type=int, default=100)
    ap.add_argument("--samples", type=int, default=160)
    ap.add_argument("--out", default=str(HERE / "renders"))
    ap.add_argument("--save", action="store_true")
    a = ap.parse_args()
    scene = build()
    set_shot(scene, a.shot, a.scale, a.samples)
    if a.save:
        bpy.ops.wm.save_as_mainfile(filepath=str(HERE / "shop.blend"), compress=True)
    scene.render.filepath = str(Path(a.out).resolve() / f"shop-{a.shot}.png")
    start = time.time()
    bpy.ops.render.render(write_still=True)
    print(f"{a.shot}: {time.time() - start:.0f}s, {len(scene.objects)} objects")
