import { BufferGeometry, CapsuleGeometry, ConeGeometry, CatmullRomCurve3, CylinderGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from 'three';
import type { Character } from '../../config/options';
import { part } from '../core/parts';

type Ears = 'round' | 'point' | 'long' | 'flop' | 'top' | 'none';
interface Look { coat: string; tummy: string; ears: Ears; nose: string; inner?: string; patch?: string; extra?: 'mane' | 'horn' | 'trunk' | 'beak' | 'snout' | 'spikes' | 'stripes' | 'antenna' }

/** Our own sugar-paste friends. Drawn from scratch, so no film studio owns them. */
const characters: Record<Exclude<Character, 'none'>, Look> = {
  kitty: { coat: '#F7C58A', tummy: '#FFF3E0', ears: 'point', nose: '#E8718A', inner: '#F9B7C2', extra: 'stripes' },
  teddy: { coat: '#B9814F', tummy: '#EBCB9E', ears: 'round', nose: '#3A2018', inner: '#EBCB9E' },
  bunny: { coat: '#FFF6F0', tummy: '#FFFFFF', ears: 'long', nose: '#F08AA0', inner: '#F9B7C2' },
  panda: { coat: '#FFFFFF', tummy: '#FFFFFF', ears: 'round', nose: '#26222A', inner: '#26222A', patch: '#26222A' },
  puppy: { coat: '#E3B77E', tummy: '#FFF3E0', ears: 'flop', nose: '#3A2018', inner: '#9A6236' },
  piglet: { coat: '#F9B7C6', tummy: '#FDD6DE', ears: 'point', nose: '#EE8DA4', inner: '#EE8DA4', extra: 'snout' },
  froggy: { coat: '#8CC865', tummy: '#DDF0B8', ears: 'top', nose: '#4B8A35' },
  chick: { coat: '#FFDB5C', tummy: '#FFEFA8', ears: 'none', nose: '#F2923A', extra: 'beak' },
  lion: { coat: '#F5BE5E', tummy: '#FFF0CC', ears: 'round', nose: '#5A2F1E', inner: '#FBE3AE', extra: 'mane' },
  unicorn: { coat: '#FFFFFF', tummy: '#FDEBF3', ears: 'point', nose: '#F7B4CB', inner: '#F7B4CB', extra: 'horn' },
  dino: { coat: '#7FC8A0', tummy: '#E9F5C9', ears: 'none', nose: '#4B9A70', extra: 'spikes' },
  elephant: { coat: '#A9B8D0', tummy: '#D5DDEA', ears: 'flop', nose: '#A9B8D0', inner: '#F3C2CF', extra: 'trunk' },
  robot: { coat: '#9FD3E8', tummy: '#FFFFFF', ears: 'none', nose: '#F2684A', extra: 'antenna' },
};

/** A chubby friend sitting down, about 0.75 tall, looking at you (towards +z). */
export function figure(id: Exclude<Character, 'none'>): BufferGeometry[] {
  const c = characters[id];
  const parts: BufferGeometry[] = [];
  const ball = new SphereGeometry(1, 20, 14);
  const blob = (colour: string, at: [number, number, number], size: [number, number, number] | number, turn?: [number, number, number]) => parts.push(part(ball, colour, { at, size, turn }));
  const limb = c.patch ?? c.coat;
  blob(c.coat, [0, 0.17, 0], [0.18, 0.19, 0.16]);
  blob(c.tummy, [0, 0.16, 0.055], [0.125, 0.14, 0.12]);
  for (const s of [-1, 1]) {
    blob(limb, [s * 0.12, 0.055, 0.13], [0.065, 0.06, 0.09]);
    blob(c.tummy, [s * 0.12, 0.06, 0.205], [0.036, 0.036, 0.018]);
    blob(limb, [s * 0.165, 0.2, 0.06], [0.048, 0.1, 0.055], [-0.6, 0, s * 0.5]);
    blob('#221A1E', [s * 0.088, 0.5, 0.2], [0.028, 0.036, 0.02]);
    blob('#FFFFFF', [s * 0.088 + 0.009, 0.514, 0.218], 0.0105);
    blob('#F79AAE', [s * 0.145, 0.435, 0.17], [0.034, 0.022, 0.02]);
    if (c.patch) blob(c.patch, [s * 0.088, 0.497, 0.18], [0.056, 0.064, 0.03], [0, 0, s * 0.4]);
  }
  blob(c.coat, [0, 0.48, 0], [0.24, 0.215, 0.205]);
  if (c.extra !== 'beak' && c.extra !== 'trunk') blob(c.tummy, [0, 0.43, 0.165], [0.078, 0.055, 0.055]);
  if (c.extra === 'snout') {
    parts.push(part(new CylinderGeometry(0.06, 0.066, 0.06, 18), c.nose, { at: [0, 0.445, 0.215], turn: [Math.PI / 2, 0, 0], size: [1.15, 1, 0.85] }));
    for (const s of [-1, 1]) blob('#B4546C', [s * 0.022, 0.445, 0.246], 0.0105);
  } else if (c.extra === 'beak') parts.push(part(new ConeGeometry(0.045, 0.08, 12), c.nose, { at: [0, 0.445, 0.225], turn: [Math.PI / 2, 0, 0], size: [1.3, 1, 0.8] }));
  else if (c.extra === 'trunk') parts.push(part(new TubeGeometry(new CatmullRomCurve3([[0, 0.45, 0.16], [0, 0.4, 0.27], [0, 0.31, 0.29], [0, 0.27, 0.35]].map((p) => new Vector3(...(p as [number, number, number])))), 14, 0.042, 10), c.nose));
  else blob(c.nose, [0, 0.457, 0.218], [0.024, 0.018, 0.016]);
  parts.push(part(new TorusGeometry(0.026, 0.006, 5, 10, Math.PI), '#5A2F2A', { at: [0, c.extra === 'snout' ? 0.385 : 0.418, c.extra === 'trunk' ? 0.19 : 0.214], turn: [0, 0, Math.PI] }));

  for (const s of [-1, 1]) {
    const inner = c.inner ?? c.coat;
    if (c.ears === 'round') { blob(c.patch ?? c.coat, [s * 0.18, 0.655, 0], [0.078, 0.078, 0.045]); blob(inner, [s * 0.18, 0.652, 0.026], [0.046, 0.046, 0.028]); }
    if (c.ears === 'point') { parts.push(part(new ConeGeometry(0.082, 0.17, 14), c.coat, { at: [s * 0.15, 0.69, 0], turn: [0, 0, -s * 0.35], size: [1, 1, 0.6] }), part(new ConeGeometry(0.048, 0.11, 12), inner, { at: [s * 0.148, 0.682, 0.028], turn: [0, 0, -s * 0.35], size: [1, 1, 0.6] })); }
    if (c.ears === 'long') { blob(c.coat, [s * 0.09, 0.8, 0], [0.056, 0.185, 0.042], [0, 0, -s * 0.16]); blob(inner, [s * 0.09, 0.8, 0.024], [0.032, 0.14, 0.028], [0, 0, -s * 0.16]); }
    if (c.ears === 'flop') { const big = c.extra === 'trunk' ? 1.5 : 1; blob(big > 1 ? c.coat : inner, [s * (0.21 + big * 0.03), 0.5, 0], [0.07 * big, 0.13 * Math.sqrt(big), 0.045], [0, 0, s * 0.3]); if (big > 1) blob(inner, [s * 0.26, 0.495, 0.03], [0.068, 0.11, 0.028], [0, 0, s * 0.3]); }
    if (c.ears === 'top') { blob(c.coat, [s * 0.11, 0.665, 0.04], 0.075); blob('#FFFFFF', [s * 0.11, 0.675, 0.075], 0.05); blob('#221A1E', [s * 0.11, 0.675, 0.112], 0.022); }
  }
  if (c.extra === 'mane') for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; blob(i % 2 ? '#C9742E' : '#D98A3A', [Math.cos(a) * 0.235, 0.48 + Math.sin(a) * 0.215, -0.045], [0.08, 0.08, 0.06]); }
  if (c.extra === 'horn') {
    parts.push(part(new ConeGeometry(0.036, 0.2, 14), '#F3BE55', { at: [0, 0.77, 0.06], turn: [0.2, 0, 0] }));
    ['#F58FB0', '#C9A2E0', '#A7C7F2', '#F6DC84'].forEach((colour, i) => blob(colour, [0.02 + i * 0.05, 0.69 - i * i * 0.022, 0.03 - i * 0.04], [0.068, 0.075, 0.06]));
  }
  if (c.extra === 'spikes') for (let i = 0; i < 5; i++) parts.push(part(new ConeGeometry(0.05, 0.1, 4), '#F2A24A', { at: [0, 0.72 - i * i * 0.014, 0.05 - i * 0.075], turn: [-i * 0.4, 0, 0], size: [0.6, 1, 1] }));
  if (c.extra === 'stripes') for (const x of [-0.05, 0, 0.05]) blob('#D98A3A', [x, 0.665 - Math.abs(x) * 0.25, 0.09], [0.012, 0.035, 0.05], [-0.7, 0, 0]);
  if (c.extra === 'antenna') { parts.push(part(new CylinderGeometry(0.01, 0.01, 0.14, 6), '#8A97A6', { at: [0, 0.74, 0] })); blob('#F2684A', [0, 0.82, 0], 0.036); for (const s of [-1, 1]) parts.push(part(new CylinderGeometry(0.05, 0.05, 0.05, 14), '#F6DC84', { at: [s * 0.24, 0.48, 0], turn: [0, 0, Math.PI / 2] })); }
  return parts;
}

// Each digit as a line you could pipe in one go, in a box 0.6 wide and 1 tall.
const digits: Record<string, readonly (readonly [number, number])[][]> = {
  0: [[[0.3, 1], [0.04, 0.78], [0.04, 0.22], [0.3, 0], [0.56, 0.22], [0.56, 0.78], [0.3, 1]]], 1: [[[0.12, 0.78], [0.34, 1], [0.34, 0.5], [0.34, 0]]],
  2: [[[0.05, 0.75], [0.3, 1], [0.55, 0.74], [0.32, 0.38], [0.05, 0.02], [0.3, 0.02], [0.57, 0.02]]], 3: [[[0.06, 0.9], [0.32, 1], [0.52, 0.76], [0.26, 0.54]], [[0.26, 0.54], [0.56, 0.3], [0.3, 0], [0.04, 0.12]]],
  4: [[[0.42, 0], [0.42, 0.5], [0.42, 1]], [[0.42, 1], [0.2, 0.62], [0.02, 0.32]], [[0.02, 0.32], [0.3, 0.32], [0.6, 0.32]]], 5: [[[0.52, 1], [0.3, 1], [0.1, 1]], [[0.1, 1], [0.08, 0.76], [0.07, 0.56]], [[0.07, 0.56], [0.34, 0.63], [0.56, 0.32], [0.3, 0], [0.04, 0.1]]],
  6: [[[0.48, 0.96], [0.16, 0.7], [0.04, 0.3], [0.3, 0], [0.56, 0.28], [0.32, 0.55], [0.07, 0.36]]], 7: [[[0.04, 1], [0.3, 1], [0.56, 1]], [[0.56, 1], [0.36, 0.5], [0.22, 0]]],
  8: [[[0.3, 0.54], [0.08, 0.77], [0.3, 1], [0.52, 0.77], [0.3, 0.54], [0.04, 0.27], [0.3, 0], [0.56, 0.27], [0.3, 0.54]]], 9: [[[0.53, 0.64], [0.28, 0.45], [0.04, 0.72], [0.3, 1], [0.56, 0.7], [0.44, 0.3], [0.12, 0.04]]],
};

/** The age, standing on the cake in gold with a white outline. About 0.55 tall. */
export function numberSign(age: string): BufferGeometry[] {
  const parts: BufferGeometry[] = [];
  const size = 0.46;
  [...age].forEach((digit, i) => {
    const left = (i - age.length / 2) * 0.36 + 0.03;
    for (const line of digits[digit] ?? []) {
      const path = new CatmullRomCurve3(line.map(([x, y]) => new Vector3(left + x * size, 0.1 + y * size, 0)), false, 'centripetal');
      parts.push(part(new TubeGeometry(path, 26, 0.042, 10), '#F0B33E'), part(new TubeGeometry(path, 26, 0.056, 10), '#FFF8EA', { at: [0, 0.03, -0.012], size: [1, 1, 0.5] }).translate(0, -0.03, 0));
      for (const [x, y] of [line[0]!, line.at(-1)!]) parts.push(part(new SphereGeometry(0.042, 10, 8), '#F0B33E', { at: [left + x * size, 0.1 + y * size, 0] }));
    }
    parts.push(part(new CapsuleGeometry(0.01, 0.12, 2, 6), '#FFF8EA', { at: [left + 0.3 * size, 0.04, 0] }));
  });
  return parts;
}
