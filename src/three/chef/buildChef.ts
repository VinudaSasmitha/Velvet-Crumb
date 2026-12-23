import { CapsuleGeometry, ConeGeometry, Group, LatheGeometry, SphereGeometry, TorusGeometry, Vector2 } from 'three';
import type { Materials } from '../core/materials';
import { merged, part } from '../core/parts';
import { buildHead, type Head } from './head';

export interface Chef extends Head {
  root: Group;
  body: Group;
  pipingArm: Group;
}

const DRESS = '#FBF0E0';
const SKIN = '#FFCDA8';
const profile = (points: number[][]) => points.map(([x, y]) => new Vector2(x, y));

/** One arm that swings from the shoulder. `side` is -1 for left, 1 for right. */
function arm(side: number, materials: Materials, holdingBag: boolean): Group {
  const sleeve = new CapsuleGeometry(0.13, 0.32, 6, 14);
  const ball = new SphereGeometry(1, 16, 12);
  const clay = [
    part(ball, DRESS, { size: 0.19 }),
    part(sleeve, DRESS, { at: [side * 0.09, -0.2, 0.05], turn: [-0.25, 0, side * 0.4] }),
    part(ball, SKIN, { at: [side * 0.19, -0.44, 0.13], size: 0.13 }),
  ];
  if (holdingBag) {
    const bag = new ConeGeometry(0.16, 0.5, 18);
    const nozzle = new ConeGeometry(0.06, 0.14, 12);
    // The bag points down and in, towards the cake (allowing for the raised arm).
    const tilt: [number, number, number] = [0, 0, side * 1.8];
    const along = (d: number): [number, number, number] => [side * (0.19 - 0.97 * d), -0.44 - 0.23 * d, 0.2];
    clay.push(
      part(bag, '#FFF4DF', { at: along(0.06), turn: tilt }),
      part(ball, '#FFF4DF', { at: along(-0.19), size: 0.15 }),
      part(nozzle, '#C79A55', { at: along(0.36), turn: tilt }),
    );
    bag.dispose();
    nozzle.dispose();
  }
  sleeve.dispose();
  ball.dispose();
  const group = new Group();
  group.position.set(side * 0.43, 0.78, 0);
  if (holdingBag) group.rotation.set(-0.45, 0, side * 0.7);
  group.add(merged(clay, materials.clay));
  return group;
}

/** An original chibi pastry chef. Her feet are at height 0. */
export function buildChef(materials: Materials): Chef {
  const dress = new LatheGeometry(profile([[0, 0], [0.58, 0.02], [0.62, 0.14], [0.52, 0.55], [0.42, 0.85], [0.28, 0.98], [0, 1]]), 32);
  const apron = new LatheGeometry(profile([[0.615, 0.1], [0.565, 0.34], [0.515, 0.58], [0.45, 0.78], [0.42, 0.83]]), 20, -0.85, 1.7);
  const collar = new TorusGeometry(0.22, 0.065, 8, 24);
  const ball = new SphereGeometry(1, 14, 10);
  const torso = merged(
    [
      part(dress, DRESS),
      part(apron, '#A81F2B', { size: [1.025, 1, 1.025] }),
      part(collar, '#FFF6E8', { at: [0, 0.99, 0], turn: [Math.PI / 2, 0, 0] }),
      part(ball, '#D3A64F', { at: [0, 0.68, 0.51], size: [0.07, 0.07, 0.045] }),
    ],
    materials.clay,
  );
  [dress, apron, collar, ball].forEach((g) => g.dispose());

  const { head, eyes } = buildHead(materials);
  head.position.y = 1.56;
  const pipingArm = arm(1, materials, true);
  const body = new Group();
  body.add(torso, arm(-1, materials, false), pipingArm);
  const root = new Group();
  root.add(body, head);
  return { root, body, head, eyes, pipingArm };
}
