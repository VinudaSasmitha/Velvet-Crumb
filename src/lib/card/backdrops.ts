import type { Template } from '../../config/cards';
import { props } from './props';

type G = CanvasRenderingContext2D;

/** Soft, out-of-focus lights drifting slowly. */
function bokeh(g: G, W: number, H: number, colour: string, t: number, rising: boolean): void {
  g.save();
  for (let i = 0; i < 26; i++) {
    const r = 6 + ((i * 0.5698) % 1) * 44;
    const drift = (((i * 0.618) % 1) + t * (0.008 + (i % 5) * 0.003)) % 1;
    const x = ((i * 0.7549) % 1) * W + Math.sin(t * 0.5 + i) * 14;
    const y = (rising ? 1 - drift : drift) * (H + 120) - 60;
    g.globalAlpha = (0.07 + 0.09 * Math.abs(Math.sin(t * 0.7 + i * 1.7))) * (r < 16 ? 3.2 : 1);
    g.fillStyle = colour;
    g.beginPath();
    g.arc(x, y, r < 16 ? r * 0.35 : r, 0, 7);
    g.fill();
  }
  g.restore();
}

/** The room behind the cake. `lights`: 1 normal, 0 a dark room. */
export function backdrop(g: G, W: number, H: number, x: Template, t: number, lights = 1): void {
  const back = g.createRadialGradient(W / 2, H * 0.55, 20, W / 2, H * 0.52, H * 0.74);
  back.addColorStop(0, x.from);
  back.addColorStop(1, x.to);
  g.fillStyle = back;
  g.fillRect(0, 0, W, H);
  if (!x.props.includes('sun')) bokeh(g, W, H, x.spark, t, true);
  for (const prop of x.props) {
    g.save();
    props[prop](g, W, H, x, t);
    g.restore();
  }
  if (lights < 1) {
    g.fillStyle = `rgba(12,6,10,${0.78 * (1 - lights)})`;
    g.fillRect(0, 0, W, H);
  }
}
