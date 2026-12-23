import { outlineFor } from '../../config/shapes';
import { shapePath } from '../../lib/outlines';
import type { ShapeGroup } from '../../config/shapes';

/** Icing, its shaded side, sponge, filling and the little rosettes. */
export type Look = readonly [icing: string, shade: string, sponge: string, filling: string, rosette: string];

const blush: Look = ['#ffc9d1', '#e88f9f', '#a3212f', '#fff4e6', '#fff8ef'];
const vanilla: Look = ['#fff1d6', '#e3c394', '#d99a4e', '#fffaf0', '#f58ba0'];
const mint: Look = ['#d3ecc0', '#94bd7c', '#7f9e4f', '#fff7e6', '#fffaf0'];
const cocoa: Look = ['#7d4527', '#4b2413', '#5b2c19', '#f7dcb8', '#ffe9cc'];
const sky: Look = ['#c9e2fb', '#86b2de', '#f0c877', '#fff9ee', '#ffffff'];
const lilac: Look = ['#e2ccf6', '#ab87cf', '#e9b95e', '#fff6ee', '#fff8ef'];
const berry: Look = ['#ea4a5c', '#a81f33', '#7f1420', '#ffeade', '#ffdfe2'];
const mango: Look = ['#ffd98a', '#eba13a', '#e58a2d', '#fff6e2', '#fff8ea'];

/** Each family of shapes has its own colours, taking turns, so a page of them looks like a full cake counter. */
const looks: Record<ShapeGroup, readonly Look[]> = {
  Classic: [vanilla, blush, cocoa, mint, sky], Hearts: [berry, blush, lilac], Flowers: [blush, mango, lilac, mint, sky],
  Stars: [mango, sky, berry, vanilla], Animals: [vanilla, cocoa, sky, blush, mint], Party: [lilac, berry, mango, sky], Things: [sky, mint, blush, mango, cocoa],
};
/** Some things only look right in their own colour. */
const own: Record<string, Look> = {
  tree: mint, leaf: mint, frog: mint, turtle: mint, pineapple: mango, pear: mint, apple: berry, pumpkin: mango, crown: mango, trophy: mango, ring: mango, bell: mango, fox: mango, chick: mango,
  pig: blush, piglet: blush, dog: cocoa, bear: cocoa, teddy: cocoa, whale: sky, elephant: lilac, snowman: vanilla, balloon: berry, flame: berry, rocket: berry, mushroom: berry, guitar: cocoa,
};
export const lookFor = (group: ShapeGroup, i: number, id: string): Look => own[id] ?? looks[group][i % looks[group].length]!;

const HIGH = 17;
const TILT = 0.8;
interface Drawn { path: string; dots: [number, number][]; foot: number }
const drawn = new Map<string, Drawn>();

/** The outline seen from above, and where the rosettes sit. Worked out once per shape. */
function draw(id: string): Drawn {
  let d = drawn.get(id);
  if (!d) {
    const outline = outlineFor(id, 1);
    const spots = Array.from({ length: 160 }, (_, i) => (i / 160) * Math.PI * 2).map((a): [number, number] => {
      const r = outline(a) * 34 - 4;
      return [50 + Math.cos(a) * r, (50 + Math.sin(a) * r) * TILT];
    });
    const dots: [number, number][] = [];
    for (const p of spots) if (dots.every((q) => Math.hypot(p[0] - q[0], (p[1] - q[1]) / TILT) > 6.4)) dots.push(p);
    dots.sort((a, b) => a[1] - b[1]);
    drawn.set(id, (d = { path: shapePath(outline), dots, foot: Math.max(...spots.map((p) => p[1])) + 3 }));
  }
  return d;
}

/** A small iced cake in this shape, seen a little from above: two sponges, cream between them, rosettes round the top. */
export function MiniCake({ shape, look, tall = 1 }: { shape: string; look: Look; tall?: number }) {
  const { path, dots, foot } = draw(shape);
  const [icing, shade, sponge, filling, rosette] = look;
  const high = HIGH * tall;
  const steps = Math.round(high / 1.7);
  // The slices of the cake, from the plate up.
  const colour = (k: number) => (k > 0.66 ? shade : k > 0.58 ? filling : k > 0.36 ? sponge : k > 0.26 ? filling : sponge);
  return (
    <svg viewBox={`3 ${Math.min(6, 40 - (foot - 40) - high * 0.4 - 8).toFixed(1)} 94 ${90 + high * 0.2}`} aria-hidden="true">
      <ellipse cx="50" cy={41 + high * 0.6} rx="46" ry="30" fill="#00000026" />
      <ellipse cx="50" cy={39 + high * 0.6} rx="45" ry="29" fill="#e9b765" />
      <ellipse cx="50" cy={37.8 + high * 0.6} rx="44" ry="28" fill="#fffaf1" />
      {Array.from({ length: steps }, (_, i) => (
        <path key={i} d={path} transform={`translate(0 ${(high * (0.6 - i / steps)).toFixed(1)}) scale(1 ${TILT})`} fill={colour(i / steps)} />
      ))}
      <path d={path} transform={`translate(0 ${(-high * 0.4).toFixed(1)}) scale(1 ${TILT})`} fill={icing} stroke="#ffffff88" stroke-width="1" />
      <g transform={`translate(0 ${(-high * 0.4).toFixed(1)})`}>
        <ellipse cx="42" cy={foot * 0.42} rx="16" ry="6" fill="#ffffff" opacity="0.28" />
        {dots.map(([x, y]) => (
          <g key={`${x}`}>
            <ellipse cx={x} cy={y + 0.6} rx="3.2" ry="2.7" fill={shade} />
            <ellipse cx={x} cy={y - 0.5} rx="2.9" ry="2.5" fill={rosette} />
            <ellipse cx={x - 0.3} cy={y - 1.6} rx="1.4" ry="1.2" fill="#fff" />
          </g>
        ))}
      </g>
    </svg>
  );
}

/** A cake that fits the day, for the first step. */
const days: Record<string, readonly [shape: string, look: Look]> = {
  birthday: ['round', blush], valentine: ['heart', berry], anniversary: ['heart', blush], wedding: ['scallop20', ['#fffaf0', '#e6d6bf', '#e9b765', '#fffdf8', '#f6dfa8']], engagement: ['gem', sky],
  baby: ['bear', sky], graduation: ['square', cocoa], congrats: ['star5', mango], avurudu: ['flower12', mango], vesak: ['lotus8', lilac], christmas: ['snowflake', mint], newyear: ['star12', cocoa],
  eid: ['star8', mint], deepavali: ['lotus5', mango], mother: ['flower6', blush], father: ['shield', cocoa], thanks: ['flower5', lilac], getwell: ['cloud', sky],
};
export function DayCake({ day }: { day: string }) {
  const [shape, look] = days[day] ?? ['round', vanilla];
  return <MiniCake shape={shape} look={look} />;
}
