import type { BufferGeometry } from 'three';
import type { Topping } from '../../config/options';
import { inside, type Outline } from '../../lib/outlines';
import { looks, type ToppingLook } from '../toppings';
import { figure, numberSign } from '../toppings/figures';
import { ball, flake, swirl } from '../toppings/small';
import type { CakeSpec } from './spec';

const TAU = Math.PI * 2;

export interface Placed {
  angle: number;
  /** How far from the middle, 0 to 1. Pieces near the middle always stay with the big part. */
  reach: number;
  glossy: boolean;
  /** Which topping this belongs to, or null for the border and pattern, which are part of the icing. */
  topping: Topping | 'figure' | null;
  parts: BufferGeometry[];
}

export interface Tier {
  outline: Outline;
  bottom: number;
  top: number;
}
/** Things standing on top that nothing else may touch. */
export interface Standing { x: number; z: number; size: number }
export type Room = { wide: number; z: number } | null;

/** Even steps along the edge, whatever the shape. */
function walk(outline: Outline, reach: number, gap: number): { x: number; z: number; angle: number }[] {
  const spots = [];
  let left = 0;
  let [px, pz] = [outline(-Math.PI / 2) * 0, -outline(-Math.PI / 2) * reach];
  for (let i = 0; i <= 720; i++) {
    const angle = -Math.PI / 2 + (i / 720) * TAU;
    const r = outline(angle) * reach;
    const [x, z] = [Math.cos(angle) * r, Math.sin(angle) * r];
    left -= Math.hypot(x - px, z - pz);
    [px, pz] = [x, z];
    if (left > 0 || (i > 700 && spots[0] && Math.hypot(x - spots[0].x, z - spots[0].z) < gap * 0.6)) continue;
    spots.push({ x, z, angle });
    left = gap;
  }
  return spots;
}

/** Puts every topping on the cake. The writing always keeps its own space. */
export function decorate(spec: CakeSpec, tiers: Tier[], room: Room, standing: { friend?: Standing; age?: Standing }): Placed[] {
  const placed: Placed[] = [];
  const crown = tiers.at(-1)!;
  const put = (tier: Tier, x: number, z: number, y: number, parts: BufferGeometry[], topping: Placed['topping'], spin = 0, glossy = topping !== null) => {
    const angle = Math.atan2(z, x);
    parts.forEach((g) => g.rotateY(-angle + spin).translate(x, y, z));
    placed.push({ angle, reach: Math.hypot(x, z) / tier.outline(angle), glossy, topping, parts });
  };
  const ring = (tier: Tier, reach: number, gap: number, y: number, make: (i: number) => BufferGeometry[], topping: Topping | null = null, glossy = false) =>
    walk(tier.outline, reach, gap).forEach(({ x, z }, i) => put(tier, x, z, y, make(i), topping, 0, glossy));
  const stands = [standing.friend, standing.age].filter((s) => s !== undefined);
  const clear = (x: number, z: number, spare: number) => stands.every((s) => Math.hypot(x - s.x, z - s.z) > s.size * 0.2 + spare);
  const free = (x: number, z: number, spare: number) => clear(x, z, spare) && (!room || Math.abs(x) > room.wide / 2 + spare || z < room.z - room.wide * 0.17 - spare || z > room.z + room.wide * 0.17 + spare);

  const cream = spec.icing ?? '#FFF3DE';
  const pastel = ['#F1A7B4', '#B7D79B', '#F6DC84', '#A7C7F2'];
  tiers.forEach((tier, t) => {
    const below = tier.bottom;
    if (spec.border === 'pearls') {
      ring(tier, 1.01, 0.1, below, () => ball(spec.accent, 0.045), null, true);
      ring(tier, 0.94, 0.09, tier.top, () => ball(spec.accent, 0.034), null, true);
    } else if (spec.border === 'crumbs') {
      for (let i = 0; i < 150; i++) {
        const r = tier.outline(i * 2.4) * (1 + ((i * 7) % 5) * 0.006);
        put(tier, Math.cos(i * 2.4) * r, Math.sin(i * 2.4) * r, below + ((i * 0.618) % 1) * 0.15, ball(spec.accent, 0.016 + ((i * 3) % 4) * 0.004), null);
      }
    } else if (spec.border === 'rainbow' || spec.border === 'rosettes') {
      const colour = (i: number) => (spec.border === 'rainbow' ? pastel[i % 4]! : i % 2 ? spec.accent : cream);
      ring(tier, 1, 0.17, below, (i) => swirl(colour(i), 0.075));
      if (t === tiers.length - 1) ring(tier, 0.91, 0.18, tier.top, (i) => swirl(colour(i), 0.08));
    } else if (spec.border === 'shells') ring(tier, 1, 0.14, below, () => swirl(cream, 0.064));
    if (spec.finish === 'dots' || spec.finish === 'freckle') {
      const big = spec.finish === 'dots';
      const rows = big ? 3 : 9;
      for (let row = 0; row < rows; row++) {
        const y = below + 0.12 + ((tier.top - below - 0.2) * (row + 0.5)) / rows;
        walk(tier.outline, 1, big ? 0.3 : 0.33).forEach(({ angle }, i) => {
          const a = angle + (big ? (row % 2) * 0.14 : ((i * 7 + row * 5) % 11) * 0.03);
          const r = tier.outline(a) + 0.002;
          const size = big ? 0.055 : 0.008 + ((i + row) % 4) * 0.005;
          put(tier, Math.cos(a) * r, Math.sin(a) * r, y + (big ? 0 : ((i * 3) % 5) * 0.012), ball(spec.accent, size).map((g) => g.translate(0, -size * 0.7, 0).scale(0.3, 1, 1)), null);
        });
      }
    }
  });

  const chosen = spec.decorations.flatMap((id) => (id === 'drip' || id === 'goldleaf' ? [] : [[id, looks[id]] as [Topping, ToppingLook]]));
  for (const [id, look] of chosen) {
    if (look.where !== 'scatter') continue;
    for (const tier of tiers) {
      // On lower tiers only the ledge shows.
      const next = tiers[tiers.indexOf(tier) + 1];
      for (let i = 0; i < look.many! * 1.5; i++) {
        const angle = i * 2.4 + id.length;
        const r = tier.outline(angle) * 0.93 * Math.sqrt((i + 0.5) / (look.many! * 1.5));
        const [x, z] = [Math.cos(angle) * r, Math.sin(angle) * r];
        if (next ? !inside(next.outline, x, z, -0.05) : free(x, z, 0.03)) put(tier, x, z, tier.top + (spec.decorations.includes('drip') ? 0.02 : 0), look.make(i), id, i * 1.7);
      }
    }
  }

  // Bigger pieces share the edge: tall ones at the back, the rest all the way round.
  const tall = chosen.filter(([, l]) => l.where === 'tall');
  const low = chosen.filter(([, l]) => l.where === 'rim');
  const kinds = tall.length + low.length;
  if (kinds) {
    const reach = spec.border === 'rosettes' || spec.border === 'rainbow' ? 0.72 : 0.8;
    const size = Math.min(1, crown.outline(0) * 1.1);
    const inFront = (s: { x: number; z: number }) => room !== null && s.z > 0 && Math.abs(s.x) < room.wide * 0.36;
    const spots = walk(crown.outline, reach, 0.36 * size).filter((s) => !inFront(s) && free(s.x, s.z, 0.12 * size));
    const taken: typeof spots = [];
    for (const s of spots) if (taken.every((o) => Math.hypot(o.x - s.x, o.z - s.z) > 0.27 * size)) taken.push(s);
    taken.sort((p, q) => p.z - q.z);
    const back = tall.length ? Math.min(taken.length, Math.max(tall.length, low.length ? Math.round(taken.length * 0.4) : taken.length)) : 0;
    const shrink = (parts: BufferGeometry[], k: number) => parts.map((g) => g.scale(k, k, k));
    taken.forEach((s, i) => {
      const [id, look] = (i < back ? tall[i % tall.length] : low[(i - back) % low.length])!;
      // Tall pieces face you, low ones face outwards.
      put(crown, s.x, s.z, crown.top, shrink(look.make(i), size), id, i < back ? Math.atan2(s.z, s.x) - Math.PI / 2 : 0);
    });
    if (!room && !stands.length && low.length) [[0.4, 0.3], [2.4, 0.32], [4.5, 0.3]].forEach(([a, k], i) => {
      const r = crown.outline(a!) * k!;
      const [id, look] = low[i % low.length]!;
      put(crown, Math.cos(a!) * r, Math.sin(a!) * r, crown.top, shrink(look.make(i + 1), size), id, i);
    });
    // Ledges of the lower tiers, then the cake stand, show whatever did not fit on top.
    const all = [...low, ...tall];
    tiers.slice(0, -1).forEach((tier) => walk(tier.outline, 0.86, 0.42).forEach((s, i) => { const [id, look] = all[i % all.length]!; put(tier, s.x, s.z, tier.top, shrink(look.make(i), 0.68), id); }));
    const missing = all.filter(([id]) => !placed.some((p) => p.topping === id));
    if (missing.length) walk(tiers[0]!.outline, 1.13, 0.4).forEach((s, i) => { const [id, look] = missing[i % missing.length]!; put(tiers[0]!, s.x, s.z, tiers[0]!.bottom, shrink(look.make(i), 0.7), id); });
  }

  if (spec.decorations.includes('goldleaf')) {
    for (const tier of tiers) for (let i = 0; i < 34; i++) {
      const side = i % 3 > 0;
      const y = side ? tier.bottom + (tier.top - tier.bottom) * (0.15 + 0.75 * ((i * 0.618) % 1)) : tier.top + 0.012;
      const r = tier.outline(i * 2.4) * (side ? 1.012 : 0.88);
      const [x, z] = [Math.cos(i * 2.4) * r, Math.sin(i * 2.4) * r];
      if (side || free(x, z, 0.02)) put(tier, x, z, y, flake(i).map((g) => (side ? g.rotateZ(Math.PI / 2) : g)), 'goldleaf');
    }
  }
  const grow = (parts: BufferGeometry[], k: number) => parts.map((g) => g.scale(k, k, k));
  const { friend, age } = standing;
  if (friend && spec.character !== 'none') put(crown, friend.x, friend.z, crown.top, grow(figure(spec.character), friend.size), 'figure', Math.atan2(friend.z, friend.x));
  if (age) put(crown, age.x, age.z, crown.top, grow(numberSign(spec.age), age.size), 'figure', Math.atan2(age.z, age.x));
  return placed;
}
