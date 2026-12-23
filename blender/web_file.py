"""The small file format of the live shop. One gzip file: a line of JSON, then the numbers, column by column.

Neighbouring numbers are stored as differences, which gzip shrinks far better than the numbers themselves.
"""
import gzip
import json

import numpy as np


def deltas(a, kind):
    a = np.asarray(a).astype(np.int64)
    d = np.diff(a, axis=0, prepend=np.zeros((1,) + a.shape[1:], np.int64))
    return d.astype(kind).T.tobytes()


class Pieces:
    def __init__(self, glows=()):
        self.head, self.body = {"glows": list(glows), "pieces": []}, []

    def add(self, name, corners, tris, **extra):
        """corners: rows of position 3, normal 3, then anything already 0..1. Same rows are shared."""
        rows = np.asarray(corners, np.float64)
        low, high = rows[:, :3].min(0), rows[:, :3].max(0)
        span = np.maximum(high - low, 1e-6)
        pos = np.round((rows[:, :3] - low) / span * 65535)
        nor = np.round(rows[:, 3:6] * 127)
        rest = np.round(rows[:, 6:8] * 65535) if extra.get("map") else np.round(rows[:, 6:10] * 255)
        more = np.round(rows[:, 8:9] * 255) if extra.get("map") else rows[:, :0]
        key = np.concatenate([pos, nor, rest, more], 1).astype(np.int32)
        order, back = {}, np.empty(len(key), np.int64)
        for i, k in enumerate(map(bytes, key)):
            back[i] = order.setdefault(k, len(order))
        first = np.empty(len(order), np.int64)
        first[back[::-1]] = np.arange(len(key))[::-1]
        u = key[first]
        index = back[np.asarray(tris)]
        n = pos.shape[1]
        self.body += [deltas(u[:, :3], np.uint16), deltas(u[:, 3:6], np.uint8)]
        self.body += [deltas(u[:, 6:8], np.uint16), deltas(u[:, 8:9], np.uint8)] if extra.get("map") else [deltas(u[:, 6:10], np.uint8)]
        self.body.append(deltas(index.reshape(-1), np.uint32))
        self.head["pieces"].append({"name": name, "points": len(u), "corners": int(index.size), "low": [round(float(x), 5) for x in low], "span": [round(float(x), 5) for x in span], **extra})
        print(f"{name}: {len(index)} triangles, {len(u)} points", flush=True)
        return n

    def baked(self, name, picture, ob, gloss):
        me = ob.data
        me.calc_loop_triangles()
        uv, normals = me.uv_layers["Light"].data, me.corner_normals
        shine = [gloss.get(m.name, 0.08) for m in me.materials]
        rows = []
        of_loop = [0] * len(me.loops)
        for p in me.polygons:
            for li in p.loop_indices:
                of_loop[li] = shine[p.material_index]
        for li, l in enumerate(me.loops):
            rows.append((*me.vertices[l.vertex_index].co, *normals[li].vector, uv[li].uv[0], uv[li].uv[1], of_loop[li]))
        self.add(name, rows, [t.loops[:] for t in me.loop_triangles], map=picture)

    def save(self, path):
        head = json.dumps(self.head, separators=(",", ":")).encode()
        head += b" " * (-(len(head) + 1) % 4) + b"\n"
        data = gzip.compress(head + b"".join(self.body), 9, mtime=0)
        path.with_suffix(".bin").write_bytes(data)
        print(f"{path.stem}.bin: {len(data) / 1024:.0f} KB", flush=True)
