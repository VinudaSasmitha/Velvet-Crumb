import { type BufferGeometry, Color } from 'three';
import type { Finish } from '../../config/options';

/** Colours the icing itself: a fade from top to bottom, or stripes round the side. */
export function pattern(g: BufferGeometry, finish: Finish, accent: string, bottom: number, top: number): BufferGeometry {
  if (finish !== 'ombre' && finish !== 'stripes') return g;
  const [colour, place] = [g.getAttribute('color'), g.getAttribute('position')];
  const second = new Color(accent);
  const mix = new Color();
  // skin() draws 24 triangles for every step round the cake; four steps make one stripe.
  const stripe = 24 * 3 * 4;
  for (let i = 0; i < colour.count; i++) {
    const up = (place.getY(i) - bottom) / (top - bottom);
    let strength = finish === 'ombre' ? 1 - Math.min(1, Math.max(0, (up - 0.05) / 0.85)) : 0;
    if (finish === 'stripes' && Math.floor(i / stripe) % 2) {
      const first = i - (i % 3);
      const highest = Math.max(place.getY(first), place.getY(first + 1), place.getY(first + 2));
      const lowest = Math.min(place.getY(first), place.getY(first + 1), place.getY(first + 2));
      strength = lowest < top - 0.06 && highest > bottom + 0.01 ? 1 : 0;
    }
    if (!strength) continue;
    mix.fromBufferAttribute(colour, i).lerp(second, strength);
    colour.setXYZ(i, mix.r, mix.g, mix.b);
  }
  return g;
}
