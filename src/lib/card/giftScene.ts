import { designFromHash } from '../designLink';
import { templates } from '../../config/cards';
import { backdrop } from './backdrops';
import { border } from './borders';
import { dress, lookFromText } from './look';
import { filmCake, pictureCake } from './cakeSet';
import { fetchTune, readyTune } from './music';
import { burst, clamp, confetti, drawBox, drawCake, easeOut, spring, type CakeSet } from './pieces';

export interface GiftScene {
  /** Lifts the lid. Resolves once the cake stands there with its candles lit. */
  open(): Promise<void>;
  blow(): void;
  celebrate(): void;
}

/** The dark room, the box and the cake, drawn on one canvas behind the buttons. */
export function startGiftScene(canvas: HTMLCanvasElement, design: string | undefined, look: string | undefined, picture: string, still: boolean): GiftScene {
  const g = canvas.getContext('2d')!;
  const began = performance.now();
  const now = () => (performance.now() - began) / 1000;
  const never = Infinity;
  let [openAt, blownAt, partyAt] = [never, never, never];
  const chosen = lookFromText(look ?? '');
  const template = chosen ? dress(chosen) : templates[0];
  let cake: CakeSet | null = null;
  let [W, H, scale] = [720, 1280, 1];

  // The cake is made while the visitor is still looking at the closed box.
  const link = design ? designFromHash(design) : null;
  const ready = (link?.kind === 'ok' ? filmCake(link.design, true) : Promise.reject(new Error('No cake in the link')))
    .catch(() => pictureCake(picture))
    .then((set) => { cake = set; }, () => undefined);

  const resize = () => {
    const ratio = Math.min(devicePixelRatio, 1.75);
    // The scene is planned 720 wide and at least 1180 tall, then fitted to any screen.
    scale = Math.min(canvas.clientWidth / 720, canvas.clientHeight / 1180);
    [W, H] = [canvas.clientWidth / scale, canvas.clientHeight / scale];
    canvas.width = canvas.clientWidth * ratio;
    canvas.height = canvas.clientHeight * ratio;
    g.setTransform(ratio * scale, 0, 0, ratio * scale, 0, 0);
    draw();
  };

  function draw(): void {
    const t = still ? 2 : now();
    const real = now();
    const age = still && openAt !== never ? 9 : real - openAt;
    const out = real - blownAt;
    const [x, floor] = [W / 2, H * 0.6];
    g.globalAlpha = 1;
    backdrop(g, W, H, template, t, out > 0 ? clamp((out - 1.4) / 0.7) : 1 - 0.55 * clamp((age - 1.2) / 0.8));
    burst(g, x, floor - 150, 620, clamp(age / 0.3) * (1 - 0.8 * clamp((age - 0.6) / 1.4)), t);
    if (age > 0 && cake) {
      const grow = 0.35 + 0.65 * spring(age / 1.2);
      const candles = { lit: clamp((age - 1.3) / 0.9), out: out > 0 ? out : -1 };
      const faded = 1 - 0.75 * clamp((real - partyAt) / 0.5);
      g.globalAlpha = faded;
      drawCake(g, cake, x, floor + 60, (cake.ratio > 0.9 ? 520 : 620) * grow, easeOut(age / 7), candles, t);
      g.globalAlpha = 1;
    }
    const drop = easeOut((age - 0.25) / 0.7);
    if (!(drop >= 1)) {
      const nudge = still ? 0 : Math.sin(t * 34) * 0.03 * clamp(Math.sin(t * 2.4) * 6 - 5);
      g.globalAlpha = 1 - drop;
      drawBox(g, x, floor + drop * 420, 330 * (still ? 1 : spring(t / 0.7)), clamp(age / 0.7), nudge);
      g.globalAlpha = 1;
    }
    if (!still) {
      confetti(g, x, floor - 150, age, template.colours, 560, template.party);
      confetti(g, x, H * 0.42, real - partyAt, template.colours, 700, template.party);
    }
    border(g, W, H, template.frame, template.spark, t);
  }
  const loop = () => {
    if (!document.hidden) draw();
    requestAnimationFrame(loop);
  };
  new ResizeObserver(resize).observe(canvas);
  if (!still) requestAnimationFrame(loop);
  void ready.then(draw);
  void fetchTune(template.tune).catch(() => undefined);

  return {
    async open() {
      // The tap that opens the box also lets the browser play the tune.
      try {
        const audio = new AudioContext();
        void readyTune(audio, audio.destination, template.tune).then((start) => start());
        setTimeout(() => void audio.close(), 15_000);
      } catch { /* No sound on this phone. */ }
      await ready;
      openAt = now();
      draw();
      await new Promise((done) => setTimeout(done, still ? 0 : 2300));
    },
    blow() { blownAt = now(); draw(); },
    celebrate() { partyAt = now(); draw(); },
  };
}
