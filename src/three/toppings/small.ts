import { BufferGeometry, CylinderGeometry, IcosahedronGeometry, LatheGeometry, SphereGeometry, TorusGeometry, Vector2 } from 'three';
import { part } from '../core/parts';

/** Each maker returns coloured pieces standing at 0,0,0, ready to be moved onto a cake. */
export type Maker = () => BufferGeometry[];

const lathe = (points: number[][], steps: number) => new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), steps);

/** Cream from a star-shaped piping tip. */
export function swirl(colour: string, size: number): BufferGeometry[] {
  const g = lathe([[0, 0], [1, 0.05], [1.02, 0.3], [0.8, 0.55], [0.55, 0.85], [0.22, 1.15], [0, 1.4]], 28);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const ridge = 1 + 0.14 * Math.cos(Math.atan2(p.getZ(i), p.getX(i)) * 7 + p.getY(i) * 3);
    p.setXYZ(i, p.getX(i) * ridge, p.getY(i), p.getZ(i) * ridge);
  }
  g.computeVertexNormals();
  return [part(g, colour, { size })];
}

export function macaron(colour: string): BufferGeometry[] {
  const shell = new SphereGeometry(0.17, 18, 10);
  const foot = new TorusGeometry(0.148, 0.026, 6, 22);
  const cream = new CylinderGeometry(0.15, 0.15, 0.055, 20);
  const parts = [0.058, -0.058].flatMap((y) => [
    part(shell, colour, { at: [0, y, 0], size: [1, 0.42, 1] }),
    part(foot, colour, { at: [0, y * 0.55, 0], turn: [Math.PI / 2, 0, 0] }),
  ]);
  parts.push(part(cream, '#FFF1D8'));
  return parts.map((g) => g.rotateX(1.2).translate(0, 0.165, 0));
}

export function flower(petal: string, size = 1): BufferGeometry[] {
  const leafShape = new SphereGeometry(0.09, 10, 7);
  const parts: BufferGeometry[] = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    parts.push(part(leafShape, petal, { at: [Math.cos(a) * 0.085, 0.05, Math.sin(a) * 0.085], turn: [0, -a, 0.35], size: [1, 0.35, 0.78] }));
  }
  for (const a of [0.6, 3.6]) {
    parts.push(part(leafShape, '#6E9A58', { at: [Math.cos(a) * 0.17, 0.02, Math.sin(a) * 0.17], turn: [0, -a, 0.15], size: [1, 0.2, 0.5] }));
  }
  parts.push(part(new SphereGeometry(0.04, 10, 8), '#F4C257', { at: [0, 0.075, 0] }));
  return parts.map((g) => g.scale(size, size, size));
}

export function cashew(): BufferGeometry[] {
  const g = new TorusGeometry(0.05, 0.024, 8, 12, Math.PI * 1.05);
  return [part(g, '#F2D9A4', { at: [0, 0.024, 0], turn: [-Math.PI / 2, 0, 0], size: [1, 1.15, 1] })];
}

export function popcorn(seed: number): BufferGeometry[] {
  const puff = new IcosahedronGeometry(0.05, 2);
  return Array.from({ length: 5 }, (_, i) => {
    const a = i * 2.4 + seed;
    return part(puff, i === 4 ? '#E2A64A' : '#FFF0CF', { at: [Math.cos(a) * 0.045, 0.045 + (i % 2) * 0.035, Math.sin(a) * 0.045] });
  });
}

/** A crinkled scrap of gold. */
export function flake(seed: number): BufferGeometry[] {
  const g = new IcosahedronGeometry(0.042, 0);
  return [part(g, '#F3BE55', { turn: [seed, seed * 2.3, 0], size: [1, 0.12, 0.7] })];
}

export function ball(colour: string, radius: number): BufferGeometry[] {
  return [part(new SphereGeometry(radius, 10, 8), colour, { at: [0, radius * 0.7, 0] })];
}

/** Stands a flat round sweet up on its edge, leaning back a little and facing outwards. */
export function hang(parts: BufferGeometry[], up: number, lean = 0.25): BufferGeometry[] {
  return parts.map((g) => g.rotateZ(-Math.PI / 2 + lean).translate(0, up, 0));
}
