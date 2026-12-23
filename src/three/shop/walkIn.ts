import { type PerspectiveCamera, Vector3 } from 'three';
import { ease } from './chefAlive';

/** Seconds: how long the walk takes, and how long she ices. */
export const WALK = 5.2;
export const ICE = 6.4;
export const LENGTH = WALK + ICE - 0.9;

const COUNTER = 2.35, FAR = 12.55, NEAR = 1.95;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const aim = new Vector3();

export type Moment = 'street' | 'walk' | 'door' | 'icing' | 'end';

/** Where we are in the story at a moment, in seconds. */
export function story(at: number) {
  const walk = Math.min(1, Math.max(0, at / WALK));
  // Slow to leave, slow to arrive, never standing still in between.
  const t = mix(walk, ease(walk), 0.72);
  const ice = Math.min(1, Math.max(0, (at - WALK + 0.9) / ICE));
  const moment: Moment = at <= 0.2 ? 'street' : t < 0.36 ? 'walk' : ice < 0.1 ? 'door' : ice < 0.99 ? 'icing' : 'end';
  return { t, ice, moment, door: ease(t, 0.3, 0.74), inside: ease(t, 0.45, 1) };
}

/**
 * Stands the camera where blender/walk_in.py stood it, so the still picture turns into the live shop without a jump.
 * `lookX` and `lookY` (-1 to 1) lean it to the side and up.
 */
export function placeCamera(camera: PerspectiveCamera, width: number, height: number, t: number, lookX: number, lookY: number, ended: number, now: number) {
  const wide = width >= height;
  const inside = ease(t, 0.45, 1);
  const near = ease(t, 0.8, 1);
  const away = FAR * (NEAR / FAR) ** t;
  const y = mix(COUNTER - away, 0.62, near);
  const lens = mix(mix(wide ? 32 : 45.5, 25, inside), (wide ? 31 : 38) - ended * (wide ? 1 : 5), near);
  aim.set(0, mix(0, 2.4, ease(t, 0, 0.35)), mix(mix(wide ? 2.12 : 1.78, 1.42, inside), 1.5, near));

  // The picture is 16:9 or 9:16 and covers the screen from its middle (40% down), like the still one does.
  const long = 2 * Math.atan(18 / lens);
  const short = 2 * Math.atan((Math.tan(long / 2) * 9) / 16);
  const tall = wide ? Math.tan(short / 2) : Math.tan(long / 2);
  const across = wide ? Math.tan(long / 2) : Math.tan(short / 2);
  const aspect = width / height;
  const half = Math.min(tall, across / aspect);
  camera.aspect = aspect;
  camera.fov = (2 * Math.atan(half) * 180) / Math.PI;
  camera.near = 0.08;
  camera.far = 40;
  const spare = tall - half;

  // A living camera: it breathes with each step, and leans where you look.
  const step = Math.sin(t * 24) * 0.012 * Math.sin(Math.PI * Math.min(1, t * 1.02));
  const reach = mix(0.075, 0.42, near) * (COUNTER - y);
  const swing = lookX * reach + Math.sin(now * 0.35) * 0.06 * reach * ease(t, 0, 0.2);
  camera.position.set(swing, y + Math.abs(lookX) * near * 0.12, mix(1.75, 1.6, inside) + near * 0.03 + step - lookY * reach * 0.42);
  camera.position.z = Math.max(0.5, camera.position.z);
  // In the doorway there is no room to lean.
  const doorway = 1 - ease(Math.abs(y), 0.35, 1.4) * 1;
  camera.position.x = mix(camera.position.x, Math.max(-0.12, Math.min(0.12, camera.position.x)), y < 0.5 ? doorway : 0);
  camera.up.set(0, 0, 1);
  camera.lookAt(aim);
  // Room for the words: beside her on a wide screen, below her on a phone.
  const right = wide && width >= 900 ? 0.17 * ended : 0;
  const up = wide ? 0 : 0.1 * ended;
  camera.setViewOffset(width, height, -right * width, up * height + (spare / half) * -0.1 * height, width, height);
  camera.updateProjectionMatrix();
}
