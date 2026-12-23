import type { Frame } from '../../config/cards';
import { heartPath } from './props';

type G = CanvasRenderingContext2D;

/** Even spots all the way round, `inset` from the edge. */
function round(W: number, H: number, inset: number, gap: number): [number, number][] {
  const [w, h] = [W - inset * 2, H - inset * 2];
  const [nx, ny] = [Math.round(w / gap), Math.round(h / gap)];
  const spots: [number, number][] = [];
  for (let i = 0; i < nx; i++) spots.push([inset + (i / nx) * w, inset], [W - inset - (i / nx) * w, H - inset]);
  for (let i = 0; i < ny; i++) spots.push([W - inset, inset + (i / ny) * h], [inset, H - inset - (i / ny) * h]);
  return spots;
}
const line = (g: G, W: number, H: number, inset: number, width: number, r = 26) => {
  g.lineWidth = width;
  g.beginPath(); g.roundRect(inset, inset, W - inset * 2, H - inset * 2, r); g.stroke();
};

/** The border of the card, in the customer's own colour. */
export function border(g: G, W: number, H: number, frame: Frame, colour: string, t: number): void {
  if (frame === 'none') return;
  g.save();
  g.strokeStyle = g.fillStyle = colour;
  const dot = (x: number, y: number, r: number) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  if (frame === 'gold') {
    const shine = g.createLinearGradient(0, 0, W, H);
    const k = (t * 0.12) % 1;
    shine.addColorStop(0, colour); shine.addColorStop(Math.min(0.98, k + 0.01), '#ffffff'); shine.addColorStop(Math.min(1, k + 0.12), colour);
    g.strokeStyle = shine;
    line(g, W, H, 22, 6);
  }
  if (frame === 'double') { line(g, W, H, 18, 7); line(g, W, H, 33, 2.5, 16); }
  if (frame === 'scallops') { g.lineWidth = 16; g.strokeRect(0, 0, W, H); round(W, H, 8, 44).forEach(([x, y]) => dot(x, y, 23)); }
  if (frame === 'candy') {
    g.lineWidth = 26; g.strokeStyle = '#ffffff'; g.strokeRect(13, 13, W - 26, H - 26);
    g.strokeStyle = colour; g.setLineDash([30, 30]); g.lineDashOffset = -t * 14; g.strokeRect(13, 13, W - 26, H - 26);
  }
  if (frame === 'hearts') round(W, H, 28, 52).forEach(([x, y], i) => { heartPath(g, x, y, 13 + 2.5 * Math.sin(t * 3 + i)); g.fill(); });
  if (frame === 'dots') round(W, H, 24, 30).forEach(([x, y]) => { g.fillStyle = colour; dot(x, y, 9); g.fillStyle = 'rgba(255,255,255,0.75)'; dot(x - 3, y - 3, 3); });
  if (frame === 'lace') {
    line(g, W, H, 30, 3, 8);
    round(W, H, 14, 36).forEach(([x, y]) => { g.lineWidth = 3; g.beginPath(); g.arc(x, y, 15, 0, 7); g.stroke(); dot(x, y, 4.5); });
  }
  if (frame === 'flowers') {
    line(g, W, H, 26, 3);
    const petal = (x: number, y: number, r: number) => { g.fillStyle = colour; for (let k = 0; k < 5; k++) dot(x + Math.cos(k * 1.257 + t * 0.2) * r, y + Math.sin(k * 1.257 + t * 0.2) * r, r * 0.72); g.fillStyle = '#ffe9a8'; dot(x, y, r * 0.55); };
    for (const [x, y] of [[26, 26], [W - 26, 26], [26, H - 26], [W - 26, H - 26]] as const) {
      const [sx, sy] = [x < W / 2 ? 1 : -1, y < H / 2 ? 1 : -1];
      g.fillStyle = '#7da36a';
      for (const [a, b, turn] of [[118, 6, 0.2], [6, 118, 1.4], [58, 36, 0.8]] as const) { g.beginPath(); g.ellipse(x + a * sx, y + b * sy, 21, 8, turn * sx * sy, 0, 7); g.fill(); }
      petal(x + 14 * sx, y + 14 * sy, 24); petal(x + 80 * sx, y + 10 * sy, 15); petal(x + 10 * sx, y + 80 * sy, 15);
    }
  }
  if (frame === 'ribbon') {
    line(g, W, H, 20, 4, 6);
    g.lineWidth = 34;
    for (const [x, y, sx, sy] of [[0, 0, 1, 1], [W, H, -1, -1]] as const) { g.beginPath(); g.moveTo(x - 30 * sx, y + 150 * sy); g.lineTo(x + 150 * sx, y - 30 * sy); g.stroke(); }
    for (const [x, y] of [[62, 62], [W - 62, H - 62]] as const) { for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * 24, y - s * 24, 31, 15, -Math.PI / 4, 0, 7); g.fill(); } g.fillStyle = 'rgba(255,255,255,0.55)'; dot(x, y, 10); g.fillStyle = colour; }
  }
  g.restore();
}
