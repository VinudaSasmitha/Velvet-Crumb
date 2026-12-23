"""Adds the soft glow round the lights to every rendered film picture. blender/film.sh runs this first.

    python blender/glow_films.py FOLDER        writes FOLDER/walk/walk-00.png and so on
"""
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
from finish import glow

RENDERS = Path(__file__).parent / "renders"
FILMS = ("walk", "walk2", "walk-wide", "wide2", "icing", "icing2")


def convert(job):
    source, target = job
    picture = Image.open(source).convert("RGB")
    # Pictures in one film must all be the same size, or ffmpeg stops without a word.
    if "wide" in source.parent.name and picture.size != (1152, 648):
        picture = picture.resize((1152, 648), Image.LANCZOS)
    glow(picture).save(target, compress_level=1)


if __name__ == "__main__":
    out = Path(sys.argv[1])
    jobs = []
    for name in FILMS:
        (out / name).mkdir(parents=True, exist_ok=True)
        jobs += [(f, out / name / f.name) for f in sorted((RENDERS / name).glob("*.png"))]
    with ProcessPoolExecutor(3) as pool:
        list(pool.map(convert, jobs))
