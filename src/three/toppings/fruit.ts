import { BufferGeometry, CylinderGeometry, SphereGeometry, TorusGeometry } from 'three';
import { part } from '../core/parts';
import { ball, hang } from './small';

export function raspberry(): BufferGeometry[] {
  const bead = new SphereGeometry(0.036, 7, 5);
  const parts: BufferGeometry[] = [];
  for (let row = 0; row < 5; row++) {
    const wide = [0.095, 0.1, 0.085, 0.06, 0.02][row]!;
    const count = [9, 9, 8, 6, 2][row]!;
    for (let i = 0; i < count; i++) {
      const a = ((i + row / 2) / count) * Math.PI * 2;
      parts.push(part(bead, i % 3 ? '#D92B55' : '#E84870', { at: [Math.cos(a) * wide, 0.035 + row * 0.042, Math.sin(a) * wide] }));
    }
  }
  return parts;
}

/** Three berries sitting together. */
export function blueberries(): BufferGeometry[] {
  const berry = new SphereGeometry(0.085, 12, 9);
  const crown = new TorusGeometry(0.026, 0.011, 5, 8);
  return [[0.09, 0.03], [-0.08, 0.06], [0, -0.09]].flatMap(([x, z], i) => [
    part(berry, i % 2 ? '#3F56A8' : '#33468F', { at: [x!, 0.078, z!] }),
    part(crown, '#22306B', { at: [x!, 0.162, z!], turn: [Math.PI / 2, 0, 0] }),
  ]);
}

export function cherry(): BufferGeometry[] {
  return [
    part(new SphereGeometry(0.125, 16, 12), '#C4132F', { at: [0, 0.115, 0], size: [1, 0.94, 1] }),
    part(new CylinderGeometry(0.009, 0.013, 0.3, 6), '#6B8E3D', { at: [0.05, 0.36, 0], turn: [0, 0, -0.32] }),
  ];
}

/** A round slice standing up on its edge. */
export function citrus(skin: string, flesh: string, pith: string): BufferGeometry[] {
  const parts = [
    part(new CylinderGeometry(0.19, 0.19, 0.045, 26), skin),
    part(new CylinderGeometry(0.174, 0.174, 0.051, 26), pith),
  ];
  const wedge = new CylinderGeometry(0.15, 0.15, 0.058, 5, 1, false, 0, (Math.PI * 2) / 8 - 0.13);
  for (let i = 0; i < 8; i++) parts.push(part(wedge, flesh, { turn: [0, (i / 8) * Math.PI * 2, 0], at: [Math.cos(i) * 0.002, 0, 0] }));
  return hang(parts, 0.17);
}

export function kiwi(): BufferGeometry[] {
  const parts = [
    part(new CylinderGeometry(0.17, 0.17, 0.045, 24), '#7A5A34'),
    part(new CylinderGeometry(0.158, 0.158, 0.051, 24), '#8CC63F'),
    part(new CylinderGeometry(0.05, 0.05, 0.057, 14), '#EEF3C8'),
  ];
  const seed = new SphereGeometry(0.01, 5, 4);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    for (const y of [0.027, -0.027]) parts.push(part(seed, '#22180F', { at: [Math.cos(a) * 0.075, y, Math.sin(a) * 0.075] }));
  }
  return hang(parts, 0.15);
}

export const almond = (i: number): BufferGeometry[] => [part(new SphereGeometry(0.05, 8, 5), i % 2 ? '#F3DDB5' : '#E9C993', { at: [0, 0.012, 0], size: [1, 0.2, 0.62], turn: [0.2, i, 0.15] })];
export const pistachio = (i: number): BufferGeometry[] => ball(['#8FAE4F', '#A9C46B', '#6F8F3C'][i % 3]!, 0.02 + (i % 4) * 0.004);
