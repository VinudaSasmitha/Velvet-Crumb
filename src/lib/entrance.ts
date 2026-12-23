import type { LiveShop, ShopFiles } from '../three/scenes/liveShop';
import { chooseTier } from './deviceTier';
import { signals } from './use3d';

/** Time to read the last words before the page moves on by itself. */
const PAUSE = 3200;

/** When the walk is over the page slides down to the cakes, unless the visitor has taken over. */
function moveOn(section: HTMLElement): void {
  if (scrollY > innerHeight * 0.3 || document.hidden) return;
  const signs = ['pointerdown', 'wheel', 'touchstart', 'keydown'] as const;
  const stop = () => {
    clearTimeout(timer);
    section.removeAttribute('data-next');
    for (const kind of signs) removeEventListener(kind, stop);
  };
  const timer = setTimeout(() => {
    stop();
    if (scrollY <= innerHeight * 0.3 && !document.hidden) document.getElementById('signature')?.scrollIntoView();
  }, PAUSE);
  // The button to the cakes fills up meanwhile, so nobody is surprised.
  section.dataset.next = '';
  for (const kind of signs) addEventListener(kind, stop, { passive: true });
}

/** Runs the live 3D shop behind the first screen. Everything here is extra: the words and links work without it. */
export function startEntrance(section: HTMLElement): void {
  const $ = (id: string) => document.getElementById(id)!;
  const holder = $('walk-shop'), come = $('walk-play');
  const s = signals();
  const tier = chooseTier(s);
  if (!s.webgl) return;
  const light = tier === 'lite' || s.effectiveType === '3g';
  const files = { shop: holder.dataset.shop, chef: holder.dataset.chef, street: light ? holder.dataset.streetSmall : holder.dataset.street, room: light ? holder.dataset.roomSmall : holder.dataset.room } as unknown as ShopFiles;

  let shop: LiveShop | null = null;
  let opening: Promise<LiveShop | null> | null = null;
  let seen = true, running = false;
  const show = () => {
    if (!shop) return;
    if (seen && running) shop.wake();
    else shop.rest();
  };
  const open = () => (opening ??= import('../three/scenes/liveShop')
    .then((m) => m.openShop(holder, files, { high: 2, medium: 1.75, lite: 1 }[tier], { high: 90, medium: 50, lite: 20 }[tier], (moment) => {
      if (moment === 'end' && section.dataset.scene !== 'end') moveOn(section);
      section.dataset.scene = moment;
    }))
    .then((made) => (shop = made))
    .catch(() => { opening = null; come.hidden = true; return null; }));
  const enter = async (from?: number) => {
    come.setAttribute('aria-busy', 'true');
    const live = await open();
    come.removeAttribute('aria-busy');
    if (!live) return;
    come.hidden = true;
    running = true;
    show();
    // One quiet frame first: the still picture melts into the same view, live.
    requestAnimationFrame(() => requestAnimationFrame(() => { holder.dataset.ready = ''; live.play(from); }));
  };
  come.addEventListener('click', () => void enter(0));
  $('walk-again').addEventListener('click', () => void enter(0));
  $('walk-skip').addEventListener('click', () => shop?.skip());

  new IntersectionObserver(([e]) => {
    const was = seen;
    seen = e!.isIntersecting;
    show();
    // The other sections use the same canvas: tell them it is free again.
    if (was && !seen && running) dispatchEvent(new Event('velvet:viewer-free'));
  }).observe(section);

  // Look around: the mouse leans the camera, a sideways finger turns it, and so does tilting the phone.
  let last: number | null = null, moved = 0;
  section.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') shop?.look((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / section.clientHeight) * 2);
    if (last === null) return;
    moved += Math.abs(e.clientX - last);
    if (e.pointerType !== 'mouse') shop?.drag(((last - e.clientX) / innerWidth) * 2.4);
    last = e.clientX;
  });
  section.addEventListener('pointerdown', (e) => { last = e.clientX; moved = 0; });
  for (const kind of ['pointerup', 'pointercancel'] as const) section.addEventListener(kind, (e) => {
    const onWords = (e.target as Element).closest('a, button');
    if (kind === 'pointerup' && last !== null && moved < 8 && !onWords && section.dataset.scene === 'end') { shop?.cheer(); navigator.vibrate?.(12); }
    last = null;
  });
  if (!s.reducedMotion && matchMedia('(pointer: coarse)').matches) {
    let level: number | null = null;
    addEventListener('deviceorientation', (e) => {
      if (!seen || e.gamma === null || e.beta === null) return;
      level ??= e.beta;
      level += (e.beta - level) * 0.01; // however the phone is held soon counts as straight
      shop?.look(Math.max(-1, Math.min(1, e.gamma / 28)), Math.max(-1, Math.min(1, (e.beta - level) / 28)));
    });
  }

  if (tier === 'lite') {
    // Weak phones, data savers and "reduce motion" choose for themselves.
    come.hidden = false;
    return;
  }
  const start = () => {
    // Long enough to read the name being piped.
    const wait = new Promise((done) => setTimeout(done, 1500));
    void Promise.all([open(), wait]).then(() => { if (!running && scrollY < innerHeight * 0.6) void enter(0); else come.hidden = running; });
  };
  if (document.readyState === 'complete') start();
  else addEventListener('load', start, { once: true });
}
