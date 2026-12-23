"""Turns the painted light into small pictures for the website, and puts everything in src/assets/shop3d.

    python blender/web_pack.py
"""
import sys
from pathlib import Path

import bpy
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
WEB, OUT = HERE / "renders" / "web", HERE.parent / "src" / "assets" / "shop3d"
EXPOSURE = {"street": 0.35, "room": -0.05}


def developed(name):
    """Removes the grain and applies the same film look as the rendered pictures."""
    scene = bpy.context.scene
    image = bpy.data.images.load(str(WEB / f"{name}.exr"))
    w, h = image.size
    group = bpy.data.node_groups.new("Clean", "CompositorNodeTree")
    scene.compositing_node_group = group
    group.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    source, clean, out = group.nodes.new("CompositorNodeImage"), group.nodes.new("CompositorNodeDenoise"), group.nodes.new("NodeGroupOutput")
    source.image = image
    group.links.new(source.outputs[0], clean.inputs[0])
    group.links.new(clean.outputs[0], out.inputs[0])
    r = scene.render
    r.resolution_x, r.resolution_y, r.resolution_percentage, r.use_compositing = w, h, 100, True
    r.engine, r.image_settings.file_format, r.filepath = "BLENDER_WORKBENCH", "PNG", str(WEB / f"{name}.png")
    scene.view_settings.view_transform, scene.view_settings.look = "AgX", "AgX - Medium High Contrast"
    scene.view_settings.exposure = EXPOSURE[name]
    bpy.ops.render.render(write_still=True)
    return Image.open(r.filepath).convert("RGB")


if __name__ == "__main__":
    bpy.ops.wm.read_factory_settings(use_empty=True)
    cam = bpy.data.objects.new("c", bpy.data.cameras.new("c"))
    bpy.context.scene.collection.objects.link(cam)
    bpy.context.scene.camera = cam
    OUT.mkdir(parents=True, exist_ok=True)
    for name in EXPOSURE:
        big = developed(name)
        for size, quality in ((big.width, 58), (big.width // 2, 60)):
            picture = big.resize((size, size), Image.LANCZOS) if size != big.width else big
            path = OUT / f"{name}-{'big' if size == big.width else 'small'}.avif"
            picture.save(path, quality=quality, speed=3)
            print(f"{path.name}: {size}, {path.stat().st_size / 1024:.0f} KB", flush=True)
    for f in WEB.glob("*.bin"):
        (OUT / f.name).write_bytes(f.read_bytes())
