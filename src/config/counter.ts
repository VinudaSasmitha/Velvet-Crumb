// Every cake on the counter: the eight signature cakes first, then the ready ones.
import { totalPrice } from '../lib/price';
import { signatureCakes, type CakeLayer, type SignatureCake } from './cakes';
import type { Kind } from './kinds';
import { fillings, find, sizes, sponges, toppings, type Design } from './options';
import { baked, readyCakes } from './readyCakes';
import { shapeFor } from './shapes';

export interface CounterCake {
  id: string;
  name: string;
  note: string;
  kinds: readonly Kind[];
  /** What "Make it yours" opens. The price is for exactly this cake. */
  design: Design;
  price: number;
  size: string;
  /** Bottom to top. */
  layers: CakeLayer[];
  photo?: string;
  signature?: SignatureCake;
}

function layersOf(d: Design): CakeLayer[] {
  return d.layers.flatMap((l, i): CakeLayer[] => {
    const sponge = find(sponges, l.sponge);
    const spread = d.fillings[i];
    return [
      { name: `${sponge.name} sponge`, colour: l.colour || sponge.colour, kind: 'sponge' },
      ...(spread ? [{ name: find(fillings, spread).name, colour: find(fillings, spread).colour, kind: 'filling' as const }] : []),
    ];
  });
}

const facts = (design: Design) => ({ design, price: totalPrice(design), size: find(sizes, design.size).name });

export const counterCakes: CounterCake[] = [
  ...signatureCakes.map((c) => ({ id: c.id, name: c.name, note: c.note, kinds: c.kinds, layers: c.layers, ...(c.photo && { photo: c.photo }), signature: c, ...facts(baked(c.startWith)) })),
  ...readyCakes.map(({ design, ...c }) => ({ ...c, layers: layersOf(design), ...facts(design) })),
];

/** Everything about a cake that someone might type in the search box. */
export const wordsFor = (c: CounterCake): string[] => [
  c.name, c.note, ...c.layers.map((l) => l.name), shapeFor(c.design.shape).name, c.size,
  ...c.design.toppings.map((id) => find(toppings, id).name), c.design.character === 'none' ? '' : c.design.character,
];
