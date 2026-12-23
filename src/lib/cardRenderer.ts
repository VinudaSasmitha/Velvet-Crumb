import type { Template } from '../config/cards';
import { backdrop } from './card/backdrops';
import { border } from './card/borders';
import { burst, clamp, confetti, drawBox, drawCake, easeOut, spring, type CakeSet } from './card/pieces';

export type { Template };
export const CARD = { width: 720, height: 1280, seconds: 9 };

export interface CardData {
  name: string;
  /** Small line above the name, like "Happy Birthday". */
  title: string;
  greeting: string;
  cake: CakeSet;
  /** Candles suit a birthday, not a wedding. */
  candles: boolean;
  /** Rows of 1 and 0, made when the site is built. */
  qr: string[];
  address: string;
}

type G = CanvasRenderingContext2D;
const sans = '"DM Sans", "Noto Sans Sinhala", "Noto Sans Tamil", sans-serif';
const { width: W, height: H } = CARD;

function wrap(g: G, text: string, width: number): string[] {
  const rows: string[] = [];
  let row = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const longer = row ? `${row} ${word}` : word;
    if (row && g.measureText(longer).width > width) { rows.push(row); row = word; } else row = longer;
  }
  return row ? [...rows, row] : rows;
}

/** The name appears as if it is being piped, with a bright tip leading the way. */
function pipedName(g: G, template: Template, text: string, y: number, t: number): void {
  if (t <= 0) return;
  let size = 124;
  do g.font = `${(size -= 2)}px Parisienne, ${sans}`;
  while (g.measureText(text).width > W - 110 && size > 34);
  const wide = g.measureText(text).width + 40;
  const left = (W - wide) / 2;
  const edge = left + wide * easeOut(t / 1.5);
  g.save();
  g.beginPath();
  g.rect(0, y - size, edge, size * 2);
  g.clip();
  g.fillStyle = 'rgba(0,0,0,0.22)';
  g.fillText(text, W / 2 + 2, y + 5);
  g.fillStyle = template.ink;
  g.fillText(text, W / 2, y);
  g.restore();
  if (t < 1.4) {
    const glow = g.createRadialGradient(edge, y, 0, edge, y, 46);
    glow.addColorStop(0, 'rgba(255,240,200,0.95)');
    glow.addColorStop(1, 'rgba(255,190,90,0)');
    g.fillStyle = glow;
    g.fillRect(edge - 46, y - 46, 92, 92);
  }
}

function watermark(g: G, template: Template, data: CardData, show: number): void {
  if (show <= 0) return;
  g.globalAlpha = show;
  const cell = Math.floor(112 / (data.qr.length + 4));
  const box = cell * (data.qr.length + 4);
  const [x, y] = [W - 60 - box, 1104 - box];
  g.fillStyle = '#ffffff';
  g.fillRect(x, y, box, box);
  g.fillStyle = '#1b0f12';
  data.qr.forEach((row, r) => [...row].forEach((c, k) => c === '1' && g.fillRect(x + (k + 2) * cell, y + (r + 2) * cell, cell, cell)));
  g.fillStyle = template.ink;
  g.textAlign = 'left';
  g.font = `400 23px ${sans}`;
  g.fillText('Crafted with ❤️ at Velvet & Crumb', 60, 1104 - box / 2 - 14);
  g.font = `400 18px ${sans}`;
  g.fillText(data.address, 60, 1104 - box / 2 + 20, W - 180 - box);
  g.globalAlpha = 1;
}

/** Draws one moment of the film. The same `t` always gives the same picture. */
export function drawFrame(g: G, template: Template, data: CardData, t: number): void {
  const OPEN = 1.5;
  g.globalAlpha = 1;
  backdrop(g, W, H, template, t);

  const rise = t - OPEN - 0.05;
  burst(g, W / 2, 800, 620, clamp(rise / 0.3) * (1 - 0.75 * clamp((rise - 0.6) / 1.4)), t);
  if (rise > 0) {
    const grow = 0.35 + 0.65 * spring(rise / 1.2);
    const push = 1 + 0.045 * clamp(rise / 7);
    const y = 838 + 120 * (1 - easeOut(rise / 0.6));
    const lit = data.candles ? { lit: clamp((t - 3.7) / 1), out: -1 } : null;
    drawCake(g, data.cake, W / 2, y, 640 * grow * push, easeOut(rise / 6.5), lit, t);
  }
  const drop = easeOut((t - OPEN - 0.25) / 0.7);
  if (drop < 1) {
    const shiver = Math.sin(t * 34) * 0.035 * (clamp((t - 0.35) / 0.2) * (1 - clamp((t - 0.7) / 0.15)) + clamp((t - 1) / 0.2) * (1 - clamp((t - OPEN) / 0.1)));
    g.globalAlpha = 1 - drop;
    drawBox(g, W / 2, 860 - 60 * (1 - spring(t / 0.6)) + drop * 420, 330, (t - OPEN) / 0.7, shiver);
    g.globalAlpha = 1;
  }
  confetti(g, W / 2, 700, t - OPEN, template.colours, 640, template.party);
  border(g, W, H, template.frame, template.spark, t);

  g.textAlign = 'center';
  g.textBaseline = 'middle';
  // Stories cover the top and bottom of the screen, so words stay between 14% and 86%.
  const title = easeOut((t - 2.3) / 0.6);
  g.globalAlpha = title;
  g.fillStyle = template.ink;
  g.font = `40px "Berkshire Swash", ${sans}`;
  g.fillText(data.title, W / 2, 206 + (1 - title) * 18);
  g.globalAlpha = 1;
  pipedName(g, template, data.name || 'For you', 298, t - 2.5);

  g.font = `400 38px ${sans}`;
  g.fillStyle = template.ink;
  let shown = 0;
  wrap(g, data.greeting, W - 120).slice(0, 4).forEach((row, r) => {
    const words = row.split(' ');
    let x = (W - g.measureText(row).width) / 2;
    g.textAlign = 'left';
    for (const word of words) {
      const show = easeOut((t - 4.5 - shown++ * 0.09) / 0.45);
      g.globalAlpha = show;
      g.fillText(word, x, 872 + r * 46 + (1 - show) * 16);
      x += g.measureText(`${word} `).width;
    }
  });
  watermark(g, template, data, easeOut((t - 5.6) / 0.6));
}
