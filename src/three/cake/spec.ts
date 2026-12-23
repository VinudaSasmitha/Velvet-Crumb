import type { SignatureCake } from '../../config/cakes';
import { fillings, find, hands, sizes, sponges, type Border, type Character, type Design, type Finish, type Shape, type Topping } from '../../config/options';
import { isDark } from '../../lib/colour';

/** Everything the 3D baker needs to know. Both the studio and the signature cakes become one of these. */
export interface CakeSpec {
  shape: Shape;
  tiers: 1 | 2 | 3;
  /** 1 is a one-kilogram cake. */
  width: number;
  height: number;
  icing: string | null;
  finish: Finish;
  border: Border;
  /** Drip, pattern and border colour. */
  accent: string;
  layers: { colour: string; thick: number }[];
  decorations: Topping[];
  character: Character;
  age: string;
  writing: string;
  /** The font of the words. */
  hand: string;
  ink: string;
}

const SPONGE = 1;
const FILLING = 0.36;

export function specFromDesign(d: Design): CakeSpec {
  const kg = find(sizes, d.size).kg;
  const tiers = d.build === 'three' ? 3 : d.build === 'two' ? 2 : 1;
  // With a drip, the writing sits on the drip's colour.
  const under = d.toppings.includes('drip') ? d.trim : d.colour;
  return {
    shape: d.shape,
    tiers,
    width: 0.86 + kg * 0.065,
    height: (0.62 + kg * 0.035) * (d.build === 'tall' ? 1.45 : 1),
    icing: d.finish === 'open' ? null : d.colour,
    finish: d.finish,
    border: d.border,
    accent: d.trim,
    // Sponge, filling, sponge... from the bottom up.
    layers: d.layers.flatMap((l, i) => [
      { colour: l.colour || find(sponges, l.sponge).colour, thick: SPONGE },
      ...(i < d.fillings.length ? [{ colour: find(fillings, d.fillings[i]!).colour, thick: FILLING }] : []),
    ]),
    decorations: [...d.toppings],
    character: d.character,
    age: d.age,
    writing: d.writing.trim(),
    hand: find(hands, d.hand).font,
    ink: d.ink || (isDark(under) ? '#FFF1D8' : '#7A1B2A'),
  };
}

const looks: Record<SignatureCake['finish'], { border: Border; decorations: Topping[] }> = {
  swirls: { border: 'crumbs', decorations: ['swirls'] }, drip: { border: 'shells', decorations: ['drip'] },
  berries: { border: 'none', decorations: ['strawberries'] }, flowers: { border: 'shells', decorations: ['floral'] },
  pearls: { border: 'pearls', decorations: [] }, ribbon: { border: 'rainbow', decorations: [] },
  cashews: { border: 'none', decorations: ['cashews'] }, popcorn: { border: 'shells', decorations: ['drip', 'popcorn'] },
};

export function specFromSignature(c: SignatureCake): CakeSpec {
  return {
    shape: c.shape,
    tiers: 1,
    width: c.tall > 1.2 ? 0.86 : 0.98,
    height: 0.7 * c.tall,
    icing: c.icing ?? null,
    finish: 'plain',
    accent: c.accent,
    layers: c.layers.map((l) => ({ colour: l.colour, thick: l.kind === 'sponge' ? SPONGE : FILLING })),
    ...looks[c.finish],
    character: 'none',
    age: '',
    writing: '',
    hand: hands[0].font,
    ink: '#7A1B2A',
  };
}
