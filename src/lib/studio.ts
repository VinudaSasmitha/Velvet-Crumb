import { atom } from 'nanostores';
import { builds, defaultDesign, find, frostings, LAYERS, sizes, type Design } from '../config/options';
import { shapeFor } from '../config/shapes';
import { isDark } from './colour';
import { designFromHash, designToHash, fitSize, readDesign } from './designLink';
import { addLayer, dropLayer } from './layers';
import { load, save } from './storage';

/** The cake being designed. Everything in the studio reads from here. */
export const $design = atom<Design>(defaultDesign);
export const $canUndo = atom(false);
export const $notice = atom('');
/** True once an order has been sent to WhatsApp from this phone. */
export const $ordered = atom(false);
/** The layer or filling picked in the studio, counted from the bottom. */
export const $picked = atom<{ kind: 'layer' | 'filling'; i: number }>({ kind: 'layer', i: 0 });
/** True once the order form has been asked for, here or from the counter. */
export const $ordering = atom(false);
/** While the chef is on stage she keeps the shared 3D canvas. */
export const $chefOnStage = atom(false);

const past: Design[] = [];

function use(design: Design): void {
  $design.set(design);
  save('design', design);
}

export function change(patch: Partial<Design>): void {
  const now = $design.get();
  const full = { ...now, ...patch };
  // A new frosting brings its own colour, and a drip that shows up on it.
  if (patch.frosting && !patch.colour) {
    full.colour = find(frostings, patch.frosting).colour;
    if (!patch.trim) full.trim = isDark(full.colour) ? '#C98234' : defaultDesign.trim;
  }
  // Open sides have no icing to colour, so picking a colour puts the icing back on.
  if (now.finish === 'open' && (patch.colour || patch.frosting) && !patch.finish) full.finish = 'plain';
  // Tall cakes come with one more layer.
  const free = (d: Design) => (d.build === 'tall' ? LAYERS.free.tall : LAYERS.free.normal);
  if (patch.build && !patch.layers && now.layers.length === free(now)) Object.assign(full, free(full) > free(now) ? addLayer(now) : free(full) < free(now) ? dropLayer(now, now.layers.length - 1) : {});
  const next = fitSize(full);
  if (JSON.stringify(next) === JSON.stringify(now)) return;
  const grew = next.size !== full.size;
  const what = patch.build ? `${find(builds, next.build).name} cakes start` : `The ${shapeFor(next.shape).name} shape starts`;
  $notice.set(grew ? `${what} at ${find(sizes, next.size).name}, so we moved the size up for you.` : '');
  past.push(now);
  if (past.length > 40) past.shift();
  $canUndo.set(true);
  use(next);
}

export function undo(): void {
  const last = past.pop();
  $canUndo.set(past.length > 0);
  $notice.set('');
  if (last) use(last);
}

export const startAgain = (): void => change(defaultDesign);

/** Opens the cake from a shared link first, then the one saved on this phone. */
export function openSaved(): 'link' | 'broken' | 'saved' {
  const link = designFromHash(location.hash);
  $ordered.set(load('ordered') === true);
  if (link.kind === 'none') {
    $design.set(readDesign(load('design')) ?? defaultDesign);
    return 'saved';
  }
  // A cake picked on the page replaces the one in the studio, and Undo brings it back.
  if (JSON.stringify($design.get()) !== JSON.stringify(link.design)) { past.push($design.get()); $canUndo.set(true); }
  $notice.set('');
  use(link.design);
  if (link.kind === 'broken') $notice.set('That cake link was not complete, so here is a fresh cake to start from.');
  return link.kind === 'ok' ? 'link' : 'broken';
}

export function shareLink(design: Design): string {
  return `${location.origin}${location.pathname}${designToHash(design)}`;
}

export function markOrdered(): void {
  save('ordered', true);
  $ordered.set(true);
}
