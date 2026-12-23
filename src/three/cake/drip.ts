import { BufferGeometry, Float32BufferAttribute } from 'three';
import type { Outline } from '../../lib/outlines';

const TAU = Math.PI * 2;

/** How far the icing has run down at this angle: a few long runs, a few short ones. */
function depth(angle: number, limit: number): number {
  const runs = 15;
  const turn = ((((angle % TAU) + TAU) % TAU) / TAU) * runs;
  const i = Math.floor(turn);
  const off = Math.abs(turn - i - 0.5) / 0.36;
  const long = 0.3 + 0.7 * ((i * 0.618 + 0.2) % 1);
  return off < 1 ? 0.07 + (limit - 0.07) * long * Math.sqrt(1 - off ** 4) : 0.07;
}

/** A glossy pool on top, running over the edge between two angles. */
export function drip(outline: Outline, from: number, to: number, top: number, height: number): BufferGeometry {
  const steps = Math.round(((to - from) / TAU) * 360);
  const positions: number[] = [];
  const index: number[] = [];
  const rows = 9;
  for (let i = 0; i <= steps; i++) {
    const a = from + ((to - from) * i) / steps;
    const r = outline(a);
    const d = depth(a, height * 0.55);
    // Where the edge turns sharply, like the dip of a heart, the icing needs more room to cover it.
    const slope = (outline(a + 0.02) - outline(a - 0.02)) / 0.04 / r;
    const wide = Math.min(2.4, Math.hypot(1, slope));
    const fat = (0.018 + d * 0.05) * wide;
    const line = [[-r, 0.022], [-r * 0.5, 0.022], [-0.1, 0.022], [-0.03, 0.012], [0.014 * wide, -0.045], [0.018 * wide, -d * 0.6], [fat, -d + 0.03], [fat * 0.6, -d], [-0.03, -d]];
    for (const [out, down] of line) positions.push(Math.cos(a) * (r + out!), top + down!, Math.sin(a) * (r + out!));
    if (i === steps) break;
    for (let k = 0; k < rows - 1; k++) {
      const p = i * rows + k;
      index.push(p, p + rows, p + 1, p + rows, p + rows + 1, p + 1);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(positions, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}
