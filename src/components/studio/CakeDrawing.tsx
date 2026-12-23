import { fillings, find, sponges, toppings, type Design } from '../../config/options';
import { outlineFor } from '../../config/shapes';
import { isDark } from '../../lib/colour';
import { shapePath } from '../../lib/outlines';

const spotColours: Record<string, string> = { Chocolate: '#4a2414', Fruit: '#d21f33', Sweets: '#f58fb0', Nuts: '#d9a862', Decoration: '#f6b9c4' };

/** A flat drawing of the cake for phones that cannot show 3D. It follows every choice. */
export function CakeDrawing({ design, inside }: { design: Design; inside: boolean }) {
  const bands = design.layers.flatMap((l, i) => [
    { colour: l.colour || find(sponges, l.sponge).colour, part: `layer-${i}` },
    ...(i < design.fillings.length ? [{ colour: find(fillings, design.fillings[i]!).colour, part: `filling-${i}` }] : []),
  ]);
  const count = design.build === 'three' ? 3 : design.build === 'two' ? 2 : 1;
  const high = design.build === 'tall' ? 0.9 : 0.62;
  const path = shapePath(outlineFor(design.shape, 1));
  const picked = toppings.filter((t) => design.toppings.includes(t.id) && t.id !== 'drip');
  const drip = design.toppings.includes('drip');
  const tiers = Array.from({ length: count }, (_, i) => ({ size: [2.3, 1.5, 0.95][i]!, base: 205 - i * 48, deep: (count > 1 ? 46 : 100 * high) }));
  const top = tiers.at(-1)!;
  // The cake seen from above and in front: the same shape, squashed, stacked from the base up.
  const face = (y: number, size: number, fill: string, part: string) => <path data-part={part} d={path} fill={fill} transform={`translate(${150 - 50 * size} ${y - 25 * size}) scale(${size} ${size * 0.5})`} />;
  const open = design.finish === 'open';
  const surface = drip ? design.trim : open ? bands.at(-1)!.colour : design.colour;
  return (
    <svg viewBox="0 0 300 260" role="img" aria-label="A drawing of your cake">
      <ellipse cx="150" cy="212" rx="128" ry="34" fill="#fff0dc" data-part="stand" />
      {tiers.map(({ size, base, deep }) => (
        <g key={base}>
          {Array.from({ length: Math.ceil(deep / 2) }, (_, i) => {
            const band = bands[Math.floor((i / Math.ceil(deep / 2)) * bands.length)]!;
            const icing = drip && i * 2 > deep - 14 ? design.trim : design.finish === 'ombre' && i * 2 < deep * 0.45 ? design.trim : design.colour;
            const bare = inside || (open && icing === design.colour);
            return face(base - i * 2, size, bare ? band.colour : icing, bare ? band.part : 'side');
          })}
          <g style={{ filter: 'brightness(1.07)' }}>{face(base - deep, size, surface, 'top')}</g>
        </g>
      ))}
      {picked.length > 0 && Array.from({ length: 11 }, (_, i) => {
        const a = Math.PI + (i / 10) * Math.PI;
        const r = outlineFor(design.shape, 1)(a) * 34 * 0.78 * top.size;
        return <circle key={i} data-part="toppings" cx={150 + Math.cos(a) * r} cy={top.base - top.deep + Math.sin(a) * r * 0.5 - 4} r="7" fill={spotColours[picked[i % picked.length]!.group]} stroke="#fff6e8" stroke-width="1.2" />;
      })}
      {design.age && <text data-part="figure" x="150" y={top.base - top.deep - 12} text-anchor="middle" font-size="40" font-weight="700" fill="#f0b33e" stroke="#fff8ea" stroke-width="1.5">{design.age}</text>}
      {design.writing && !inside && <text data-part="writing" x="150" y={top.base - top.deep + 14} text-anchor="middle" font-size="18" fill={isDark(surface) ? '#fff1d8' : '#7a1b2a'}>{design.writing}</text>}
    </svg>
  );
}
