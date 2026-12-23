import { DirectionalLight, HemisphereLight, PerspectiveCamera, Scene, Vector3 } from 'three';
import type { Tier } from '../../lib/deviceTier';
import { pixelRatioLimit } from './quality';
import { onRestored, reflections, sharedRenderer } from './shared';

export interface Stage {
  scene: Scene;
  camera: PerspectiveCamera;
  canvas: HTMLCanvasElement;
  draw(): void;
  resize(): void;
  attach(holder: HTMLElement): void;
  setTier(tier: Tier): void;
  /** The size of the picture to fit, the height to look at, and how far from above (0 to 1). */
  frame(width: number, height: number, lookAt: number, above?: number): void;
  /** Copies `count` pictures, and says where a point is on the last one (0 to 1 of its width). */
  pictures(width: number, height: number, count: number, each: (i: number) => void, point?: Vector3): { copies: HTMLCanvasElement[]; at: Vector3 };
}

/** Lights and camera for one cake. The canvas itself is shared, and moves between sections instead of being made again. */
export function createStage(tier: Tier): Stage {
  const renderer = sharedRenderer();
  const scene = new Scene();
  scene.environment = reflections();
  scene.environmentIntensity = 0.62;
  const key = new DirectionalLight('#ffdfb8', 2.1);
  key.position.set(-3, 5, 4);
  const rim = new DirectionalLight('#ff9440', 1.6);
  rim.position.set(4, 2, -3);
  scene.add(key, rim, new HemisphereLight('#ffe9cf', '#4a2a2a', 0.75));

  const camera = new PerspectiveCamera(28, 1, 0.1, 60);
  let current = tier;
  let holder: HTMLElement | null = null;
  let fit = { width: 3, height: 2.4, lookAt: 0.8, above: 0.4 };
  const mine = () => holder !== null && renderer.domElement.parentElement === holder;
  const render = () => renderer.render(scene, camera);
  /** Another section may have the canvas right now. */
  const draw = () => { if (mine()) render(); };

  const aim = (w: number, h: number) => {
    camera.aspect = w / h;
    const half = Math.tan((camera.fov * Math.PI) / 360);
    const distance = Math.max(fit.height / 2 / half, fit.width / 2 / (half * camera.aspect)) + 0.6;
    camera.position.set(0, fit.lookAt + distance * fit.above, distance * Math.sqrt(1 - fit.above ** 2));
    camera.lookAt(0, fit.lookAt, 0);
    camera.updateProjectionMatrix();
  };
  const resize = () => {
    if (!mine() || !holder?.clientWidth) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, pixelRatioLimit[current]));
    renderer.setSize(holder.clientWidth, holder.clientHeight);
    aim(holder.clientWidth, holder.clientHeight);
    draw();
  };
  const canvas = renderer.domElement;
  onRestored(() => {
    scene.environment = reflections();
    draw();
  });
  const watcher = new ResizeObserver(resize);

  return {
    scene, camera, canvas, draw, resize,
    attach(next) {
      if (holder === next && mine()) return;
      if (holder) watcher.unobserve(holder);
      holder = next;
      next.append(canvas);
      watcher.observe(next);
      resize();
    },
    setTier(next) {
      current = next;
      resize();
    },
    frame(width, height, lookAt, above = 0.4) {
      fit = { width, height, lookAt, above };
      resize();
    },
    pictures(w, h, count, each, point = new Vector3()) {
      renderer.setPixelRatio(1);
      renderer.setSize(w, h, false);
      aim(w, h);
      const copies = Array.from({ length: count }, (_, i) => {
        each(i);
        render();
        const copy = document.createElement('canvas');
        copy.width = w;
        copy.height = h;
        copy.getContext('2d')!.drawImage(canvas, 0, 0);
        return copy;
      });
      camera.updateMatrixWorld();
      const seen = point.clone().project(camera);
      const at = new Vector3((seen.x + 1) / 2, ((1 - seen.y) / 2) * (h / w), 0);
      resize();
      return { copies, at };
    },
  };
}
