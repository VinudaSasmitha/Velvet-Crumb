"""Adds the soft glow round the lights, then writes small AVIF and WebP pictures.

python blender/finish.py blender/renders/shop-phone.png src/assets/scenes --widths 540 1080
"""
import argparse
from pathlib import Path
from PIL import Image, ImageChops, ImageFilter


def glow(img):
    bright = img.convert("RGB").point(lambda v: max(0, v - 205) * 4)
    small = bright.resize((img.width // 2, img.height // 2))
    for part, strength in ((0.004, 0.5), (0.014, 0.42), (0.045, 0.34)):
        halo = small.filter(ImageFilter.GaussianBlur(max(img.size) * part / 2)).resize(img.size)
        tint = Image.merge("RGB", [c.point(lambda v, k=k: int(v * k * strength)) for c, k in zip(halo.split(), (1, 0.66, 0.34))])
        img = ImageChops.screen(img, tint)
    return img


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("source", type=Path)
    ap.add_argument("folder", type=Path)
    ap.add_argument("--widths", type=int, nargs="+", required=True)
    a = ap.parse_args()
    a.folder.mkdir(parents=True, exist_ok=True)
    picture = glow(Image.open(a.source).convert("RGB"))
    for w in a.widths:
        out = picture.resize((w, round(picture.height * w / picture.width)), Image.LANCZOS)
        for ext, q in (("avif", 55), ("webp", 74)):
            path = a.folder / f"{a.source.stem}-{w}.{ext}"
            out.save(path, quality=q, **({"method": 6} if ext == "webp" else {"speed": 4}))
            print(f"{path.name}: {path.stat().st_size / 1024:.0f} KB")
