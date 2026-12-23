import { useEffect, useRef, useState } from 'preact/hooks';
import type { CakeViewer } from '../three/scenes/cakeViewer';
import { chooseTier, readSignals } from './deviceTier';

export type ViewerState = 'waiting' | 'asking' | 'loading' | 'ready' | 'none';

let loading: Promise<CakeViewer> | null = null;
export const signals = () => (cached ??= readSignals());
let cached: ReturnType<typeof readSignals> | null = null;

export function loadViewer(): Promise<CakeViewer> {
  const s = signals();
  return (loading ??= import('../three/scenes/cakeViewer').then((m) => m.sharedViewer(chooseTier(s), s.reducedMotion)));
}

/** Loads the 3D cake once its box is on screen. On data saver it waits to be asked. */
export function use3d(active = true) {
  const holder = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<ViewerState>('waiting');
  const [viewer, setViewer] = useState<CakeViewer | null>(null);

  const start = () => {
    setState('loading');
    loadViewer().then((v) => { setViewer(v); setState('ready'); }).catch(() => setState('none'));
  };
  useEffect(() => {
    const box = holder.current;
    if (!box || !active) return;
    if (!signals().webgl) { setState('none'); return; }
    if (signals().saveData) { setState('asking'); return; }
    const watcher = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      watcher.disconnect();
      start();
    }, { rootMargin: '25% 0px' });
    watcher.observe(box);
    return () => watcher.disconnect();
  }, [active]);

  return { holder, state, viewer, start };
}

/** Drag sideways to look around. A tap gives `onTap` the place, or simply makes the cake wobble. */
export function dragHandlers(viewer: CakeViewer | null, onTap?: (x: number, y: number) => void) {
  let last = 0;
  let moved = 0;
  let down = false;
  return {
    onPointerDown: (e: PointerEvent) => { last = e.clientX; moved = 0; down = true; },
    onPointerMove: (e: PointerEvent) => {
      if (!down || e.buttons !== 1) return;
      moved += Math.abs(e.clientX - last);
      // Holding on to the pointer keeps the cake turning when the finger leaves the box.
      if (moved > 6) (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
      viewer?.turn((e.clientX - last) * 0.011);
      last = e.clientX;
    },
    onPointerCancel: () => { down = false; },
    onPointerUp: (e: PointerEvent) => {
      if (down && moved < 6) { viewer?.jiggle(); onTap?.(e.clientX, e.clientY); }
      down = false;
    },
  };
}
