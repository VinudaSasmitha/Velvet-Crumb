import { BufferGeometry, Float32BufferAttribute } from 'three';
import type { Outline } from '../../lib/outlines';

export interface Sector {
  outline: Outline;
  from: number;
  to: number;
  bottom: number;
  top: number;
  /** Size of the soft rounded edge. */
  round: number;
  /** Makes it this much smaller than the outline. */
  inset?: number;
  /** Points all the way round. Fancy shapes need more. */
  detail?: number;
}

type Point = readonly [out: number, up: number];

/** The side view of one layer, from the middle of the top, over the edge, to the middle of the base. */
function sideView(r: number, bottom: number, top: number, round: number): Point[] {
  const e = Math.min(round, (top - bottom) * 0.49);
  const corner = [0, 0.25, 0.5, 0.75, 1].map((t) => [Math.sin((t * Math.PI) / 2) * e, Math.cos((t * Math.PI) / 2) * e] as const);
  return [
    [0, top],
    [Math.max(0, r - e) * 0.6, top],
    ...corner.map(([x, y]): Point => [r - e + x, top - e + y]),
    ...corner.map(([x, y]): Point => [r - e + y, bottom + e - x]),
    [0, bottom],
  ];
}

function build(positions: number[], index: number[]): BufferGeometry {
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(positions, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

/** The outside skin of a slice or a whole layer. */
export function skin(s: Sector): BufferGeometry {
  const steps = Math.max(6, Math.round(((s.to - s.from) / (Math.PI * 2)) * (s.detail ?? 112)));
  const positions: number[] = [];
  const index: number[] = [];
  let row = 0;
  // One extra step on each side, so the light matches where two pieces meet. It is not drawn.
  for (let i = -1; i <= steps + 1; i++) {
    const a = s.from + ((s.to - s.from) * i) / steps;
    const line = sideView(s.outline(a) - (s.inset ?? 0), s.bottom, s.top, s.round);
    row = line.length;
    for (const [r, y] of line) positions.push(Math.cos(a) * r, y, Math.sin(a) * r);
    if (i > steps) break;
    for (let k = 0; k < row - 1; k++) {
      const p = (i + 1) * row + k;
      index.push(p, p + row, p + 1, p + row, p + row + 1, p + 1);
    }
  }
  const g = build(positions, index);
  const each = (row - 1) * 6;
  g.setIndex(index.slice(each, index.length - each));
  return g;
}

/** The two flat faces you see after cutting. With `wall` only the icing's thickness is drawn. */
export function faces(s: Sector, wall?: number): BufferGeometry[] {
  return [s.from, s.to].map((a) => {
    const r = s.outline(a) - (s.inset ?? 0);
    // A hair smaller than the skin, so a closed cake shows no line.
    const outer = sideView(r - 0.005, s.bottom + 0.005, s.top - 0.005, s.round);
    const positions: number[] = [];
    const index: number[] = [];
    const add = ([x, y]: Point) => positions.push(Math.cos(a) * x, y, Math.sin(a) * x);
    if (wall === undefined) {
      add([r / 2, (s.top + s.bottom) / 2]);
      outer.forEach(add);
      for (let i = 1; i < outer.length; i++) index.push(0, i, i + 1);
      index.push(0, outer.length, 1);
    } else {
      const inner = sideView(r - wall, s.bottom, s.top - wall, s.round * 0.4);
      outer.forEach((p, i) => { add(p); add(inner[i]!); });
      for (let i = 0; i < outer.length - 1; i++) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const g = build(positions, index);
    // Both faces must catch the light on their outer side, whichever way round they were drawn.
    const n = g.getAttribute('normal');
    const sign = a === s.from ? 1 : -1;
    for (let i = 0; i < n.count; i++) n.setXYZ(i, Math.sin(a) * sign, 0, -Math.cos(a) * sign);
    return g;
  });
}
