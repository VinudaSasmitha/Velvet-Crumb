import type { Prop, Template } from '../../config/cards';
import { easeOut } from './pieces';

type G = CanvasRenderingContext2D;
type Draw = (g: G, W: number, H: number, x: Template, t: number) => void;
const spread = (i: number, k = 0.7549) => (i * k) % 1;

export function heartPath(g: G, x: number, y: number, r: number): void {
  g.beginPath();
  g.moveTo(x, y + r * 0.95);
  g.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.8, y - r * 1.15, x, y - r * 0.35);
  g.bezierCurveTo(x + r * 0.8, y - r * 1.15, x + r * 1.5, y - r * 0.1, x, y + r * 0.95);
}
export function starPath(g: G, x: number, y: number, r: number, points = 5): void {
  g.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    const k = i % 2 ? r * 0.45 : r;
    g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
  }
  g.closePath();
}
const glow = (g: G, x: number, y: number, r: number, colour: string, strength: number) => {
  const c = g.createRadialGradient(x, y, 0, x, y, r);
  const hex = Math.round(Math.min(1, strength) * 255).toString(16).padStart(2, '0');
  c.addColorStop(0, `${colour}${hex}`);
  c.addColorStop(1, `${colour}00`);
  g.fillStyle = c;
  g.fillRect(x - r, y - r, r * 2, r * 2);
};

const bulbs: Draw = (g, W, _H, _x, t) => {
  g.strokeStyle = 'rgba(20,8,8,0.8)';
  g.lineWidth = 3;
  const at = (k: number) => [k * W, 66 + 70 * (1 - (2 * ((k * 2) % 1) - 1) ** 2)] as const;
  g.beginPath();
  for (let k = 0; k <= 1.0001; k += 0.02) g.lineTo(...at(Math.min(k, 0.9999)));
  g.stroke();
  for (let i = 0; i < 12; i++) {
    const [x, y] = at((i + 0.5) / 12);
    glow(g, x, y + 13, 52, '#ffc468', 0.45 + 0.15 * Math.sin(t * 2.2 + i * 2.1));
    g.fillStyle = '#fff4d2';
    g.beginPath(); g.arc(x, y + 13, 8, 0, 7); g.fill();
  }
};

const awning: Draw = (g, W, _H, _x, t) => {
  const w = W / 8;
  const drop = 140 * easeOut(t / 0.8);
  g.shadowColor = 'rgba(80,20,10,0.35)';
  g.shadowBlur = 26;
  g.shadowOffsetY = 12;
  for (let i = 0; i < 8; i++) {
    const fill = g.createLinearGradient(0, 0, 0, drop + w / 2);
    fill.addColorStop(0, i % 2 ? '#e9d2b4' : '#8d1722');
    fill.addColorStop(1, i % 2 ? '#fff6e6' : '#d23340');
    g.fillStyle = fill;
    g.beginPath();
    g.moveTo(i * w, -30);
    g.lineTo(i * w, drop);
    g.arc(i * w + w / 2, drop, w / 2, Math.PI, 0, true);
    g.lineTo(i * w + w, -30);
    g.fill();
  }
};

const bunting: Draw = (g, W, _H, x, t) => {
  g.translate(0, -90 + 90 * easeOut(t / 0.9));
  for (let i = 0; i < 9; i++) {
    const px = (i + 0.5) * (W / 9);
    g.save();
    g.translate(px, 40 + 62 * (1 - ((px / W) * 2 - 1) ** 2));
    g.rotate(Math.sin(t * 1.6 + i) * 0.07 + (px / W - 0.5) * -0.35);
    g.fillStyle = x.colours[i % x.colours.length]!;
    g.beginPath(); g.moveTo(-31, 0); g.lineTo(31, 0); g.lineTo(0, 62); g.fill();
    g.restore();
  }
};

const stars: Draw = (g, W, H, _x, t) => {
  g.fillStyle = '#fff3d6';
  for (let i = 0; i < 60; i++) {
    g.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(t * 1.1 + i * 2.3));
    g.beginPath(); g.arc(spread(i) * W, spread(i, 0.5698) * H * 0.62, 1 + (i % 3) * 0.7, 0, 7); g.fill();
  }
};

const hearts: Draw = (g, W, H, x, t) => {
  for (let i = 0; i < 22; i++) {
    const up = (spread(i, 0.618) + t * (0.03 + (i % 5) * 0.008)) % 1;
    const r = 10 + (i % 6) * 6;
    g.globalAlpha = 0.18 + (i % 4) * 0.12;
    g.fillStyle = x.colours[i % x.colours.length]!;
    heartPath(g, spread(i) * W + Math.sin(t + i) * 18, (1 - up) * (H + 120) - 60, r);
    g.fill();
  }
};

const balloons: Draw = (g, W, H, x, t) => {
  for (let i = 0; i < 9; i++) {
    const side = i % 2 ? 1 : 0;
    const px = side * W + (side ? -1 : 1) * (14 + (i % 3) * 30) + Math.sin(t * 0.9 + i * 2) * 9;
    const y = H * (0.26 + spread(i, 0.618) * 0.4) - 60 * easeOut(t / 2) + Math.sin(t * 1.2 + i) * 10 + 60;
    const r = 34 + (i % 3) * 8;
    const colour = x.colours[i % x.colours.length]!;
    g.strokeStyle = 'rgba(80,40,40,0.35)';
    g.lineWidth = 2;
    g.beginPath(); g.moveTo(px, y + r * 1.2); g.bezierCurveTo(px + 16, y + r * 2, px - 16, y + r * 2.8, px + 4, y + r * 3.7); g.stroke();
    const shine = g.createRadialGradient(px - r * 0.35, y - r * 0.45, 2, px, y, r * 1.25);
    shine.addColorStop(0, '#ffffff'); shine.addColorStop(0.28, colour); shine.addColorStop(1, colour);
    g.globalAlpha = 0.92;
    g.fillStyle = shine;
    g.beginPath(); g.ellipse(px, y, r, r * 1.18, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(px - 7, y + r * 1.3); g.lineTo(px + 7, y + r * 1.3); g.lineTo(px, y + r * 1.12); g.fill();
    g.globalAlpha = 1;
  }
};

const lanterns: Draw = (g, W, _H, x, t) => {
  const tints = ['#ffcf5c', '#ff8a5c', '#ffffff', '#8fd3ff', '#ff9fc0'];
  for (let i = 0; i < 5; i++) {
    const [px, y, r] = [W * (0.1 + i * 0.2), 78 + (i % 2) * 46, 40 - (i % 2) * 7];
    g.save();
    g.translate(px, 0);
    g.rotate(Math.sin(t * 1.1 + i) * 0.035);
    g.strokeStyle = x.spark; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, -20); g.lineTo(0, y - r); g.stroke();
    glow(g, 0, y, r * 2.4, tints[i]!, 0.45 + 0.1 * Math.sin(t * 2.4 + i));
    g.fillStyle = tints[i]!;
    g.beginPath();
    [[0, -1.1], [0.62, -0.7], [0.95, 0], [0.62, 0.7], [0, 1.1], [-0.62, 0.7], [-0.95, 0], [-0.62, -0.7]].forEach(([a, b]) => g.lineTo(a! * r, y + b! * r));
    g.fill();
    g.strokeStyle = 'rgba(120,50,20,0.55)';
    g.beginPath();
    for (const k of [-0.62, 0, 0.62]) { g.moveTo(0, y - r * 1.1); g.lineTo(k * r, y - r * 0.7); g.lineTo(k * r * 1.4, y); g.lineTo(k * r, y + r * 0.7); g.lineTo(0, y + r * 1.1); }
    g.moveTo(-r * 0.95, y); g.lineTo(r * 0.95, y);
    g.stroke();
    g.strokeStyle = tints[i]!; g.lineWidth = 4;
    for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(k * 9, y + r * 1.05); g.quadraticCurveTo(k * 9 + Math.sin(t * 2 + i + k) * 7, y + r * 1.6, k * 11, y + r * 2.1); g.stroke(); }
    g.restore();
  }
};

const falling = (shape: 'snow' | 'petal'): Draw => (g, W, H, x, t) => {
  for (let i = 0; i < (shape === 'snow' ? 70 : 26); i++) {
    const down = (spread(i, 0.618) + t * (0.05 + (i % 5) * 0.012)) % 1;
    const [px, y] = [spread(i) * W + Math.sin(t * 0.8 + i) * 26, down * (H + 60) - 30];
    if (shape === 'snow') {
      g.globalAlpha = 0.45 + (i % 4) * 0.14; g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(px, y, 2 + (i % 4) * 1.7, 0, 7); g.fill();
    } else {
      g.globalAlpha = 0.75; g.fillStyle = x.colours[i % x.colours.length]!;
      g.beginPath(); g.ellipse(px, y, 13, 6 + 4 * Math.sin(t * 2 + i), t + i, 0, 7); g.fill();
    }
  }
};

const fireworks: Draw = (g, W, H, x, t) => {
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) {
    const age = (t + i * 0.55) % 3.2;
    if (age > 1.7) continue;
    const [px, y] = [W * (0.12 + spread(i, 0.618) * 0.76), H * (0.07 + spread(i, 0.37) * 0.22)];
    g.fillStyle = x.colours[i % x.colours.length]!;
    g.globalAlpha = Math.max(0, 1 - age / 1.7);
    for (let k = 0; k < 44; k++) {
      const a = (k / 22) * Math.PI * 2;
      const r = (k < 22 ? 122 : 72) * (1 - Math.exp(-age * 3));
      g.beginPath(); g.arc(px + Math.cos(a) * r, y + Math.sin(a) * r + age * age * 16, 3.6 - age, 0, 7); g.fill();
    }
  }
};

const moon: Draw = (g, W, _H, x) => {
  glow(g, W - 130, 150, 170, x.spark, 0.3);
  g.fillStyle = x.spark;
  g.beginPath(); g.arc(W - 130, 150, 52, 0.4, Math.PI * 2 - 0.9); g.arc(W - 112, 138, 43, Math.PI * 2 - 1.1, 0.55, true); g.fill();
};

/** A row of little clay lamps along the bottom. */
const lamps: Draw = (g, W, H, _x, t) => {
  for (let i = 0; i < 7; i++) {
    const [px, y] = [(i + 0.5) * (W / 7), H - 54 - (i % 2) * 14];
    const flick = 1 + 0.12 * Math.sin(t * 9 + i * 2);
    glow(g, px, y - 26, 74, '#ffb03a', 0.55 * flick);
    g.fillStyle = '#8a3b1c';
    g.beginPath(); g.moveTo(px - 34, y - 6); g.quadraticCurveTo(px, y + 36, px + 34, y - 6); g.quadraticCurveTo(px, y + 6, px - 34, y - 6); g.fill();
    g.fillStyle = '#ffe9a0';
    g.beginPath(); g.moveTo(px, y - 42 * flick); g.quadraticCurveTo(px + 13, y - 12, px, y - 4); g.quadraticCurveTo(px - 13, y - 12, px, y - 42 * flick); g.fill();
  }
};

const clouds: Draw = (g, W, H, _x, t) => {
  g.fillStyle = '#ffffff';
  for (let i = 0; i < 7; i++) {
    const px = ((spread(i, 0.618) * W * 1.4 + t * (8 + i * 2)) % (W * 1.4)) - W * 0.2;
    const [y, r] = [H * (0.04 + spread(i, 0.7549) * 0.72), 26 + (i % 3) * 10];
    g.globalAlpha = 0.62;
    g.beginPath();
    for (const [a, b, k] of [[-1.3, 0.2, 0.75], [-0.3, -0.35, 1.05], [0.8, -0.05, 0.85], [1.6, 0.3, 0.6]] as const) { g.moveTo(px + a * r + k * r, y + b * r); g.arc(px + a * r, y + b * r, k * r, 0, 7); }
    g.fill();
  }
};

const sun: Draw = (g, W, H, x, t) => {
  g.translate(W / 2, H * 0.5);
  g.rotate(t * 0.05);
  g.fillStyle = '#ffffff';
  g.globalAlpha = 0.16;
  for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.beginPath(); g.moveTo(0, 0); g.lineTo(-70, -H); g.lineTo(70, -H); g.fill(); }
  glow(g, 0, 0, 420, x.colours[0]!, 0.7);
};

const sparkle: Draw = (g, W, H, x, t) => {
  g.fillStyle = x.spark;
  for (let i = 0; i < 34; i++) {
    const on = Math.max(0, Math.sin(t * 1.6 + i * 1.9));
    g.globalAlpha = on * 0.85;
    starPath(g, spread(i) * W, spread(i, 0.5698) * H, 5 + on * 11, 4);
    g.fill();
  }
};

const tree: Draw = (g, W, H, x, t) => {
  for (const [px, k] of [[W * 0.07, 1], [W * 0.95, 1.2]] as const) {
    for (let r = 0; r < 4; r++) {
      const [w, y] = [(46 + r * 24) * k, H - 390 * k + r * 82 * k];
      g.fillStyle = ['#2f8a53', '#28794a', '#216940', '#1a5735'][r]!;
      g.beginPath(); g.moveTo(px, y - 76 * k); g.lineTo(px + w, y + 48 * k); g.quadraticCurveTo(px, y + 74 * k, px - w, y + 48 * k); g.fill();
      for (let b = -1; b <= 1; b++) glow(g, px + b * w * 0.6, y + 42 * k, 16, x.colours[(r + b + 3) % 3]!, 0.6 + 0.4 * Math.sin(t * 3 + r + b * 2));
    }
    g.fillStyle = '#ffd76a'; starPath(g, px, H - 480 * k, 20); g.fill();
  }
};

export const props: Record<Prop, Draw> = { bulbs, awning, bunting, stars, hearts, balloons, lanterns, snow: falling('snow'), petals: falling('petal'), fireworks, moon, lamps, clouds, sun, sparkle, tree };
