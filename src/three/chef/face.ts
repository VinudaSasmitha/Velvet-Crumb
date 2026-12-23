import { BufferGeometry, CircleGeometry, SphereGeometry, TorusGeometry } from 'three';
import { part } from '../core/parts';

/** Big glossy eyes with lashes. Returned separately so she can blink. */
export function eyeParts(): BufferGeometry[] {
  const ball = new SphereGeometry(1, 18, 14);
  const lash = new TorusGeometry(0.11, 0.016, 5, 14, Math.PI * 0.8);
  const parts = [-1, 1].flatMap((side) => {
    const x = side * 0.235;
    return [
      part(ball, '#2B1712', { at: [x, 0, 0.52], size: [0.105, 0.135, 0.065] }),
      part(ball, '#8A4B2E', { at: [x, -0.045, 0.548], size: [0.07, 0.065, 0.045] }),
      part(ball, '#FFFFFF', { at: [x + 0.035, 0.05, 0.585], size: 0.036 }),
      part(ball, '#FFFFFF', { at: [x - 0.038, -0.04, 0.59], size: 0.018 }),
      part(lash, '#2B1712', { at: [x, 0.035, 0.565], turn: [0, 0, Math.PI * 0.1] }),
    ];
  });
  ball.dispose();
  lash.dispose();
  return parts;
}

/** Nose, rosy cheeks, soft brows and a happy open smile. */
export function faceParts(skin: string, hair: string): BufferGeometry[] {
  const ball = new SphereGeometry(1, 16, 12);
  const mouth = new CircleGeometry(0.1, 18, Math.PI, Math.PI);
  const tongue = new CircleGeometry(0.055, 12, 0, Math.PI);
  const brow = new TorusGeometry(0.075, 0.012, 4, 10, Math.PI * 0.5);
  const parts = [
    part(ball, skin, { at: [0, -0.1, 0.575], size: [0.048, 0.038, 0.04] }),
    part(ball, '#FF8F98', { at: [-0.39, -0.17, 0.425], turn: [0, -0.72, 0], size: [0.13, 0.08, 0.04] }),
    part(ball, '#FF8F98', { at: [0.39, -0.17, 0.425], turn: [0, 0.72, 0], size: [0.13, 0.08, 0.04] }),
    part(brow, hair, { at: [-0.235, 0.14, 0.54], turn: [-0.25, 0, Math.PI * 0.25] }),
    part(brow, hair, { at: [0.235, 0.14, 0.54], turn: [-0.25, 0, Math.PI * 0.25] }),
    part(mouth, '#8E2340', { at: [0, -0.19, 0.572], turn: [0.3, 0, 0] }),
    part(tongue, '#FF7B8A', { at: [0, -0.285, 0.549], turn: [0.3, 0, 0] }),
  ];
  [ball, mouth, tongue, brow].forEach((g) => g.dispose());
  return parts;
}
