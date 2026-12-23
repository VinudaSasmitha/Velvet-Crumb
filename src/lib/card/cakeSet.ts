import type { Design } from '../../config/options';
import { chooseTier, readSignals } from '../deviceTier';
import { loadViewer } from '../use3d';
import type { CakeSet } from './pieces';

const turning = { high: [560, 448, 40], medium: [480, 384, 26], lite: [440, 352, 1] } as const;

/** Films the design in 3D (without its own candles when the film lights some), or fails when this phone cannot show 3D. */
export async function filmCake(design: Design, ownCandles = false): Promise<CakeSet> {
  const signals = readSignals();
  if (!signals.webgl) throw new Error('No 3D here');
  const [viewer, { specFromDesign }] = await Promise.all([loadViewer(), import('../../three/cake/spec')]);
  await viewer.show(specFromDesign(ownCandles ? { ...design, toppings: design.toppings.filter((t) => t !== 'candles') } : design));
  const [width, height, count] = turning[chooseTier(signals)];
  return viewer.turntable(width, height, count);
}

const load = async (src: string) => {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
};

/** The flat drawing from the studio, for phones without 3D. */
export async function drawnCake(): Promise<CakeSet> {
  const svg = document.querySelector('#studio svg[role="img"]');
  if (!svg) throw new Error('No drawing');
  const copy = svg.cloneNode(true) as SVGElement;
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copy.setAttribute('width', '900');
  copy.setAttribute('height', '780');
  const image = await load(`data:image/svg+xml,${encodeURIComponent(copy.outerHTML)}`);
  return { frames: [image], ratio: 260 / 300, top: { x: 0.5, y: 0.35, unit: 0.3 } };
}

/** A ready-made picture of a signature cake. */
export async function pictureCake(src: string): Promise<CakeSet> {
  return { frames: [await load(src)], ratio: 1, top: { x: 0.5, y: 0.365, unit: 0.3 } };
}
