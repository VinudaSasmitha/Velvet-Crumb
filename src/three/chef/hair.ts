import { BufferGeometry, SphereGeometry, TorusGeometry } from 'three';
import { part } from '../core/parts';

/** A soft bob with a swept fringe and two chubby braids tied with ribbons. */
export function hairParts(colour: string, ribbon: string): BufferGeometry[] {
  const ball = new SphereGeometry(1, 18, 14);
  const cap = new SphereGeometry(1, 30, 18, 0, Math.PI * 2, 0, Math.PI * 0.5);
  const tie = new TorusGeometry(0.075, 0.035, 8, 16);
  const parts = [
    part(cap, colour, { at: [0, 0.04, -0.035], turn: [-0.5, 0, 0], size: [0.69, 0.66, 0.64] }),
    part(ball, colour, { at: [-0.24, 0.39, 0.37], turn: [0, 0, 0.55], size: [0.33, 0.15, 0.18] }),
    part(ball, colour, { at: [0.2, 0.42, 0.37], turn: [0, 0, -0.4], size: [0.34, 0.13, 0.18] }),
    part(ball, colour, { at: [0, -0.04, -0.3], size: [0.64, 0.55, 0.42] }),
  ];
  for (const side of [-1, 1]) {
    parts.push(part(ball, colour, { at: [side * 0.57, 0.02, 0.06], size: [0.15, 0.34, 0.24] }));
    [[0.62, -0.34, 0.17], [0.66, -0.52, 0.145], [0.69, -0.67, 0.12]].forEach(([x, y, r]) =>
      parts.push(part(ball, colour, { at: [side * x!, y!, 0.12], size: r! })),
    );
    parts.push(
      part(tie, ribbon, { at: [side * 0.7, -0.77, 0.12], turn: [Math.PI / 2, 0, 0] }),
      part(ball, colour, { at: [side * 0.71, -0.86, 0.12], size: [0.07, 0.1, 0.07] }),
    );
  }
  [ball, cap, tie].forEach((g) => g.dispose());
  return parts;
}
