import type { Party } from '../../config/cards';
import { heartPath, starPath } from './props';
// Things drawn on both the video card and the gift page. Everything is drawn in code: nothing is downloaded.
type G = CanvasRenderingContext2D;

export const clamp = (n: number) => Math.min(1, Math.max(0, n));
export const easeOut = (t: number) => 1 - (1 - clamp(t)) ** 3;
export const spring = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.cos(t * Math.PI * 2.5) * Math.exp(-t * 5));

/** Pictures of one cake turning slowly, and where its top is, so candles can stand on it. */
export interface CakeSet {
  frames: CanvasImageSource[];
  /** Height divided by width of a picture. */
  ratio: number;
  /** Middle of the cake top, and one 3D unit, as parts of the picture's width. */
  top: { x: number; y: number; unit: number };
  /** Half the width of the top when a friend or a number stands there: candles then go to the sides. */
  aside?: number;
}

export const TURN = { from: -0.5, to: 0.08 };
const candleSpots = [[-0.42, -0.2], [-0.21, 0], [0, -0.26], [0.21, 0], [0.42, -0.2]] as const;

function flame(g: G, x: number, y: number, size: number, t: number): void {
  const sway = Math.sin(t * 9 + x) * 0.09 + Math.sin(t * 23 + x) * 0.05;
  const halo = g.createRadialGradient(x, y - size * 0.5, 0, x, y - size * 0.5, size * 3.4);
  halo.addColorStop(0, 'rgba(255,190,90,0.55)');
  halo.addColorStop(1, 'rgba(255,150,40,0)');
  g.fillStyle = halo;
  g.fillRect(x - size * 3.4, y - size * 4, size * 6.8, size * 6.8);
  g.save();
  g.translate(x, y);
  g.rotate(sway);
  for (const [k, colour] of [[1, '#ff8a1f'], [0.72, '#ffc744'], [0.4, '#fffbe2']] as const) {
    const [w, h] = [size * 0.36 * k, size * 1.5 * k * (1 + sway)];
    g.fillStyle = colour;
    g.beginPath();
    g.moveTo(0, -h);
    g.bezierCurveTo(w * 1.5, -h * 0.45, w, 0, 0, 0);
    g.bezierCurveTo(-w, 0, -w * 1.5, -h * 0.45, 0, -h);
    g.fill();
  }
  g.restore();
}

export interface Candles {
  /** 0 to 1: how many are burning. */
  lit: number;
  /** Seconds since they were blown out, or a negative number. */
  out: number;
}

function candles(g: G, set: CakeSet, left: number, top: number, width: number, angle: number, state: Candles, t: number): void {
  const unit = set.top.unit * width;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const s = set.aside;
  const spots: readonly (readonly [number, number])[] = s ? [[-s * 0.86, 0.05], [-s * 0.62, 0.22], [s * 0.62, 0.22], [s * 0.86, 0.05]] : candleSpots;
  const placed = spots.map(([x, z], i) => ({ i, x: x * cos + z * sin, z: z * cos - x * sin })).sort((a, b) => a.z - b.z);
  for (const c of placed) {
    const [x, y] = [left + set.top.x * width + c.x * unit, top + set.top.y * width + c.z * unit * 0.4];
    const [w, h] = [unit * 0.055, unit * 0.52];
    const wax = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    wax.addColorStop(0, '#fff8ea');
    wax.addColorStop(1, '#e9b48a');
    g.fillStyle = wax;
    g.beginPath();
    g.roundRect(x - w / 2, y - h, w, h, w * 0.3);
    g.fill();
    g.strokeStyle = '#c4303b';
    g.lineWidth = w * 0.3;
    for (let k = 0.14; k < 0.95; k += 0.2) {
      g.beginPath();
      g.moveTo(x - w / 2, y - h * k);
      g.lineTo(x + w / 2, y - h * k - w * 0.8);
      g.stroke();
    }
    g.strokeStyle = '#3a1a10';
    g.lineWidth = w * 0.16;
    g.beginPath();
    g.moveTo(x, y - h);
    g.lineTo(x, y - h - w * 0.8);
    g.stroke();
    const burning = clamp(state.lit * spots.length - c.i);
    if (burning > 0 && state.out < 0) flame(g, x, y - h - w * 0.4, unit * 0.15 * spring(burning), t);
    if (state.out >= 0 && state.out < 2.2) {
      g.strokeStyle = `rgba(235,225,220,${0.45 * (1 - state.out / 2.2)})`;
      g.lineWidth = w * (0.4 + state.out * 0.5);
      g.beginPath();
      for (let k = 0; k <= 10; k++) g.lineTo(x + Math.sin(k * 0.8 + state.out * 3 + c.i) * k * w * 0.16, y - h - w - (k / 10) * state.out * unit * 0.55);
      g.stroke();
    }
  }
}

/** `turned` goes from 0 to 1. x is the middle, y the bottom of the picture. */
export function drawCake(g: G, set: CakeSet, x: number, y: number, width: number, turned: number, state: Candles | null, t: number): void {
  const [left, top] = [x - width / 2, y - width * set.ratio];
  const at = clamp(turned) * (set.frames.length - 1);
  const alpha = g.globalAlpha;
  g.drawImage(set.frames[Math.floor(at)]!, left, top, width, width * set.ratio);
  // Mixing in the next picture makes the turn smooth.
  if (at % 1 > 0.02) {
    g.globalAlpha = alpha * (at % 1);
    g.drawImage(set.frames[Math.ceil(at)]!, left, top, width, width * set.ratio);
    g.globalAlpha = alpha;
  }
  const angle = set.frames.length > 1 ? TURN.from + (TURN.to - TURN.from) * clamp(turned) : 0;
  if (state) candles(g, set, left, top, width, angle, state, t);
}

function satin(g: G, x: number, w: number, light: string, dark: string): CanvasGradient {
  const fill = g.createLinearGradient(x, 0, x + w, 0);
  fill.addColorStop(0, dark);
  fill.addColorStop(0.35, light);
  fill.addColorStop(1, dark);
  return fill;
}

/** x is the middle, y the bottom. `open`: 0 closed, 1 the lid is gone. */
export function drawBox(g: G, x: number, y: number, size: number, open: number, wobble: number): void {
  g.save();
  g.translate(x, y);
  g.rotate(wobble);
  const [w, h] = [size, size * 0.72];
  g.fillStyle = 'rgba(0,0,0,0.35)';
  g.beginPath();
  g.ellipse(0, 4, w * 0.6, w * 0.06, 0, 0, 7);
  g.fill();
  g.fillStyle = satin(g, -w / 2, w, '#c32935', '#7f1420');
  g.beginPath();
  g.roundRect(-w / 2, -h, w, h, [4, 4, 14, 14]);
  g.fill();
  g.fillStyle = satin(g, -w * 0.08, w * 0.16, '#ffdf9a', '#d99b3f');
  g.fillRect(-w * 0.08, -h, w * 0.16, h);
  const flown = easeOut(open);
  if (flown < 1) {
    const [lw, lh] = [w * 1.12, h * 0.26];
    g.translate(flown * w * 0.75, -h - flown * w * 1.5);
    g.rotate(flown * 0.9);
    g.globalAlpha = 1 - clamp((open - 0.6) / 0.4);
    g.fillStyle = 'rgba(40,0,6,0.4)';
    g.fillRect(-w / 2, 0, w, 10 * (1 - flown));
    g.fillStyle = satin(g, -lw / 2, lw, '#db3743', '#96192a');
    g.beginPath();
    g.roundRect(-lw / 2, -lh, lw, lh, 9);
    g.fill();
    g.fillStyle = satin(g, -w * 0.08, w * 0.16, '#ffdf9a', '#d99b3f');
    g.fillRect(-w * 0.08, -lh, w * 0.16, lh);
    for (const side of [-1, 1]) {
      g.save();
      g.translate(0, -lh);
      g.scale(side, 1);
      g.fillStyle = satin(g, 0, w * 0.36, '#ffe3a6', '#cf8c30');
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(w * 0.06, -w * 0.3, w * 0.38, -w * 0.32, w * 0.34, -w * 0.11);
      g.bezierCurveTo(w * 0.31, w * 0.01, w * 0.12, 0, 0, 0);
      g.fill();
      g.fillStyle = 'rgba(120,60,10,0.4)';
      g.beginPath();
      g.ellipse(w * 0.2, -w * 0.11, w * 0.075, w * 0.045, -0.4, 0, 7);
      g.fill();
      g.restore();
    }
    g.fillStyle = '#f3be55';
    g.beginPath();
    g.ellipse(0, -lh - w * 0.02, w * 0.055, w * 0.045, 0, 0, 7);
    g.fill();
  }
  g.restore();
}

/** Bursts from a point, then keeps drifting down. */
export function confetti(g: G, x: number, y: number, age: number, colours: readonly string[], reach: number, kind: Party = 'confetti'): void {
  if (age <= 0 || age > 7 || kind === 'none') return;
  g.save();
  for (let i = 0; i < 80; i++) {
    const angle = -Math.PI / 2 + (((i * 0.618) % 1) - 0.5) * 2.5;
    const push = (0.35 + ((i * 0.7549) % 1) * 0.85) * reach * (1 - Math.exp(-age * 3));
    const px = x + Math.cos(angle) * push + Math.sin(age * 2 + i) * 16;
    const py = y + Math.sin(angle) * push + age * age * (18 + (i % 7) * 5) + age * 30;
    const turn = age * (2 + (i % 5)) + i;
    g.globalAlpha = clamp((7 - age) / 1.5);
    g.setTransform(g.getTransform().translate(px, py).rotate(turn * 40));
    g.fillStyle = colours[i % colours.length]!;
    const flip = Math.abs(Math.cos(turn));
    if (kind === 'confetti') g.fillRect(-7, -4 * flip, 14, 8 * flip + 1);
    else if (kind === 'hearts') { heartPath(g, 0, 0, 7 + (i % 4) * 2.5); g.fill(); }
    else if (kind === 'stars') { starPath(g, 0, 0, 8 + (i % 4) * 2.5); g.fill(); }
    else if (kind === 'petals') { g.beginPath(); g.ellipse(0, 0, 11, 6 * flip + 2, 0, 0, 7); g.fill(); }
    else { g.globalAlpha *= 0.6; g.beginPath(); g.arc(0, 0, 5 + (i % 5) * 3, 0, 7); g.fill(); }
    g.setTransform(g.getTransform().rotate(-turn * 40).translate(-px, -py));
  }
  g.restore();
}

/** Light pouring out of the open box. */
export function burst(g: G, x: number, y: number, size: number, strength: number, t: number): void {
  if (strength <= 0) return;
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = strength;
  g.translate(x, y);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + t * 0.25;
    const ray = g.createRadialGradient(0, 0, 0, 0, 0, size);
    ray.addColorStop(0, 'rgba(255,200,110,0.34)');
    ray.addColorStop(1, 'rgba(255,170,60,0)');
    g.fillStyle = ray;
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(0, 0, size, a, a + 0.2 + (i % 3) * 0.05);
    g.fill();
  }
  g.restore();
}
