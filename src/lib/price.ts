import { shapeFor } from '../config/shapes';
import { AGE_PRICE, borders, builds, characters, DYED_LAYER_PRICE, EGG_FREE_PER_KG, fillings, find, finishes, frostings, LAYERS, OWN_COLOUR_PRICE, sizes, sponges, toppings, type Design } from '../config/options';
import { shop } from '../config/shop';

export interface PriceLine {
  label: string;
  amount: number;
}

/** Every frosting comes in its own colour. Any other colour is mixed specially. */
export const isOwnColour = (d: Design): boolean => d.colour.toUpperCase() !== find(frostings, d.frosting).colour.toUpperCase();

/** Each flavour is charged for its share of the cake, to the nearest ten rupees. */
function flavours<T extends { id: string; name: string; price: number }>(list: readonly T[], used: readonly string[], kg: number, what: string): PriceLine[] {
  return list.filter((o) => used.includes(o.id)).map((o) => {
    const count = used.filter((id) => id === o.id).length;
    const amount = Math.round((o.price * kg * count) / used.length / 10) * 10;
    return { label: count === used.length ? `${o.name} ${what}` : `${o.name} ${what} (${count} of ${used.length})`, amount };
  });
}

/** Layers above the number that is already in the price. */
export const extraLayers = (d: Design): number => Math.max(0, d.layers.length - (d.build === 'tall' ? LAYERS.free.tall : LAYERS.free.normal));

/** The size decides the base price; sponge, filling and egg-free are charged for every kilogram. */
export function priceLines(design: Design, eggFree = false): PriceLine[] {
  const size = find(sizes, design.size);
  const shape = shapeFor(design.shape);
  const build = find(builds, design.build);
  const finish = find(finishes, design.finish);
  const border = find(borders, design.border);
  const character = find(characters, design.character);
  const frosting = find(frostings, design.frosting);
  const extra = extraLayers(design);
  const dyed = design.layers.filter((l) => l.colour).length;
  const lines = [
    { label: `${size.name} cake`, amount: size.price },
    { label: `${shape.name} shape`, amount: shape.price },
    { label: `${build.name} build`, amount: build.price },
    { label: frosting.name, amount: frosting.price },
    { label: 'Your own icing colour', amount: isOwnColour(design) ? OWN_COLOUR_PRICE : 0 },
    { label: `${finish.name} finish`, amount: finish.price },
    { label: border.name, amount: border.price },
    { label: `${extra} extra layer${extra > 1 ? 's' : ''}`, amount: extra * LAYERS.extraPrice },
    ...flavours(sponges, design.layers.map((l) => l.sponge), size.kg, 'sponge'),
    { label: `${dyed} coloured layer${dyed > 1 ? 's' : ''}`, amount: dyed * DYED_LAYER_PRICE },
    ...flavours(fillings, design.fillings, size.kg, 'filling'),
    ...toppings.filter((t) => design.toppings.includes(t.id)).map((t) => ({ label: t.name, amount: t.price })),
    { label: `${character.name} character`, amount: character.price },
    { label: `Number ${design.age}`, amount: design.age ? AGE_PRICE : 0 },
    { label: 'Egg-free', amount: eggFree ? EGG_FREE_PER_KG * size.kg : 0 },
  ];
  return lines.filter((line, i) => i === 0 || line.amount > 0);
}

export function totalPrice(design: Design, eggFree = false): number {
  return priceLines(design, eggFree).reduce((sum, line) => sum + line.amount, 0);
}

export function money(amount: number): string {
  return `${shop.currency.symbol} ${String(amount).replace(/\B(?=(\d{3})+$)/g, ',')}`;
}
