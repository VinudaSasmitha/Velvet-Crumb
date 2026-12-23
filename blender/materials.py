"""Every surface in the shop, made from Blender's own noise: no downloaded textures."""
import bpy


def rgb(hexa):
    c = [int(hexa[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return (*[x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c], 1)


def plain(name, color, rough=0.55, glow=0.0, metal=0.0, soft=0.0, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"].inputs
    b["Base Color"].default_value = rgb(color)
    b["Roughness"].default_value, b["Metallic"].default_value = rough, metal
    b["Coat Weight"].default_value, b["Coat Roughness"].default_value = coat, 0.15
    if soft:  # light passing through cream, fruit and leaves
        b["Subsurface Weight"].default_value, b["Subsurface Scale"].default_value = soft, 0.03
    if glow:
        b["Emission Color"].default_value, b["Emission Strength"].default_value = rgb(color), glow
    return m


def textured(name, dark, light, scale=(1, 1, 1), size=6, rough=(0.45, 0.7), bump=0.1, coat=0.0, detail=6):
    """Two-tone noise surface. `scale` stretches the pattern, which is how wood grain is made."""
    m = plain(name, dark, coat=coat)
    nt, bsdf = m.node_tree, m.node_tree.nodes["Principled BSDF"]
    new, wire = nt.nodes.new, nt.links.new
    pos, mapping, noise = new("ShaderNodeNewGeometry"), new("ShaderNodeMapping"), new("ShaderNodeTexNoise")
    mapping.inputs["Scale"].default_value = scale
    noise.inputs["Scale"].default_value, noise.inputs["Detail"].default_value = size, detail
    ramp, rmap, bmp = new("ShaderNodeValToRGB"), new("ShaderNodeMapRange"), new("ShaderNodeBump")
    ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = 0.32, 0.68
    ramp.color_ramp.elements[0].color, ramp.color_ramp.elements[1].color = rgb(dark), rgb(light)
    rmap.inputs["From Min"].default_value, rmap.inputs["From Max"].default_value = 0.35, 0.65
    rmap.inputs["To Min"].default_value, rmap.inputs["To Max"].default_value = rough
    bmp.inputs["Strength"].default_value, bmp.inputs["Distance"].default_value = bump, 0.02
    wire(pos.outputs["Position"], mapping.inputs["Vector"])
    wire(mapping.outputs["Vector"], noise.inputs["Vector"])
    fac = noise.outputs[0]
    wire(fac, ramp.inputs[0]); wire(fac, rmap.inputs["Value"]); wire(fac, bmp.inputs["Height"])
    wire(ramp.outputs[0], bsdf.inputs["Base Color"])
    wire(rmap.outputs[0], bsdf.inputs["Roughness"])
    wire(bmp.outputs[0], bsdf.inputs["Normal"])
    return m


def glass():
    m = bpy.data.materials.new("Window glass")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    new, wire = nt.nodes.new, nt.links.new
    out, mix, clear, shine = (new(f"ShaderNode{n}") for n in ("OutputMaterial", "MixShader", "BsdfTransparent", "BsdfGlossy"))
    mix.inputs[0].default_value = 0.05
    clear.inputs[0].default_value, shine.inputs["Roughness"].default_value = (0.97, 0.97, 0.95, 1), 0.04
    wire(clear.outputs[0], mix.inputs[1]); wire(shine.outputs[0], mix.inputs[2]); wire(mix.outputs[0], out.inputs[0])
    return m


def wet(m):
    """Rain on the road: a shiny coat that mirrors the shop lights."""
    b = m.node_tree.nodes["Principled BSDF"].inputs
    b["Coat Roughness"].default_value, b["Coat IOR"].default_value = 0.17, 1.6
    return m


def build():
    up, side = (9, 9, 0.7), (0.7, 9, 9)
    return {
        "wood": textured("Warm wood", "#7a3417", "#a9552a", up, 3, (0.35, 0.55), 0.12, 0.15),
        "beam": textured("Warm wood, sideways", "#7a3417", "#a9552a", side, 3, (0.35, 0.55), 0.12, 0.15),
        "floor": textured("Shop floor", "#8a4b25", "#b8743f", (9, 0.8, 9), 3, (0.3, 0.5), 0.08, 0.2),
        "plaster": textured("Evening plaster", "#a08a7e", "#b8a294", size=5, rough=(0.7, 0.9), bump=0.12),
        "panel": textured("Lower panel", "#a08c80", "#b39f92", size=5, rough=(0.6, 0.8), bump=0.05),
        "next": textured("Next door", "#4b4a5e", "#5d5a6c", size=3, rough=(0.7, 0.9), bump=0.15),
        "stone": textured("Pavement", "#70605e", "#93807a", size=7, rough=(0.4, 0.75), bump=0.2),
        "grout": plain("Grout", "#3d3437", 0.9),
        "curb": textured("Curb", "#4e4b57", "#6b6670", size=9, rough=(0.5, 0.8), bump=0.35),
        "road": wet(textured("Wet road", "#26232b", "#302c35", size=38, rough=(0.1, 0.26), bump=0.7, detail=8, coat=0.7)),
        "line": textured("Road line", "#8a6a34", "#b58d4a", size=12, rough=(0.4, 0.7), bump=0.2),
        "cream": plain("Cream paint", "#f0dfc4", 0.6), "wall": plain("Shop wall", "#d9a56c", 0.75),
        "red": plain("Awning red", "#bd2830", 0.75), "ivory": plain("Awning cream", "#f0dfcb", 0.75),
        "slate": plain("Sign board", "#2b1c22", 0.55), "metal": plain("Dark iron", "#1c1715", 0.4, metal=0.7),
        "brass": plain("Brass", "#c08a3e", 0.28, metal=1), "pipe": plain("Pipe", "#3b4152", 0.5),
        "bulb": plain("Bulb", "#ffb45e", 0.3, glow=16), "neon": plain("Sign letters", "#ffc67e", 0.4, glow=3.2),
        "lamp": plain("Lamp glow", "#ffc27a", 0.4, glow=9), "shade": plain("Lamp shade", "#3a2a22", 0.5),
        "amber": plain("Amber shade", "#e08a35", 0.5, glow=1.2), "dusk": plain("Dusk window", "#2b3358", 0.12),
        "home": plain("Lit window", "#e8a558", 0.6, glow=0.9), "curtain": plain("Curtain", "#c98a5a", 0.9, glow=0.18),
        "terra": textured("Terracotta", "#a4512f", "#bd6a42", size=8, rough=(0.6, 0.8), bump=0.05),
        "soil": plain("Soil", "#2a1a14", 0.95), "leaf": plain("Leaf", "#3f7a34", 0.38, soft=0.15),
        "leaf2": plain("Dark leaf", "#2c5c33", 0.4, soft=0.15), "chalk": plain("Chalk", "#efe6da", 0.9),
        "board": plain("Blackboard", "#231f20", 0.8), "stool": plain("Stool", "#a8432f", 0.5),
        "mat": plain("Door mat", "#a0683c", 0.95), "sponge": textured("Sponge", "#cf8a45", "#e3a862", size=40, rough=(0.8, 0.9), bump=0.4),
        "choc": plain("Chocolate", "#3d1c12", 0.3, coat=0.4), "velvet": plain("Red velvet", "#8c1d22", 0.8),
        "icing": plain("Icing", "#fff0dc", 0.45, soft=0.2), "blush": plain("Blush icing", "#f2c4ba", 0.45, soft=0.2),
        "berry": plain("Strawberry", "#c30d16", 0.3, soft=0.06, coat=0.25), "china": plain("China", "#f6ead9", 0.25, coat=0.4),
        "glass": glass(),
    }
