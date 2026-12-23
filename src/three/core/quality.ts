import type { Tier } from '../../lib/deviceTier';

/** How sharp the 3D is drawn, at most. It steps down by itself when a phone cannot keep up. */
export const pixelRatioLimit: Record<Tier, number> = { high: 2, medium: 1.5, lite: 1 };
