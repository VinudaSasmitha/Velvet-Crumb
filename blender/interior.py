"""The candle-lit shop you see through the windows (and walk into next)."""
import math

from cakes import cake, dome, jar, macarons, stand
from facade import SCRIPT
from kit import ball, box, disc, lathe, light, panel, rect, text, tube

WARM = (1, 0.68, 0.36)


def room(M):
    box("Floor inside", (0, 2.0, 0.05), (4, 3.8, 0.1), M["floor"], 0)
    box("Back wall", (0, 3.9, 1.6), (4, 0.1, 3.2), M["wall"], 0)
    for s in (-1, 1):
        box("Side wall", (s * 1.95, 2.0, 1.6), (0.1, 3.8, 3.2), M["wall"], 0)
    box("Ceiling", (0, 2.0, 3.15), (4, 3.8, 0.1), M["cream"], 0)
    for y in (1.0, 2.2, 3.3):
        box("Ceiling beam", (0, y, 3.04), (3.8, 0.12, 0.14), M["beam"])
    box("Wall panelling", (0, 3.83, 0.6), (3.8, 0.04, 1.0), M["beam"])


def shelf(M, x, y, z, w):
    box("Shelf", (x, y, z), (w, 0.26, 0.04), M["beam"], 0.01)
    for s in (-1, 1):
        box("Shelf bracket", (x + s * w * 0.38, y + 0.05, z - 0.08), (0.03, 0.14, 0.12), M["wood"], 0.008)


def pendant(M, x, y, z, watts=16):
    tube("Lamp cord", [(x, y, 3.1), (x, y, z + 0.16)], 0.006, M["metal"])
    lathe("Lamp shade", [(0.03, 0.18), (0.045, 0.13), (0.1, 0.08), (0.17, 0.03), (0.175, 0.02), (0.165, 0.025), (0.09, 0.07), (0.03, 0.12)], M["shade"], (x, y, z))
    ball("Lamp bulb", 0.05, M["lamp"], (x, y, z + 0.015))
    light("Lamp light", "POINT", (x, y, z - 0.07), WARM, watts, 0.06)


def counter(M):
    box("Counter", (0, 2.35, 0.55), (2.3, 0.6, 0.95), M["wood"], 0.02)
    for x in (-0.75, 0, 0.75):
        panel("Counter trim", rect(x - 0.34, x + 0.34, 0.2, 0.92), [rect(x - 0.29, x + 0.29, 0.25, 0.87)], 2.03, 0.03, M["wood"])
        box("Counter raised board", (x, 2.045, 0.56), (0.48, 0.03, 0.52), M["wood"], 0.014)
    box("Counter top", (0, 2.33, 1.05), (2.45, 0.74, 0.06), M["beam"], 0.02)
    z = 1.08
    cake(M, stand(M, (-0.24, 2.2, z), 0.17, 0.14, "china"), 0.13, 2, 0.05, seed=2)
    cake(M, (0.1, 2.12, z), 0.11, 2, 0.05, "velvet", seed=3)
    jar(M, (0.33, 2.2, z), 0.05, 0.17, "icing")
    macarons(M, (0.47, 2.12, z)); macarons(M, (0.57, 2.17, z), ("icing", "blush"))
    cake(M, stand(M, (-0.8, 2.3, z), 0.2, 0.16), 0.16, 2, 0.055, "velvet", seed=4)
    dome(M, (0.88, 2.3, z), 0.2, 0.3)
    cake(M, (0.88, 2.3, z), 0.13, 1, 0.07, "choc", seed=5)


def candle(M, at, h, watts=1.6):
    x, y, z = at
    disc("Candle dish", 0.045, 0.012, M["brass"], at, 0.004, 24)
    disc("Candle", 0.024, h, M["icing"], (x, y, z + 0.01), 0.006, 20)
    ball("Flame", 0.011, M["bulb"], (x, y, z + h + 0.03), (0.75, 0.75, 2))
    light("Candle light", "POINT", (x, y - 0.03, z + h + 0.06), (1, 0.5, 0.17), watts, 0.02)


def evening_touches(M):
    """Candles on the counter, a glowing sign and a string of little lights on the back wall."""
    for x, y, h in ((-0.42, 2.06, 0.1), (-0.5, 2.12, 0.16), (0.245, 1.99, 0.08), (0.68, 2.05, 0.13), (-1.05, 2.1, 0.12), (1.1, 2.1, 0.15)):
        candle(M, (x, y, 1.08), h)
    for x, z in ((-0.52, 1.57), (0.45, 1.57), (-1.58, 2.14), (1.58, 2.14)):
        candle(M, (x, 3.68, z), 0.09, 1.2)
    text("Wall sign", "sweet evenings", SCRIPT, 0.25, (0, 3.82, 2.5), M["neon"], 0.008)
    light("Wall sign light", "AREA", (0, 3.6, 2.5), (1, 0.55, 0.22), 2.5, 1.0, (0, 3.9, 2.45), 0.25)
    string = [(-1.9 + 3.8 * i / 60, 3.8, 2.93 - 0.13 * abs(math.sin(math.pi * i / 15))) for i in range(61)]
    tube("Light string", string, 0.004, M["metal"])
    for p in string[2::4]:
        ball("Tiny bulb", 0.017, M["bulb"], (p[0], p[1] - 0.012, p[2] - 0.022))


def shelves(M):
    y = 3.7
    for x, z, w in ((0, 1.98, 1.15), (0.05, 1.55, 0.9), (-1.2, 2.12, 0.9), (1.2, 2.12, 0.9), (-1.2, 1.6, 0.9), (1.2, 1.6, 0.9)):
        shelf(M, x, y, z, w)
    jar(M, (-0.4, y, 2.0), 0.07, 0.17, "amber"); jar(M, (0.42, y, 2.0), 0.08, 0.18)
    panel("Picture frame", rect(-0.2, -0.02, 2.0, 2.22), [rect(-0.18, -0.04, 2.02, 2.2)], y, 0.02, M["wood"], 0.004)
    box("Picture", (-0.11, y + 0.01, 2.11), (0.17, 0.006, 0.2), M["china"], 0)
    macarons(M, (0.16, y, 2.0)); cake(M, (-0.18, y, 1.57), 0.12, 2, 0.05, top="cream"); cake(M, (0.2, y, 1.57), 0.1, 2, 0.05, "velvet")
    for s in (-1, 1):
        for i, dx in enumerate((-0.32, -0.1, 0.12, 0.33)):
            jar(M, (s * 1.2 + dx, y, 2.14), 0.055 + 0.015 * (i % 2), 0.13 + 0.04 * ((i + s) % 3), ("china", "terra", "icing", "amber")[(i + s) % 4])
        box("Cake box", (s * 1.2 - 0.22, y, 1.69), (0.22, 0.18, 0.14), M["blush"], 0.008)
        box("Cake box", (s * 1.2 - 0.2, y, 1.81), (0.17, 0.15, 0.09), M["cream"], 0.008)
        cake(M, (s * 1.2 + 0.18, y, 1.62), 0.11, 2, 0.05, top="cream")


def window_displays(M):
    for s in (-1, 1):
        box("Window table", (s * 1.12, 0.42, 0.8), (0.98, 0.56, 0.06), M["beam"], 0.015)
    # Left: two stands, one above the other, and a dark little cake
    top = cake(M, stand(M, (-1.19, 0.42, 0.83), 0.27, 0.22), 0.205, 2, 0.062, seed=7)
    tube("Tall stand", [(-1.19, 0.52, 0.83), (-1.19, 0.52, 1.44)], 0.017, M["wood"])
    disc("Upper plate", 0.235, 0.025, M["wood"], (-1.19, 0.45, 1.44), 0.01)
    cake(M, (-1.19, 0.45, 1.465), 0.155, 2, 0.056, top="cream", seed=8)
    cake(M, (-0.84, 0.32, 0.83), 0.115, 2, 0.055, "choc", seed=9)
    # Right: one proud white cake
    cake(M, stand(M, (1.1, 0.4, 0.83), 0.29, 0.25), 0.215, 3, 0.055, iced=True, seed=10)
    macarons(M, (0.8, 0.28, 0.83)); macarons(M, (1.42, 0.3, 0.83), ("blush", "sponge"))
    for i, x in enumerate((0.76, 1.48)):  # candles
        disc("Candle", 0.028, 0.11 + 0.05 * i, M["icing"], (x, 0.52, 0.83), 0.006, 20)
        ball("Flame", 0.014, M["bulb"], (x, 0.52, 0.965 + 0.05 * i), (0.7, 0.7, 1.7))


def build(M):
    room(M); counter(M); shelves(M); window_displays(M); evening_touches(M)
    for x, y, z in ((-0.75, 1.5, 2.45), (0.0, 2.1, 2.55), (0.8, 1.5, 2.45), (1.2, 0.75, 2.1), (-1.38, 0.75, 1.95)):
        pendant(M, x, y, z)
    light("Room glow", "AREA", (0, 1.7, 2.95), WARM, 72, 3, (0, 1.7, 0), 2.6)
    for s in (-1, 1):
        light("Window glow", "AREA", (s * 1.1, 0.2, 2.75), WARM, 9, 0.7, (s * 1.1, 0.5, 0.9), 0.2)
