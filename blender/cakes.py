"""Cakes, stands and counter treats for the windows and shelves."""
import math
import random
from kit import ball, disc, lathe

RIB = [(0.0001, 0.0), (1, 0.0), (1.08, 0.25), (0.95, 0.55), (0.7, 0.8), (0.35, 1.05), (0.0001, 1.35)]


def dollop(M, at, r, mat="icing"):
    return lathe("Cream dollop", [(a * r, b * r) for a, b in RIB], M[mat], at, 56, wobble=0.13, waves=7)


def berry_width(u):
    """How wide a strawberry is, from its leaves (u = 0) to its tip (u = 1)."""
    return 0.97 * max(0.0, math.sin(math.pi * u ** 0.62)) ** 0.75


def strawberry(M, at, r, tilt=0.0):
    near = r > 0.07  # close-up berries are rounder, with seeds and a leafy crown
    n = 28 if near else 9
    prof = [(max(berry_width(i / n), 0.0001) * r, (-0.84 + 1.84 * i / n) * r * 1.1) for i in range(n + 1)]
    o = lathe("Strawberry", prof, M["berry"], at, 48 if near else 20)
    o.rotation_euler = (tilt, tilt * 0.6, tilt * 3)
    if near:
        for i in range(70):  # an even height with a golden-angle turn spreads them all over
            u = 0.07 + 0.86 * (i + 0.5) / 70
            wide, turn = berry_width(u) * r, i * 2.39996
            ball("Seed", r * 0.034, M["sponge"], (wide * math.cos(turn), wide * math.sin(turn), (-0.84 + 1.84 * u) * r * 1.1), (0.8, 0.8, 1.5), o)
        for i in range(6):
            a = i * math.tau / 6
            f = ball("Berry leaf", r * 0.34, M["leaf"], (0.42 * r * math.cos(a), 0.42 * r * math.sin(a), -0.95 * r), (1.25, 0.5, 0.16), o)
            f.rotation_euler = (0, 0.3, a)
    return o


def stand(M, at, r, h, mat="wood"):
    x, y, z = at
    prof = [(0.0001, 0), (r * 0.5, 0), (r * 0.5, 0.015), (r * 0.2, 0.04), (r * 0.13, h * 0.5), (r * 0.18, h - 0.04),
            (r * 0.5, h - 0.025), (r, h - 0.02), (r * 1.02, h - 0.01), (r, h), (0.0001, h)]
    lathe("Cake stand", prof, M[mat], at, 48)
    return (x, y, z + h)


def cake(M, at, r, layers=2, h=0.075, sponge="sponge", icing="icing", iced=False, top="mix", seed=1):
    """A layer cake. iced=True covers the sides, otherwise the sponge shows between cream."""
    rnd = random.Random(seed)
    x, y, z = at
    disc("Cake plate", r * 1.2, 0.012, M["china"], (x, y, z))
    z += 0.012
    for _ in range(layers):
        if iced:
            disc("Iced layer", r, h * 1.25, M[icing], (x, y, z), 0.03)
            z += h * 1.2
        else:
            disc("Sponge", r * 0.97, h, M[sponge], (x, y, z), 0.012)
            disc("Cream layer", r * 1.02, h * 0.45, M[icing], (x, y, z + h * 0.9), 0.016)
            z += h * 1.3
    n = max(5, int(r * 40))
    for i in range(n):
        a = math.tau * i / n + 0.3
        p = (x + r * 0.68 * math.cos(a), y + r * 0.68 * math.sin(a), z)
        if top == "cream" or (top == "mix" and i % 2):
            dollop(M, p, r * 0.21)
        else:
            strawberry(M, (p[0], p[1], z + r * 0.17), r * 0.2, rnd.uniform(-0.3, 0.3))
    if top != "cream":
        strawberry(M, (x, y, z + r * 0.2), r * 0.24)
    else:
        ball("Cherry", r * 0.16, M["berry"], (x, y, z + r * 0.1))
    return z


def macarons(M, at, colors=("blush", "icing", "sponge")):
    x, y, z = at
    for c in colors:
        disc("Macaron shell", 0.045, 0.02, M[c], (x, y, z), 0.01, 24)
        disc("Macaron cream", 0.04, 0.012, M["icing"], (x, y, z + 0.018), 0.004, 24)
        disc("Macaron shell", 0.045, 0.02, M[c], (x, y, z + 0.028), 0.01, 24)
        z += 0.05


def jar(M, at, r, h, mat="china", lid="wood"):
    disc("Jar", r, h, M[mat], at, r * 0.4, 28)
    disc("Jar lid", r * 0.8, h * 0.14, M[lid], (at[0], at[1], at[2] + h), 0.008, 28)
    ball("Jar knob", r * 0.2, M[lid], (at[0], at[1], at[2] + h * 1.17))


def dome(M, at, r, h):
    prof = [(r, 0), (r, h * 0.55)] + [(max(r * math.cos(t), 0.0001), h * 0.55 + h * 0.45 * math.sin(t)) for t in [i * math.pi / 16 for i in range(1, 9)]]
    lathe("Glass dome", prof, M["glass"], at, 40)
    ball("Dome knob", r * 0.13, M["brass"], (at[0], at[1], at[2] + h))
