import { BufferAttribute, BufferGeometry, Color, DirectionalLight, Group, HemisphereLight, LinearMipmapLinearFilter, Mesh, PerspectiveCamera, PlaneGeometry, PointLight, Points, Scene, SRGBColorSpace, Texture } from 'three';
import { onRestored, reflections, sharedRenderer } from '../core/shared';
import { createChef } from '../shop/chefAlive';
import { readShop, type Glow } from '../shop/shopFile';
import { clock, flour, glass, halo, living, painted, patch } from '../shop/surfaces';
import { LENGTH, type Moment, placeCamera, story } from '../shop/walkIn';

export interface ShopFiles { shop: string; chef: string; street: string; room: string }
export interface LiveShop {
  /** Takes the page's canvas and draws. Call `rest` when the section leaves the screen. */
  wake(): void;
  rest(): void;
  play(from?: number): void;
  skip(): void;
  /** -1 to 1, where the visitor looks. */
  look(x: number, y: number): void;
  drag(by: number): void;
  cheer(): void;
}

const HINGE = 0.49;

async function picture(url: string): Promise<Texture> {
  const image = new Image();
  image.src = url;
  await image.decode();
  // Decoded away from the main thread, so the page never stops.
  const map = new Texture(await createImageBitmap(image, { imageOrientation: 'flipY' }));
  map.flipY = false;
  map.colorSpace = SRGBColorSpace;
  map.minFilter = LinearMipmapLinearFilter;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return map;
}

function points(at: number[], extra: Record<string, [number[], number]>, material: ReturnType<typeof halo>) {
  const shape = new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
  for (const [name, [list, wide]] of Object.entries(extra)) shape.setAttribute(name, new BufferAttribute(new Float32Array(list), wide));
  const cloud = new Points(shape, material);
  cloud.frustumCulled = false;
  cloud.renderOrder = 3;
  return cloud;
}

const flat = (w: number, h: number, material: ReturnType<typeof glass>, x: number, y: number, z: number, lying = false) => {
  const m = new Mesh(new PlaneGeometry(w, h), material);
  if (!lying) m.rotation.x = Math.PI / 2;
  m.position.set(x, y, z);
  m.renderOrder = 2;
  return m;
};

export async function openShop(holder: HTMLElement, files: ShopFiles, sharpest: number, dots: number, tell: (moment: Moment) => void): Promise<LiveShop> {
  const [shop, crew, street, room] = await Promise.all([readShop(files.shop), readShop(files.chef), picture(files.street), picture(files.room)]);
  const renderer = sharedRenderer();
  const canvas = renderer.domElement;
  const scene = new Scene();
  scene.background = new Color('#1b2346');
  scene.environment = reflections();
  scene.environmentRotation.x = Math.PI / 2;
  scene.environmentIntensity = 0.5;
  const camera = new PerspectiveCamera();

  const outside = painted(street), indoors = painted(room, 0.88);
  const door = new Group();
  door.position.set(HINGE, 0.02, 0);
  const leaf = new Mesh(shop.shapes.get('door')!.translate(-HINGE, -0.02, 0), indoors);
  const pane = glass();
  const doorGlass = flat(0.72, 1.28, pane, -HINGE, 0, 1.7);
  door.add(leaf, doorGlass);
  scene.add(new Mesh(shop.shapes.get('street'), outside), new Mesh(shop.shapes.get('room'), indoors), door);
  for (const s of [-1, 1]) scene.add(flat(0.84, 1.95, pane, s * 1.09, 0.03, 1.8));

  const chef = createChef(crew.head, crew.shapes, living());
  const key = new DirectionalLight('#ffd9ae', 2.5), rim = new DirectionalLight('#ff8a3c', 2.1), lamp = new PointLight('#ffb066', 0.5, 3, 1.6);
  key.position.set(-2.2, -2, 4.2);
  key.target.position.set(0, 2.4, 1.4);
  rim.position.set(2, 5, 3.4);
  rim.target.position.set(0, 2.6, 1.5);
  lamp.position.set(0.35, 1.9, 1.35);
  scene.add(chef.all, key, key.target, rim, rim.target, lamp, new HemisphereLight('#ffe2c0', '#5a2a18', 0.75));

  const lights = shop.head.glows;
  const fire = (g: Glow) => (g[0] === 'Flame' ? 1 : 0);
  const air = halo(), dust = flour();
  scene.add(points(lights.flatMap((g) => [g[1], g[2], g[3]]), { size: [lights.map((g) => g[4]), 1], flame: [lights.map(fire), 1] }, air));
  const rnd = (i: number, k: number) => (Math.sin(i * 127.1 + k * 311.7) * 43758.5453) % 1;
  const each = Array.from({ length: dots }, (_, i) => i);
  scene.add(points(each.flatMap((i) => [rnd(i, 1) * 1.2, 1.7 + rnd(i, 2) * 1.1, 1.05 + Math.abs(rnd(i, 3)) * 0.5]), { way: [each.flatMap((i) => [Math.abs(rnd(i, 4)), 0.6 + Math.abs(rnd(i, 5))]), 2] }, dust));
  const sign = flat(3.4, 1.7, patch('#ff8a35', 0.12), 0, -0.14, 4.13);
  const spill = patch('#ff9a48', 0);
  // Her cake stand and arms rest on the counter.
  scene.add(flat(0.62, 0.5, patch('#2a0b04', 0.95, true), -0.03, 2.2, 1.083, true));
  scene.add(sign, flat(2.6, 5, spill, 0, -2.2, 0.02, true));

  let at = 0, playing = false, frame = 0, last = 0, awake = false;
  let wantX = 0, wantY = 0, x = 0, y = 0, pulled = 0, ended = 0, joyAt = -9;
  let sharp = Math.min(devicePixelRatio, sharpest), slow = 0, count = 0, since = 0, tired = false;
  let moment: Moment | null = null, w = 0, h = 0;

  const size = () => {
    w = holder.clientWidth;
    h = holder.clientHeight;
    renderer.setPixelRatio(sharp);
    renderer.setSize(w, h);
    air.uniforms.high!.value = dust.uniforms.high!.value = h * sharp;
  };
  const draw = (now: number) => {
    const { t, ice, door: open, moment: next, inside } = story(at);
    clock.value = now;
    if (next !== moment) tell((moment = next));
    door.rotation.z = -1.745 * open;
    indoors.uniforms.lift!.value = 1.28 - 0.28 * inside;
    outside.uniforms.lift!.value = 1;
    spill.uniforms.power!.value = 0.3 * open * (1 - inside);
    chef.pose(ice, now, Math.max(0, 1 - (now - joyAt) / 1.1));
    placeCamera(camera, w, h, t, x, y, ended, now);
    renderer.render(scene, camera);
  };
  /** Draws a little less sharply when the phone cannot keep up. If that is not enough, it goes straight to the end and rests there. */
  const watch = (ms: number) => {
    if (!since) { since = ms; count = 0; return; }
    count++;
    if (ms - since < 900) return;
    const fps = (count * 1000) / (ms - since);
    since = 0;
    slow = fps < 40 ? slow + 1 : 0;
    if (slow > 1 && (fps < 7 || (sharp <= 0.8 && fps < 15))) { tired = true; at = LENGTH; playing = false; }
    if (slow && sharp > 0.8) { sharp = Math.max(0.8, sharp * 0.8); size(); }
  };
  const run = (ms: number) => {
    frame = 0;
    if (!awake || canvas.parentElement !== holder) return;
    // A long pause (a hidden page, a busy phone) must not make the walk jump.
    const step = Math.min(0.05, last ? (ms - last) / 1000 : 0);
    last = ms;
    if (playing) at += step;
    if (at >= LENGTH) playing = false;
    const calm = 1 - Math.exp(-step * 4.5);
    x += (Math.max(-1, Math.min(1, wantX + pulled)) - x) * calm;
    y += (wantY - y) * calm;
    ended += ((at >= LENGTH ? 1 : 0) - ended) * (1 - Math.exp(-step * 2.4));
    if (tired && at >= LENGTH) { ended = 1; x = Math.max(-1, Math.min(1, wantX + pulled)); y = wantY; }
    if (holder.clientWidth !== w || holder.clientHeight !== h) size();
    draw(ms / 1000);
    watch(ms);
    const resting = tired && !playing && ended === 1 && ms / 1000 - joyAt > 1.2;
    if (!document.hidden && !resting) frame = requestAnimationFrame(run);
  };
  const go = () => { last = 0; since = 0; if (awake) frame ||= requestAnimationFrame(run); };
  document.addEventListener('visibilitychange', () => !document.hidden && go());
  onRestored(() => { scene.environment = reflections(); go(); });

  // For taking pictures of the shop: build with PUBLIC_SHOTS=1, then open the page with ?shots. Normal builds leave this out.
  if (import.meta.env.PUBLIC_SHOTS && location.search === '?shots') Object.assign(window, { __shop: (t: number, lx = 0) => { at = t; playing = false; x = wantX = lx; awake = true; chef.all.visible = location.hash !== '#empty'; if (canvas.parentElement !== holder) holder.append(canvas); size(); holder.dataset.ready = ''; ended = t >= LENGTH ? 1 : 0; cancelAnimationFrame(frame); awake = false; draw(3 + t); return renderer.info.render; } });
  return {
    wake() {
      awake = true;
      if (canvas.parentElement !== holder) { holder.append(canvas); size(); }
      go();
    },
    rest() { awake = false; },
    play(from = at) { at = from; slow = 0; tired = false; ended = 0; pulled = 0; playing = true; go(); },
    skip() { at = LENGTH; playing = false; go(); },
    look(nx, ny) { wantX = nx; wantY = ny; if (tired) go(); },
    drag(by) { pulled = Math.max(-1, Math.min(1, pulled + by)); if (tired) go(); },
    cheer() { joyAt = performance.now() / 1000; go(); },
  };
}
