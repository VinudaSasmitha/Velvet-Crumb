import { Group, SphereGeometry } from 'three';
import type { Materials } from '../core/materials';
import { merged, part } from '../core/parts';
import { eyeParts, faceParts } from './face';
import { hairParts } from './hair';
import { hatParts } from './hat';

export interface Head {
  head: Group;
  eyes: Group;
}

const SKIN = '#FFCDA8';
const HAIR = '#6A3A28';
const ACCENT = '#F0668A';

/** A big round head: face, braids and hat. */
export function buildHead(materials: Materials): Head {
  const ball = new SphereGeometry(1, 32, 24);
  const skin = merged(
    [part(ball, SKIN, { size: [0.64, 0.6, 0.58] }), ...faceParts(SKIN, HAIR), ...hatParts(ACCENT)],
    materials.clay,
  );
  ball.dispose();
  const hair = merged(hairParts(HAIR, ACCENT), materials.clay);
  const eyeMesh = merged(eyeParts(), materials.icing);
  const eyes = new Group();
  eyes.add(eyeMesh);
  const head = new Group();
  head.scale.setScalar(1.14);
  head.add(skin, hair, eyes);
  return { head, eyes };
}
