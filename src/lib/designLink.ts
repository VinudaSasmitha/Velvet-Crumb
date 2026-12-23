import { shapeFor, shapes } from '../config/shapes';
import {
  borders, builds, characters, defaultDesign, fillings, finishes, frostings, hands, LAYERS, occasions, sandwich, sizes, sponges, toppings, WRITING_MAX, type CakeLayer, type Design, type Filling, type Sponge,
} from '../config/options';
import { isOwn } from './ownShape';

const KEY = 'cake=';

/** Removes line breaks and invisible characters, and keeps the writing short enough for the cake. */
export function cleanWriting(text: string): string {
  return [...text.replace(/[\p{Cc}\p{Cf}]/gu, (c) => (c === '\u200d' ? c : ''))].slice(0, WRITING_MAX).join('');
}

export const cleanAge = (text: string): string => text.replace(/\D/g, '').replace(/^0+/, '').slice(0, 3);
const isColour = (value: unknown): value is string => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);

type Raw = Record<string, unknown>;

/** Reads the layers. Cakes saved before layers could differ have one sponge and one filling. */
function readInside(d: Raw): Pick<Design, 'layers' | 'fillings'> | null {
  const sponge = (id: unknown): id is Sponge => sponges.some((s) => s.id === id);
  const filling = (id: unknown): id is Filling => fillings.some((f) => f.id === id);
  if (sponge(d.sponge) && filling(d.filling)) return sandwich(d.sponge, d.filling, d.build === 'tall' ? LAYERS.free.tall : LAYERS.free.normal);
  if (!Array.isArray(d.layers) || !Array.isArray(d.fillings)) return null;
  if (d.layers.length < LAYERS.min || d.layers.length > LAYERS.max || d.fillings.length !== d.layers.length - 1 || !d.fillings.every(filling)) return null;
  const layers: CakeLayer[] = [];
  for (const raw of d.layers as unknown[]) {
    if (typeof raw !== 'object' || raw === null) return null;
    const one = raw as Raw;
    if (!sponge(one.sponge)) return null;
    layers.push({ sponge: one.sponge, colour: isColour(one.colour) ? one.colour.toUpperCase() : '' });
  }
  return { layers, fillings: [...d.fillings] };
}

/** Turns anything into a design we can trust, or null when it is broken. */
export function readDesign(raw: unknown): Design | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const d = raw as Record<string, unknown>;
  const pick = <T extends { id: string }>(list: readonly T[], value: unknown) => list.find((o) => o.id === value)?.id as T['id'] | undefined;
  const occasion = pick(occasions, d.occasion);
  const shape = isOwn(d.shape) ? d.shape : pick(shapes, d.shape);
  const build = pick(builds, d.build);
  const finish = pick(finishes, d.finish);
  const border = pick(borders, d.border);
  const character = pick(characters, d.character);
  const size = pick(sizes, d.size);
  const frosting = pick(frostings, d.frosting);
  const inside = readInside(d);
  if (!occasion || !shape || !build || !finish || !border || !character || typeof d.age !== 'string' || !isColour(d.colour) || !isColour(d.trim) || !size || !frosting || !inside) return null;
  if (!Array.isArray(d.toppings) || typeof d.writing !== 'string') return null;
  const chosen = d.toppings as unknown[];
  return fitSize({
    occasion, shape, build, size, frosting, finish, border, ...inside, character,
    age: cleanAge(d.age),
    colour: d.colour.toUpperCase(),
    trim: d.trim.toUpperCase(),
    toppings: toppings.filter((t) => chosen.includes(t.id)).map((t) => t.id),
    writing: cleanWriting(d.writing),
    hand: pick(hands, d.hand) ?? defaultDesign.hand,
    ink: isColour(d.ink) ? d.ink.toUpperCase() : '',
  });
}

/** Some builds need a bigger cake: move the size up when it is too small. */
export function fitSize(design: Design): Design {
  const min = Math.max(builds.find((b) => b.id === design.build)!.minKg, shapeFor(design.shape).minKg);
  const now = sizes.find((s) => s.id === design.size)!;
  return now.kg >= min ? design : { ...design, size: sizes.find((s) => s.kg >= min)!.id };
}

/** Only the cake goes in the link: never a name, phone number or address. */
export function designToHash(d: Design): string {
  const layers = d.layers.map((l) => l.sponge + (l.colour && `-${l.colour.slice(1)}`)).join('.');
  const parts = [d.occasion, d.shape, d.build, d.size, d.frosting, d.colour.slice(1), d.trim.slice(1), d.finish, d.border, layers, d.fillings.join('.'), d.character, d.age || '-', d.toppings.join('.') || '-', d.writing, d.hand, d.ink.slice(1) || '-'];
  return `#${KEY}${parts.map((p) => encodeURIComponent(p).replace(/~/g, '%7E')).join('~')}`;
}

export type LinkResult = { kind: 'none' } | { kind: 'broken'; design: Design } | { kind: 'ok'; design: Design };

export function designFromHash(hash: string): LinkResult {
  const body = hash.replace(/^#/, '');
  if (!body.startsWith(KEY)) return { kind: 'none' };
  try {
    const parts = body.slice(KEY.length).split('~').map(decodeURIComponent);
    const [occasion, shape, build, size, frosting, colour, trim, finish, border, layers, spread, character, age, tops, writing, hand, ink] = parts;
    const inside = layers?.includes('.')
      ? { layers: layers.split('.').map((l) => ({ sponge: l.split('-')[0], colour: `#${l.split('-')[1]}` })), fillings: spread?.split('.') }
      : { sponge: layers, filling: spread };
    const design = readDesign({ occasion, shape, build, size, frosting, colour: `#${colour}`, trim: `#${trim}`, finish, border, ...inside, character, age, toppings: tops?.split('.') ?? null, writing, hand, ink: `#${ink}` });
    if (design) return { kind: 'ok', design };
  } catch {
    // Fall through: a cut-off link is treated as broken.
  }
  return { kind: 'broken', design: defaultDesign };
}
