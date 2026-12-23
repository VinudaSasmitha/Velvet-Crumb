export type Tier = 'high' | 'medium' | 'lite';

/** What the browser tells us. Anything it does not report is left undefined. */
export interface DeviceSignals {
  saveData?: boolean | undefined;
  effectiveType?: string | undefined;
  deviceMemory?: number | undefined;
  hardwareConcurrency?: number | undefined;
  reducedMotion: boolean;
  webgl?: boolean | undefined;
}

export const MIN_FPS = 40;

export function chooseTier(s: DeviceSignals): Tier {
  const { deviceMemory: memory, hardwareConcurrency: cores, effectiveType: network } = s;
  if (s.webgl === false || s.reducedMotion || s.saveData || network?.endsWith('2g')) return 'lite';
  if ((memory !== undefined && memory <= 2) || (cores !== undefined && cores <= 2)) return 'lite';
  // High only when the browser confirms a strong device.
  if (memory !== undefined && memory >= 8 && cores !== undefined && cores >= 8) {
    return network === '3g' ? 'medium' : 'high';
  }
  return 'medium';
}

export function stepDown(tier: Tier): Tier {
  return tier === 'high' ? 'medium' : 'lite';
}

export function tierForFrameRate(tier: Tier, fps: number): Tier {
  return fps < MIN_FPS ? stepDown(tier) : tier;
}

interface NavigatorHints extends Navigator {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
}

function hasWebgl(): boolean {
  const gl = document.createElement('canvas').getContext('webgl2');
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  return gl !== null;
}

export function readSignals(): DeviceSignals {
  const nav = navigator as NavigatorHints;
  return {
    saveData: nav.connection?.saveData,
    effectiveType: nav.connection?.effectiveType,
    deviceMemory: nav.deviceMemory,
    hardwareConcurrency: nav.hardwareConcurrency,
    reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
    webgl: hasWebgl(),
  };
}
