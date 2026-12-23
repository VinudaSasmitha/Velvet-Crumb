"""Makes half-size AVIF copies of the cake pictures. Optional, after makePosters.mjs (only the missing ones): pip install pillow"""
from pathlib import Path

from PIL import Image

for f in sorted((Path(__file__).parent.parent / "src/assets/cakes").glob("*.webp")):
    if not f.stem.endswith("-cut") and not f.with_suffix(".avif").exists():
        Image.open(f).save(f.with_suffix(".avif"), quality=52, speed=2)
