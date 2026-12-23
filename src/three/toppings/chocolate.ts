import { BoxGeometry, BufferGeometry, ConeGeometry, CylinderGeometry, SphereGeometry, TorusGeometry } from 'three';
import { part } from '../core/parts';
import { hang } from './small';

const dark = '#3A1C10';
const milk = '#7A4526';

export const chip = (i: number): BufferGeometry[] => [part(new ConeGeometry(0.034, 0.05, 8), i % 4 ? dark : milk, { at: [0, 0.025, 0] })];

export function curl(i: number): BufferGeometry[] {
  const roll = new CylinderGeometry(0.045, 0.045, 0.24, 12, 1, true, 0, 5.4);
  return [0, 1].map((k) => part(roll, [milk, dark, '#F6E3C4'][(i + k) % 3]!, { at: [k * 0.07 - 0.03, 0.05 + k * 0.03, k * 0.05], turn: [0, i + k, Math.PI / 2 - k * 0.35] }));
}

/** A thin leaning piece of chocolate. */
export const shard = (i: number): BufferGeometry[] => [
  part(new ConeGeometry(0.2, 0.52 + (i % 3) * 0.08, 3), i % 2 ? dark : milk, { at: [0, 0.23, 0], turn: [0, 0, (i % 3) * 0.12 - 0.12], size: [1, 1, 0.1] }).rotateY(Math.PI / 2),
];

export function truffle(i: number): BufferGeometry[] {
  const parts = [part(new SphereGeometry(0.135, 16, 12), i % 2 ? '#4A2414' : milk, { at: [0, 0.125, 0] })];
  const dust = new SphereGeometry(0.014, 5, 4);
  for (let k = 0; k < 16; k++) {
    const up = 0.15 + ((k * 0.618) % 1) * 0.8;
    const out = Math.sqrt(1 - up * up) * 0.132;
    parts.push(part(dust, i % 2 ? '#E8C48A' : '#FFF1DA', { at: [Math.cos(k * 2.4) * out, 0.125 + up * 0.132, Math.sin(k * 2.4) * out] }));
  }
  return parts;
}

export function bar(): BufferGeometry[] {
  const parts = [part(new BoxGeometry(0.3, 0.36, 0.05), dark, { at: [0, 0.18, 0] })];
  const bump = new BoxGeometry(0.12, 0.095, 0.03);
  for (const x of [-0.073, 0.073]) for (const y of [0.065, 0.18, 0.295]) parts.push(part(bump, '#532A19', { at: [x, y, 0.034] }));
  return parts.map((g) => g.rotateY(Math.PI / 2).rotateZ(0.12));
}

export function cookie(): BufferGeometry[] {
  const half = new CylinderGeometry(0.165, 0.165, 0.042, 24);
  const rim = new TorusGeometry(0.155, 0.018, 6, 24);
  const parts = [part(new CylinderGeometry(0.145, 0.145, 0.05, 20), '#FFF6E6')];
  for (const y of [0.045, -0.045]) parts.push(part(half, '#2B1A16', { at: [0, y, 0] }), part(rim, '#3A2520', { at: [0, y, 0], turn: [Math.PI / 2, 0, 0] }));
  return hang(parts, 0.15);
}

export function wafer(i: number): BufferGeometry[] {
  const parts = [part(new CylinderGeometry(0.042, 0.042, 0.56, 14), '#DDA25A', { at: [0, 0.27, 0] }), part(new CylinderGeometry(0.03, 0.03, 0.565, 10), dark, { at: [0, 0.27, 0] })];
  const ring = new TorusGeometry(0.042, 0.007, 5, 14);
  for (let k = 0; k < 7; k++) parts.push(part(ring, '#6B3A1C', { at: [0, 0.05 + k * 0.077, 0], turn: [Math.PI / 2 + 0.5, 0, 0] }));
  return parts.map((g) => g.rotateZ(0.16 - (i % 3) * 0.1));
}
