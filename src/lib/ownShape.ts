// A cake shape drawn by the customer: how far the edge is from the middle, at 24 places round the cake.
import type { Draw } from './outlines';

export const POINTS = 24;
const TAU = Math.PI * 2;
const [LEAST, MOST] = [0.32, 1.36];
/** Each distance is saved as one letter or number, so a drawing fits in the cake's link. */
const LETTERS = 35;

export const isOwn = (id: unknown): id is string => typeof id === 'string' && /^own-[0-9a-z]{24}$/.test(id);
export const clampReach = (r: number): number => Math.min(MOST, Math.max(LEAST, r));
/** The first point is at the back of the cake, the rest follow the clock. */
export const angleOf = (i: number): number => -Math.PI / 2 + (i / POINTS) * TAU;
export const nearest = (angle: number): number => ((Math.round(((angle + Math.PI / 2) / TAU) * POINTS) % POINTS) + POINTS) % POINTS;
export const mirrored = (i: number): number => (POINTS - i) % POINTS;

export const toId = (reach: readonly number[]): string =>
  `own-${reach.map((r) => Math.round(((clampReach(r) - LEAST) / (MOST - LEAST)) * LETTERS).toString(36)).join('')}`;
export const fromId = (id: string): number[] => [...id.slice(4)].map((c) => LEAST + (parseInt(c, 36) / LETTERS) * (MOST - LEAST));

/** A soft line through all the points. */
export function through(reach: readonly number[]): Draw {
  const at = (i: number) => reach[((i % POINTS) + POINTS) % POINTS]!;
  return (angle) => {
    const place = ((((angle + Math.PI / 2) % TAU) + TAU) % TAU / TAU) * POINTS;
    const i = Math.floor(place);
    const t = place - i;
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    return clampReach(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3));
  };
}
export const ownDraw = (id: string): Draw => through(fromId(id));

/** Moves the edge to where the finger went, filling in the points it passed over. */
export function trace(reach: readonly number[], from: { i: number; r: number } | null, to: { i: number; r: number }, twin: boolean): number[] {
  const next = [...reach];
  const start = from ?? to;
  let way = to.i - start.i;
  if (way > POINTS / 2) way -= POINTS;
  if (way < -POINTS / 2) way += POINTS;
  const steps = Math.max(1, Math.abs(way));
  for (let k = 0; k <= steps; k++) {
    const i = (start.i + Math.round((way * k) / steps) + POINTS) % POINTS;
    const r = clampReach(start.r + ((to.r - start.r) * k) / steps);
    if (k || !from) next[i] = r;
    if (twin && (k || !from)) next[mirrored(i)] = r;
  }
  return next;
}

export const smoothed = (reach: readonly number[]): number[] =>
  reach.map((r, i) => r * 0.5 + reach[(i + 1) % POINTS]! * 0.25 + reach[(i + POINTS - 1) % POINTS]! * 0.25);
