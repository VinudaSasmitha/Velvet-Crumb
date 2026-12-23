import { type Intersection, type Object3D, Raycaster, Vector2, type Camera, type Group } from 'three';
import type { BuiltCake } from './buildCake';
import type { CakeSpec } from './spec';

/** The part of the cake under a finger. Layers and fillings are counted from the bottom. */
export type Touched =
  | { part: 'side' | 'top' | 'toppings' | 'drip' | 'border' | 'figure' | 'writing' | 'stand' }
  | { part: 'layer' | 'filling'; i: number };

const ray = new Raycaster();
const shown = (o: Object3D | null): boolean => !o || (o.visible && shown(o.parent));

/** Inside a cut cake, height tells which layer it is. */
function layerAt(cake: BuiltCake, y: number): Touched | null {
  const i = cake.cuts.findIndex((c) => y >= c.bottom && y <= c.top);
  if (i < 0) return null;
  const k = cake.cuts[i]!.layer;
  return { part: k % 2 ? 'filling' : 'layer', i: Math.floor(k / 2) };
}

function name(hit: Intersection, cake: BuiltCake, spec: CakeSpec): Touched {
  const kind = hit.object.userData.kind as string | undefined;
  if (hit.object === cake.writing) return { part: 'writing' };
  if (kind === 'stand') return { part: 'stand' };
  if (kind === 'figure') return { part: 'figure' };
  if (kind === 'toppings') return { part: 'toppings' };
  const at = hit.object.worldToLocal(hit.point.clone());
  const tier = cake.floors.findLast((f) => at.y >= f.bottom - 0.02) ?? cake.floors[0]!;
  const reach = Math.hypot(at.x, at.z) / tier.outline(Math.atan2(at.z, at.x));
  const low = at.y - tier.bottom;
  if (kind === 'glaze') return { part: spec.border === 'pearls' && (low < 0.1 || !spec.decorations.includes('drip')) ? 'border' : 'drip' };
  // The cut faces stand upright and point along the edge, not outwards.
  const normal = hit.face?.normal;
  const flat = normal && Math.abs(normal.x * at.x + normal.z * at.z) < 0.12 * Math.hypot(at.x, at.z) && Math.abs(normal.y) < 0.3;
  if (flat && reach < 0.97 && spec.icing) return layerAt(cake, at.y) ?? { part: 'side' };
  if (spec.border !== 'none' && (low < 0.13 || (at.y > tier.top + 0.012 && reach > 0.7))) return { part: 'border' };
  return { part: (normal?.y ?? 0) > 0.6 || at.y > tier.top - 0.02 ? 'top' : 'side' };
}

/** What is at this place on the picture? x and y go from -1 to 1. */
export function touch(world: Group, camera: Camera, cake: BuiltCake, spec: CakeSpec, x: number, y: number): Touched | null {
  world.updateMatrixWorld();
  ray.setFromCamera(new Vector2(x, y), camera);
  const hit = ray.intersectObject(cake.root, true).find((h) => shown(h.object) && (h.object.userData.kind || h.object === cake.writing));
  return hit ? name(hit, cake, spec) : null;
}
