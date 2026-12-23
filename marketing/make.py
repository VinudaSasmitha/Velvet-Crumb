"""Makes the marketing pictures and the promo video from the rendered frames.

    python marketing/make.py stills     post (4:5), story (9:16), wide link picture
    python marketing/make.py video      promo.mp4 (9:16, no sound: add music inside Instagram or TikTok)

Change the words here, run again, and everything is made again.
"""
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "blender"))
from finish import glow  # noqa: E402

RENDERS = ROOT / "blender/renders"
OUT = ROOT / "marketing"
WORK = OUT / "work"
SHOP, PHONE = "Velvet & Crumb", "+94 74 061 4273"
CREAM, AMBER, RED = "#fbefdc", "#ffb45e", "#b3222d"


def font(kind, size):
    return ImageFont.truetype(ROOT / f"blender/fonts/{'fraunces-600' if kind == 'serif' else 'parisienne-400'}.ttf", size)


def cover(img, w, h, up=0.5):
    """Fills w x h without stretching. `up` chooses which part stays (0 top, 1 bottom)."""
    k = max(w / img.width, h / img.height)
    img = img.resize((round(img.width * k), round(img.height * k)), Image.LANCZOS)
    x, y = (img.width - w) // 2, round((img.height - h) * up)
    return img.crop((x, y, x + w, y + h))


def shade(img, start, strength=235, top=False):
    """Darkens the bottom (or top) so words are easy to read."""
    w, h = img.size
    ramp = Image.new("L", (1, h))
    for y in range(h):
        at = (1 - y / h) if top else y / h
        ramp.putpixel((0, y), int(strength * min(1, max(0, (at - start) / 0.22))))
    img.paste(Image.new("RGB", img.size, "#150f16"), (0, 0), ramp.resize((w, h)))
    return img


def words(img, lines, y, x=None):
    d = ImageDraw.Draw(img)
    for text, kind, size, colour in lines:
        f = font(kind, size)
        while d.textlength(text, f) > img.width * (0.88 if x is None else 0.42):
            size -= 2
            f = font(kind, size)
        d.text((img.width / 2 if x is None else x, y), text, font=f, fill=colour, anchor="ma" if x is None else "la")
        y += round(size * 1.32)
    return y


def button(img, text, y):
    d = ImageDraw.Draw(img)
    f = font("serif", 40)
    half = d.textlength(text, f) / 2 + 48
    d.rounded_rectangle((img.width / 2 - half, y, img.width / 2 + half, y + 96), 48, fill=RED)
    d.text((img.width / 2, y + 48), text, font=f, fill=CREAM, anchor="mm")


def source(name):
    return glow(Image.open(RENDERS / name).convert("RGB"))


def stills():
    chef = source("icing/icing-47.png")
    # Post: the slice. Story: the shop. Second post: the chef.
    post = shade(cover(source("slice.png"), 1080, 1350), 0.6)
    words(post, [("The first slice", "serif", 92, CREAM), ("is the best bit", "serif", 92, CREAM), (f"Order on WhatsApp  {PHONE}", "serif", 38, AMBER)], 955)
    post.save(OUT / "post-slice.jpg", quality=90)

    post = shade(cover(chef, 1080, 1350, 0.35), 0.62)
    words(post, [("Iced by hand,", "serif", 88, CREAM), ("just for your day", "serif", 88, CREAM), (f"Order on WhatsApp  {PHONE}", "serif", 38, AMBER)], 985)
    post.save(OUT / "post-chef.jpg", quality=90)

    post = shade(cover(source("floating.png"), 1080, 1350), 0.66)
    words(post, [("Design your own cake", "serif", 90, CREAM), ("Shape, flavour, colour and words", "serif", 44, CREAM), (f"WhatsApp  {PHONE}", "serif", 38, AMBER)], 1030)
    post.save(OUT / "post-design.jpg", quality=90)

    story = shade(cover(source("shop-phone.png"), 1080, 1920), 0.6)
    words(story, [("The lights are on.", "serif", 100, CREAM), ("Come and choose your cake.", "serif", 58, CREAM)], 1300)
    button(story, f"WhatsApp  {PHONE}", 1530)
    story.save(OUT / "story-shop.jpg", quality=90)

    wide = cover(source("shop-desktop.png"), 1200, 630, 0.42)
    wide.save(ROOT / "public/share.jpg", quality=82, optimize=True)


def caption(img, text, t, begin, end, y):
    """Words that fade in and out, kept clear of the buttons in Stories."""
    show = min(1, max(0, min((t - begin) / 0.35, (end - t) / 0.35)))
    if show <= 0:
        return img
    done = shade(img.copy(), y / 1920 - 0.1, 215)
    words(done, [(line, "serif", 78, CREAM) for line in text.split("\n")], y)
    return Image.blend(img, done, show)


def smooth(frames, count):
    """Mixes neighbouring frames, so 40 rendered pictures move like a real film."""
    for i in range(count):
        at = i / (count - 1) * (len(frames) - 1)
        a, b = int(at), min(int(at) + 1, len(frames) - 1)
        yield Image.blend(frames[a], frames[b], at - a)


def film(folder, count):
    pictures = [cover(glow(Image.open(p).convert("RGB")), 1080, 1920) for p in sorted((RENDERS / folder).glob("*.png"))]
    return smooth(pictures, count)


def zoom(img, count, much=0.1):
    for i in range(count):
        k = 1 + much * i / count
        w, h = round(1080 / k), round(1920 / k)
        x, y = (1080 - w) // 2, (1920 - h) // 2
        yield img.resize((1080, 1920), Image.BICUBIC, box=(x, y, x + w, y + h))


def end_card():
    card = Image.new("RGB", (1080, 1920), "#1c1014")
    d = ImageDraw.Draw(card)
    for i in range(8):
        colour = RED if i % 2 == 0 else "#f0dfcb"
        d.rectangle((i * 135, 0, i * 135 + 135, 330), fill=colour)
        d.pieslice((i * 135, 263, i * 135 + 135, 397), 0, 180, fill=colour)
    words(card, [(SHOP, "script", 190, CREAM)], 700)
    words(card, [("Design your cake online", "serif", 58, CREAM), ("Order on WhatsApp", "serif", 58, CREAM)], 1000)
    button(card, PHONE, 1230)
    return card


def video():
    fps = 30
    parts = [
        (film("walk", 5 * fps), "Come in.\nThe lights are on.", 5, 1330),
        (film("icing", 6 * fps), "Every cake iced by hand", 6, 1590),
        (zoom(cover(source("floating.png"), 1080, 1920), 3 * fps), "Design yours:\nshape, flavour, words", 3, 1500),
        (zoom(cover(source("slice.png"), 1080, 1920), 3 * fps), "Then cut\nthe first slice", 3, 1330),
        (zoom(end_card(), int(2.5 * fps), 0.03), "", 2.5, 0),
    ]
    out = subprocess.Popen(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1080x1920", "-r", str(fps), "-i", "-",
         "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(OUT / "promo.mp4")],
        stdin=subprocess.PIPE)
    last = None
    for frames, text, length, y in parts:
        for i, frame in enumerate(frames):
            if text:
                frame = caption(frame, text, i / fps, 0.5, length - 0.3, y)
            if last is not None and i < 10:
                frame = Image.blend(last, frame, (i + 1) / 11)
            out.stdin.write(frame.tobytes())
        last = frame
    out.stdin.close()
    if out.wait():
        sys.exit("ffmpeg failed")
    print("promo.mp4 ready")


if __name__ == "__main__":
    {"stills": stills, "video": video}[sys.argv[1]]()
