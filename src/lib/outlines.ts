// The maths behind every cake shape. No 3D here, so small pictures of the shapes stay light.

/** How far the edge of the cake is from its middle, for any angle (0 = right, a quarter turn = front). */
export type Outline = (angle: number) => number;

const TAU = Math.PI * 2;
const STEPS = 720;
/** Every shape "points" to the back of the cake, which is up when you look at it from above. */
const UP = -Math.PI / 2;

export type Draw = (angle: number) => number;
/** [x, y, radius] or [x, y, half width, half height], with y up. */
export type Blob = readonly [number, number, number, number?];
type Corners = readonly (readonly [number, number])[];
const isCorners = (p: Blob | Corners): p is Corners => Array.isArray(p[0]);

const near = (a: number, n: number, turn = 0) => {
  const part = TAU / n;
  return ((((a - UP + turn) % part) + part * 1.5) % part) - part / 2;
};
export const polygon = (n: number, turn = 0): Draw => (a) => Math.cos(Math.PI / n) / Math.cos(near(a, n, turn + Math.PI / n));
export const petals = (n: number, deep: number, soft = 1, turn = 0): Draw => (a) => 1 - deep + deep * Math.abs(Math.cos(near(a, n, turn) * n * 0.5)) ** soft;
export const star = (n: number, inner: number, turn = 0): Draw => (a) => {
  const off = Math.abs(near(a, n, turn));
  const half = Math.PI / n;
  // The straight line from the point of the star to the dent beside it.
  return (inner * Math.sin(half)) / (Math.sin(off) + inner * Math.sin(half - off));
};
export const cog = (n: number, deep: number): Draw => (a) => 1 - deep / 2 + (deep / 2) * Math.tanh(Math.cos(near(a, n) * n) * 4);
export const box = (w: number, h: number, sharp: number): Draw => (a) => ((Math.abs(Math.cos(a)) / w) ** sharp + (Math.abs(Math.sin(a)) / h) ** sharp) ** (-1 / sharp);
export const both = (one: Draw, two: Draw): Draw => (a) => one(a) * two(a);

/** Walks outwards from the middle and stops at the furthest edge of any piece. */
export function silhouette(...pieces: (Blob | Corners)[]): Draw {
  return (a) => {
    const [dx, dy] = [Math.cos(a), -Math.sin(a)];
    let far = 0.25;
    for (const piece of pieces) {
      if (isCorners(piece)) {
        piece.forEach(([x1, y1], i) => {
          const [x2, y2] = piece[(i + 1) % piece.length]!;
          const [ex, ey] = [x2 - x1, y2 - y1];
          const cross = dx * ey - dy * ex;
          if (Math.abs(cross) < 1e-9) return;
          const along = (x1 * ey - y1 * ex) / cross;
          const on = (x1 * dy - y1 * dx) / cross;
          if (on >= 0 && on <= 1) far = Math.max(far, along);
        });
      } else {
        const [x, y, w, h = w] = piece;
        const [A, B, C] = [(dx / w) ** 2 + (dy / h) ** 2, (dx * x) / w ** 2 + (dy * y) / h ** 2, (x / w) ** 2 + (y / h) ** 2 - 1];
        const root = B * B - A * C;
        if (root >= 0) far = Math.max(far, (B + Math.sqrt(root)) / A);
      }
    }
    return far;
  };
}

/** A curve given as points, for shapes like a heart. */
export function curve(at: (t: number) => readonly [number, number]): Draw {
  return silhouette(Array.from({ length: 240 }, (_, i) => at((i / 240) * TAU)));
}

/** Measures a shape once, softens its corners like icing does, and gives it the same area as a round cake. */
export function bakeOutline(draw: Draw, soft: number): Float32Array {
  const raw = Float32Array.from({ length: STEPS }, (_, i) => draw((i / STEPS) * TAU));
  const smooth = raw.map((_, i) => {
    let sum = 0;
    for (let k = -soft; k <= soft; k++) sum += raw[(i + k + STEPS) % STEPS]!;
    return sum / (soft * 2 + 1);
  });
  const area = Math.sqrt(smooth.reduce((s, r) => s + r * r, 0) / STEPS);
  const scale = Math.min(1 / area, 1.36 / Math.max(...smooth));
  return smooth.map((r) => r * scale);
}

export const read = (table: Float32Array, radius: number): Outline => (a) => {
  const at = ((((a % TAU) + TAU) % TAU) / TAU) * STEPS;
  const i = Math.floor(at) % STEPS;
  return (table[i]! + (table[(i + 1) % STEPS]! - table[i]!) * (at - Math.floor(at))) * radius;
};

/** The biggest circle that fits: writing has to stay inside it. */
export function innerRadius(outline: Outline): number {
  let least = Infinity;
  for (let i = 0; i < 90; i++) least = Math.min(least, outline((i / 90) * TAU));
  return least;
}

/** The shape seen from above, as an SVG path in a 100 by 100 box. */
export function shapePath(outline: Outline): string {
  const points = Array.from({ length: 120 }, (_, i) => {
    const a = (i / 120) * TAU;
    const r = outline(a) * 34;
    return `${(50 + Math.cos(a) * r).toFixed(1)} ${(50 + Math.sin(a) * r).toFixed(1)}`;
  });
  return `M${points.join('L')}Z`;
}

export function widestRadius(outline: Outline): number {
  let most = 0;
  for (let i = 0; i < 180; i++) most = Math.max(most, outline((i / 180) * TAU));
  return most;
}

/** Is this spot on top of the cake, at least `spare` from the edge? */
export const inside = (outline: Outline, x: number, z: number, spare = 0): boolean =>
  Math.hypot(x, z) + spare < outline(Math.atan2(z, x));

/** The biggest place for two lines of writing, and how far towards the front it sits. */
export function writingRoom(outline: Outline, back = -0.4): { wide: number; z: number } {
  let best = { wide: 0.4, z: Math.max(0, back + 0.1) };
  for (let z = -0.4; z <= 0.6; z += 0.05) {
    for (let wide = 1.7; wide > best.wide; wide -= 0.05) {
      const [w, h] = [wide / 2, wide * 0.17];
      if (z - h < back) continue;
      const fits = [-1, -0.5, 0, 0.5, 1].every((k) => inside(outline, w * k, z - h, 0.1) && inside(outline, w * k, z + h, 0.1));
      if (fits) best = { wide, z };
    }
  }
  return best;
}
