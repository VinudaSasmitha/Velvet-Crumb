# The shop, made in Blender

Open `shop.blend` in Blender 5.3 to look around. The scripts are the master copy: `shop.blend` is
rebuilt from them, so change the scripts if you want a change to last.

| File | What it makes |
|---|---|
| `facade.py` | Wall, windows, door (swings on `DOOR_HINGE`), awning, sign |
| `interior.py` | Room, counter, shelves, lamps, window displays |
| `cakes.py` | Cakes, stands, macarons, jars |
| `street.py` | Pavement, road, plants, chalkboard, neighbours |
| `materials.py` | Every colour and surface |
| `kit.py` | Small shape helpers |
| `build_shop.py` | Puts it together, lights it, renders it |
| `walk_in.py` | The walk through the door, for phones and for wide screens |
| `icing.py` | The chef icing a cake |
| `web_shop.py`, `web_chef.py`, `web_pack.py` | Make the live 3D shop for the website: fewer corners, the evening light painted on, small files in `src/assets/shop3d` |
| `web_kit.py`, `web_file.py` | Helpers for those three |
| `glow_films.py`, `film.sh` | Turn the pictures into two films (`renders/film`). The website no longer uses them; they are handy for social media |
| `finish.py` | Adds the glow and saves small AVIF and WebP pictures |

Render without opening Blender (Python 3.13):

    pip install bpy==5.3.1 pillow
    python blender/build_shop.py --shot phone --save
    python blender/build_shop.py --shot desktop
    python blender/finish.py blender/renders/shop-phone.png src/assets/scenes --widths 540 1080
    python blender/finish.py blender/renders/shop-desktop.png src/assets/scenes --widths 960 1920

Add `--scale 40 --samples 24` for a quick preview. Fonts are converted from `src/assets/fonts`; the
same open licences apply.
