import { BoxGeometry, CapsuleGeometry, Group, Mesh, SphereGeometry } from 'three';
import { CUT } from '../cake/buildCake';
import type { Materials } from '../core/materials';
import { merged, part } from '../core/parts';

/** A cake knife that cuts from the middle to the edge. */
export function buildKnife(materials: Materials): Group {
  const blade = new BoxGeometry(1.25, 0.2, 0.012);
  const handle = new CapsuleGeometry(0.05, 0.42, 4, 10);
  const mesh = merged([
    part(blade, '#EDE6DC', { at: [0.62, 0.1, 0] }),
    part(handle, '#7A3417', { at: [1.5, 0.13, 0], turn: [0, 0, Math.PI / 2] }),
  ], materials.icing);
  const knife = new Group();
  knife.add(mesh);
  knife.visible = false;
  return knife;
}

/** A few crumbs that tumble out of the cut. */
export function buildCrumbs(materials: Materials, colour: string): Group {
  const g = new SphereGeometry(0.022, 6, 5);
  const group = new Group();
  for (let i = 0; i < 16; i++) {
    const crumb = new Mesh(part(g, colour, { size: 0.6 + (i % 4) * 0.25 }), materials.clay);
    crumb.userData.a = CUT.middle + (((i * 0.618) % 1) - 0.5) * 0.9;
    crumb.userData.r = 0.75 + ((i * 0.37) % 1) * 0.45;
    group.add(crumb);
  }
  g.dispose();
  return group;
}

export function moveCrumbs(group: Group, age: number, top: number): void {
  const t = Math.min(1, age / 0.7);
  for (const c of group.children) {
    const { a, r } = c.userData as { a: number; r: number };
    const out = r + t * 0.18;
    c.position.set(Math.cos(a) * out, 0.38 + (top - 0.5) * Math.max(0, 1 - t * t) + 0.12 * Math.sin(t * Math.PI), Math.sin(a) * out);
  }
}
