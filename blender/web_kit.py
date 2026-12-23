"""Lighter versions of the helpers in kit.py, for models that a phone draws live. Import this before the shop."""
import kit

detail = {"k": 0.5}
_lathe, _tube, _text, _bevel, _ball, _disc = kit.lathe, kit.tube, kit.text, kit.bevel, kit.ball, kit.disc


def lathe(name, profile, mat, at=(0, 0, 0), steps=40, parent=None, wobble=0.0, waves=0):
    n = max(waves * 4, round(steps * detail["k"] / 2) * 2, 8)
    return _lathe(name, profile, mat, at, n, parent, wobble, waves)


def ball(name, r, mat, at, scale=(1, 1, 1), parent=None):
    import math
    if name == "Seed":  # seventy to a berry: a little diamond is enough
        o = _lathe(name, [(1e-4, -r), (r, 0), (1e-4, r)], mat, at, 4, parent)
        o.scale = scale
        return o
    rows = 14 if detail["k"] > 0.7 and r > 0.1 else 10 if detail["k"] > 0.7 and r > 0.02 else 8 if r > 0.02 else 5
    prof = [(max(r * math.sin(math.pi * i / rows), 1e-4), -r * math.cos(math.pi * i / rows)) for i in range(rows + 1)]
    o = lathe(name, prof, mat, at, 24 if r > 0.02 else 14, parent)
    o.scale = scale
    return o


def disc(name, r, h, mat, at, soft=0.02, steps=48, parent=None):
    import math
    s = min(soft, h * 0.49, r * 0.49)
    k = 4 if detail["k"] > 0.7 else 2
    arc = [(r - s + s * math.sin(t * math.pi / 2 / k), s - s * math.cos(t * math.pi / 2 / k)) for t in range(k + 1)]
    return lathe(name, [(0.0001, 0)] + arc + [(p[0], h - p[1]) for p in reversed(arc)] + [(0.0001, h)], mat, at, steps, parent)


def tube(name, pts, r, mat, parent=None):
    o = _tube(name, pts, r, mat, parent)
    o.data.bevel_resolution = 1 if r > 0.008 else 0
    return o


def text(*args, **kw):
    o = _text(*args, **kw)
    o.data.resolution_u, o.data.bevel_depth = (3 if o.data.size > 0.2 else 2 if o.data.size > 0.1 else 1), 0
    return o


def bevel(obj, width, segments=3):
    return _bevel(obj, width, 1 if width < 0.02 else 2)


kit.lathe, kit.ball, kit.disc, kit.tube, kit.text, kit.bevel = lathe, ball, disc, tube, text, bevel

import street  # noqa: E402

_leaf = street.leaf


def leaf(*args, **kw):
    o = _leaf(*args, **kw)
    o.modifiers.clear()
    return o


street.leaf = leaf
