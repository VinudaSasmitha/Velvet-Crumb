import { LAYERS, type CakeLayer, type Design } from '../config/options';

type Inside = Pick<Design, 'layers' | 'fillings'>;

/** Adds a copy of the top layer. */
export function addLayer({ layers, fillings }: Inside): Inside {
  if (layers.length >= LAYERS.max) return { layers, fillings };
  return { layers: [...layers, { ...layers.at(-1)! }], fillings: [...fillings, fillings.at(-1)!] };
}

/** Takes one layer out, with the filling above it (or below it, for the top one). */
export function dropLayer({ layers, fillings }: Inside, i: number): Inside {
  if (layers.length <= LAYERS.min) return { layers, fillings };
  const gone = Math.min(i, fillings.length - 1);
  return { layers: layers.filter((_, k) => k !== i), fillings: fillings.filter((_, k) => k !== gone) };
}

export function moveLayer(layers: CakeLayer[], from: number, to: number): CakeLayer[] {
  const next = [...layers];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}
