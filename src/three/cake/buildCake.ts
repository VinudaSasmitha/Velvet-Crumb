import { type BufferGeometry, Float32BufferAttribute, Group, LatheGeometry, Mesh, TorusGeometry, Vector2 } from 'three';
import { outlineFor } from '../../config/shapes';
import { widestRadius, writingRoom } from '../../lib/outlines';
import type { Materials } from '../core/materials';
import { merged, part } from '../core/parts';
import { decorate, type Placed, type Room, type Standing, type Tier } from './decorate';
import { drip } from './drip';
import { inscription } from './inscription';
import { pattern } from './pattern';
import { faces, skin, type Sector } from './sector';
import type { CakeSpec } from './spec';

const TAU = Math.PI * 2;
const STAND = 0.36;
const WALL = 0.045;
const TIER = [1, 0.66, 0.4];
/** The slice comes out at the front right. */
export const CUT = { middle: Math.PI / 2 - 0.62, half: 0.33 };

export interface BuiltCake {
  root: Group;
  /** The slice. It sits exactly in the gap until it is moved. */
  slice: Group;
  /** The bare layers, shown only while the cake is being put together. */
  layers: Mesh[];
  writing: Mesh | null;
  height: number;
  /** The very top of the tallest piece, and half the width of the stand. */
  tallest: number;
  wide: number;
  /** Half the width of the top when something already stands in the middle, else 0. */
  candles: number;
  /** Fancy shapes are looked at a little more from above, so you can tell what they are. */
  above: number;
  /** Every tier, and every layer in it from the bottom up, to know what a finger touched. */
  floors: Tier[];
  cuts: { bottom: number; top: number; layer: number }[];
  /** When the last topping lands, in seconds after the toppings start. */
  falls: number;
  dispose(): void;
}

function stand(w: number): BufferGeometry[] {
  const shape = [[0, 0], [0.5, 0], [0.52, 0.04], [0.2, 0.09], [0.13, 0.22], [0.36, 0.3], [w - 0.03, 0.305], [w, 0.33], [w - 0.03, STAND], [0, STAND]];
  return [
    part(new LatheGeometry(shape.map(([x, y]) => new Vector2(x, y)), 64), '#FFF6E8'),
    part(new TorusGeometry(w - 0.01, 0.014, 6, 80), '#D9A24E', { at: [0, 0.345, 0], turn: [Math.PI / 2, 0, 0] }),
  ];
}

function layersOf(spec: CakeSpec, tier: Tier): { colour: string; sector: Omit<Sector, 'from' | 'to'> }[] {
  const room = tier.top - tier.bottom - (spec.icing ? WALL : 0);
  const unit = room / spec.layers.reduce((sum, l) => sum + l.thick, 0);
  let bottom = tier.bottom;
  return spec.layers.map((layer) => {
    const inset = spec.icing ? WALL : layer.thick < 1 ? -0.012 : 0.01;
    const sector = { outline: tier.outline, bottom, top: bottom + layer.thick * unit, round: spec.icing ? 0.006 : 0.028, inset };
    bottom = sector.top;
    return { colour: layer.colour, sector };
  });
}

/** Icing, layers and cut faces for one piece of one tier. */
function bake(spec: CakeSpec, tier: Tier, from: number, to: number, detail: number): BufferGeometry[] {
  const whole: Sector = { ...tier, from, to, round: spec.icing ? 0.07 : 0.03, detail };
  const parts: BufferGeometry[] = [];
  if (spec.icing) parts.push(pattern(part(skin(whole), spec.icing), spec.finish, spec.accent, tier.bottom, tier.top), ...faces(whole, WALL).map((f) => part(f, spec.icing!)));
  for (const { colour, sector } of layersOf(spec, tier)) {
    const s: Sector = { ...sector, from, to, detail };
    if (!spec.icing) parts.push(part(skin(s), colour));
    parts.push(...faces(s).map((f) => part(f, colour)));
  }
  return parts;
}

/** Gives each piece its landing moment. Pieces that were already there do not fall again. */
function fall(items: Placed[], fresh: (topping: Placed['topping']) => boolean): number {
  const falling = items.filter((p) => p.topping && fresh(p.topping));
  const each = Math.min(0.05, 1.3 / Math.max(1, falling.length));
  items.forEach((p) => {
    const at = falling.indexOf(p);
    p.parts.forEach((g) => g.setAttribute('wait', new Float32BufferAttribute(new Float32Array(g.getAttribute('position').count).fill(at < 0 ? -10 : at * each), 1)));
  });
  return falling.length ? falling.length * each + 0.9 : 0;
}

export async function buildCake(spec: CakeSpec, materials: Materials, fresh: (topping: Placed['topping']) => boolean = () => false): Promise<BuiltCake> {
  const h = spec.height;
  let bottom = STAND;
  const tiers: Tier[] = TIER.slice(0, spec.tiers).map((size, i) => {
    const tier = { outline: outlineFor(spec.shape, spec.width * size), bottom, top: bottom + h * [1, 0.9, 0.78][i]! };
    bottom = tier.top;
    return tier;
  });
  const crown = tiers.at(-1)!;
  const detail = spec.shape === 'round' || spec.shape === 'square' ? 112 : 288;
  const [a, b] = [CUT.middle - CUT.half, CUT.middle + CUT.half];

  // A friend or a number stands at the back; the writing then moves to the front.
  const back = crown.outline(-Math.PI / 2);
  const middle = crown.outline(0) + crown.outline(Math.PI);
  const size = Math.min(1.15, (middle / 2) * 1.05);
  const pair = spec.character !== 'none' && spec.age !== '';
  const z = spec.writing ? -Math.min(0.5, Math.max(0.1, back - 0.24)) : -0.05;
  const standing: { friend?: Standing; age?: Standing } = {
    ...(spec.character !== 'none' && { friend: { x: pair ? -0.24 * size : 0, z, size } }),
    ...(spec.age && { age: { x: pair ? 0.26 * size : 0, z, size: pair ? size * 0.85 : size } }),
  };
  const busy = spec.character !== 'none' || spec.age !== '';
  const room: Room = spec.writing ? writingRoom(crown.outline, busy ? z + 0.3 * size : -0.4) : null;
  const items = decorate(spec, tiers, room, standing);
  const falls = fall(items.filter((i) => i.topping), fresh);

  const wide = widestRadius(tiers[0]!.outline) + 0.28;
  const root = new Group();
  const slice = new Group();
  const named = (mesh: Mesh, kind: string) => { mesh.userData.kind = kind; return mesh; };
  root.add(named(merged(stand(wide), materials.clay), 'stand'), slice);
  const inWedge = (p: Placed) => p.topping !== 'figure' && p.reach > 0.3 && (((p.angle - a) % TAU) + TAU) % TAU < b - a;
  for (const [group, from, to, mine] of [[root, b, a + TAU, (p: Placed) => !inWedge(p)], [slice, a, b, inWedge]] as const) {
    const own = items.filter(mine);
    const pick = (test: (p: Placed) => boolean) => own.filter(test).flatMap((p) => p.parts);
    const shine = pick((p) => !p.topping && p.glossy);
    const body = [...tiers.flatMap((t) => bake(spec, t, from, to, detail)), ...pick((p) => !p.topping && !p.glossy)];
    if (spec.decorations.includes('drip')) shine.push(...tiers.map((t) => part(drip(t.outline, from, to, t.top, h), spec.accent)));
    const matt = pick((p) => p.topping === 'figure');
    const glossy = pick((p) => p.topping !== null && p.topping !== 'figure');
    group.add(named(merged(body, materials.coat), 'coat'));
    if (shine.length) group.add(named(merged(shine, materials.glaze), 'glaze'));
    for (const [parts, material, kind] of [[matt, materials.dropMatt, 'figure'], [glossy, materials.dropShiny, 'toppings']] as const) {
      if (!parts.length) continue;
      const mesh = named(merged(parts, material), kind);
      mesh.frustumCulled = false;
      group.add(mesh);
    }
  }

  const layers = tiers.flatMap((t) => layersOf(spec, t)).map(({ colour, sector }) => {
    const mesh = new Mesh(part(skin({ ...sector, from: 0, to: TAU, detail: detail / 2, round: 0.03 }), colour), materials.clay);
    mesh.visible = false;
    root.add(mesh);
    return mesh;
  });

  let writing: Mesh | null = null;
  if (room) {
    writing = await inscription(spec.writing, room.wide, spec.ink, spec.hand);
    writing.position.set(0, crown.top + 0.03, room.z);
    root.add(writing);
  }
  const tall = spec.decorations.some((d) => ['shards', 'wafers', 'lollipops', 'candles', 'bars'].includes(d));
  return {
    root, slice, layers, writing, wide, falls,
    floors: tiers,
    cuts: tiers.flatMap((t) => layersOf(spec, t).map(({ sector }, layer) => ({ bottom: sector.bottom, top: sector.top, layer }))),
    height: crown.top,
    above: spec.tiers > 1 || ['round', 'square', 'oval', 'softsquare', 'rectangle'].includes(spec.shape) ? 0 : 0.27,
    tallest: crown.top + (busy ? 0.95 * size : tall ? 0.65 : 0.35),
    candles: busy ? middle / 2 : 0,
    dispose() {
      root.traverse((o) => {
        if (!(o instanceof Mesh)) return;
        o.geometry.dispose();
        if (o === writing) { o.material.map?.dispose(); o.material.dispose(); }
      });
    },
  };
}
