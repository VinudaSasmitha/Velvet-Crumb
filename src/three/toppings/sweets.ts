import { BufferGeometry, CapsuleGeometry, CylinderGeometry, SphereGeometry, TorusGeometry } from 'three';
import { part } from '../core/parts';
import { hang, swirl } from './small';

const candy = ['#F06A9B', '#6EC6E8', '#FFD25E', '#9ED36A', '#C9A2E0', '#FF9A4D'];
const pick = (i: number) => candy[i % candy.length]!;

export function donut(i: number): BufferGeometry[] {
  const parts = [
    part(new TorusGeometry(0.115, 0.066, 10, 22), '#D99A52', { turn: [Math.PI / 2, 0, 0] }),
    part(new TorusGeometry(0.115, 0.063, 10, 22), ['#F58FB0', '#5A2F1E', '#FFF1DA'][i % 3]!, { turn: [Math.PI / 2, 0, 0], at: [0, 0.017, 0] }),
  ];
  const dash = new CapsuleGeometry(0.008, 0.026, 2, 5);
  for (let k = 0; k < 14; k++) parts.push(part(dash, pick(k), { at: [Math.cos(k * 2.4) * (0.09 + (k % 3) * 0.024), 0.08, Math.sin(k * 2.4) * (0.09 + (k % 3) * 0.024)], turn: [Math.PI / 2, 0, k] }));
  return hang(parts, 0.17);
}

export function lollipop(i: number): BufferGeometry[] {
  const parts = [part(new CylinderGeometry(0.013, 0.013, 0.46, 7), '#FFF8EC', { at: [0, 0.2, 0] })];
  const face = [part(new CylinderGeometry(0.165, 0.165, 0.055, 26), pick(i))];
  for (let k = 0; k < 3; k++) face.push(part(new TorusGeometry(0.04 + k * 0.045, 0.012, 5, 22), '#FFF8EC', { at: [0, 0.024, 0], turn: [Math.PI / 2, 0, 0] }));
  return [...parts, ...hang(face, 0.52, 0)];
}

export function marshmallows(i: number): BufferGeometry[] {
  const puff = new CapsuleGeometry(0.062, 0.05, 5, 12);
  return [[0, 0], [0.13, 0.05], [0.05, -0.12]].map(([x, z], k) => part(puff, ['#FFFDF8', '#F9C6D2', '#CFE6F5'][(i + k) % 3]!, { at: [x!, 0.07, z!], turn: [k ? 1.4 : 0, k, 0] }));
}

export const meringue = (i: number): BufferGeometry[] => swirl(['#FFF8EE', '#F9C6D2', '#D9ECCF'][i % 3]!, 0.13);

export const sprinkle = (i: number): BufferGeometry[] => [part(new CapsuleGeometry(0.011, 0.04, 2, 6), pick(i), { at: [0, 0.012, 0], turn: [Math.PI / 2, 0, i * 1.9] })];

export function heartSweet(i: number): BufferGeometry[] {
  const lobe = new SphereGeometry(0.075, 12, 9);
  const colour = ['#E0345C', '#F58FB0'][i % 2]!;
  return hang([-1, 1].map((s) => part(new CapsuleGeometry(0.06, 0.1, 5, 12), colour, { at: [0.02, 0, s * 0.043], turn: [0, 0, Math.PI / 2], size: [1, 1, 1] }).rotateY(s * 0.72)).concat(part(lobe, colour, { at: [0.02, 0, 0], size: [0.9, 0.75, 0.9] })), 0.13);
}

export function starSweet(i: number): BufferGeometry[] {
  const arm = new CylinderGeometry(0, 0.06, 0.13, 4);
  const colour = ['#FFD25E', '#FFF1DA', '#F2B63C'][i % 3]!;
  const parts = [part(new SphereGeometry(0.07, 10, 7), colour, { size: [1, 0.6, 1] })];
  for (let k = 0; k < 5; k++) parts.push(part(arm, colour, { at: [0, 0.095, 0], size: [1, 1, 0.6] }).rotateX(Math.PI / 2).rotateY((k / 5) * Math.PI * 2 + Math.PI / 2));
  return hang(parts, 0.13);
}

export function rose(petal: string): BufferGeometry[] {
  const leaf = new SphereGeometry(0.09, 10, 7);
  const parts = [part(new SphereGeometry(0.05, 10, 8), petal, { at: [0, 0.12, 0], size: [1, 1.2, 1] })];
  for (const [count, wide, up, lean] of [[3, 0.045, 0.115, 1.25], [5, 0.09, 0.09, 0.95], [6, 0.14, 0.06, 0.55]] as const) {
    for (let i = 0; i < count; i++) {
      const a = ((i + count / 7) / count) * Math.PI * 2;
      parts.push(part(leaf, petal, { at: [Math.cos(a) * wide, up, Math.sin(a) * wide], turn: [0, -a, lean], size: [0.8, 0.2, 0.95] }));
    }
  }
  return parts;
}

export function leaves(i: number): BufferGeometry[] {
  const leaf = new SphereGeometry(0.12, 10, 6);
  return [-0.55, 0.1, 0.75].map((a, k) => part(leaf, ['#5E9B57', '#7DB36A', '#4B8548'][(i + k) % 3]!, { at: [Math.cos(a) * 0.09, 0.045 + k * 0.012, Math.sin(a) * 0.09], turn: [0, -a, 0.3], size: [1, 0.14, 0.45] }));
}

export function butterfly(i: number): BufferGeometry[] {
  const wing = new SphereGeometry(0.1, 12, 6);
  const colour = ['#F58FB0', '#A7C7F2', '#FFD98A', '#C9A2E0'][i % 4]!;
  const parts = [part(new CapsuleGeometry(0.014, 0.13, 3, 7), '#4A2A20', { turn: [Math.PI / 2, 0, 0] })];
  for (const s of [-1, 1]) {
    parts.push(part(wing, colour, { at: [s * 0.095, 0.045, -0.04], turn: [0, s * 0.5, s * 0.5], size: [1, 0.1, 0.85] }));
    parts.push(part(wing, '#FFF6E8', { at: [s * 0.075, 0.035, 0.075], turn: [0, -s * 0.5, s * 0.5], size: [0.72, 0.1, 0.6] }));
  }
  return parts.map((g) => g.scale(1.25, 1.25, 1.25).rotateX(0.75).rotateY(Math.PI / 2).translate(0, 0.13, 0));
}

export function candle(i: number): BufferGeometry[] {
  const parts = [
    part(new CylinderGeometry(0.03, 0.03, 0.38, 12), '#FFFDF8', { at: [0, 0.19, 0] }),
    part(new CylinderGeometry(0.005, 0.005, 0.05, 5), '#3A2520', { at: [0, 0.4, 0] }),
    part(new SphereGeometry(0.034, 10, 8), '#FFB53E', { at: [0, 0.455, 0], size: [0.8, 1.6, 0.8] }),
    part(new SphereGeometry(0.02, 8, 6), '#FFF3B8', { at: [0, 0.445, 0], size: [0.9, 1.5, 1.4] }),
  ];
  const stripe = new TorusGeometry(0.03, 0.008, 5, 14);
  for (let k = 0; k < 5; k++) parts.push(part(stripe, pick(i), { at: [0, 0.05 + k * 0.07, 0], turn: [Math.PI / 2 + 0.5, 0, 0] }));
  return parts;
}
