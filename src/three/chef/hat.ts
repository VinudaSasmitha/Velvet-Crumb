import { BufferGeometry, CylinderGeometry, SphereGeometry } from 'three';
import { part } from '../core/parts';

/** A tall puffy chef's hat with a coloured band and a little bow. */
export function hatParts(band: string): BufferGeometry[] {
  const ball = new SphereGeometry(1, 18, 14);
  const stem = new CylinderGeometry(0.4, 0.42, 0.24, 28);
  const white = '#FFFDF8';
  const puffs = [[-0.27, 0.9, -0.08, 0.28], [0.27, 0.9, -0.08, 0.28], [0, 1.03, -0.1, 0.33], [-0.14, 0.87, 0.12, 0.25], [0.14, 0.87, 0.12, 0.25], [0, 0.88, -0.27, 0.3]];
  const parts = [
    part(stem, band, { at: [0, 0.63, -0.06], turn: [-0.12, 0, 0] }),
    ...puffs.map(([x, y, z, r]) => part(ball, white, { at: [x!, y!, z!], size: r! })),
    part(ball, '#FFD166', { at: [0.2, 0.66, 0.33], size: 0.055 }),
    part(ball, '#FFD166', { at: [0.1, 0.67, 0.35], turn: [0, 0, 0.5], size: [0.085, 0.05, 0.035] }),
    part(ball, '#FFD166', { at: [0.3, 0.65, 0.31], turn: [0, 0, -0.5], size: [0.085, 0.05, 0.035] }),
  ];
  ball.dispose();
  stem.dispose();
  return parts;
}
