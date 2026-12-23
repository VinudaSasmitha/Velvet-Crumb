import { Group, Mesh, Vector3 } from 'three';
import { TURN, type CakeSet } from '../../lib/card/pieces';
import { MIN_FPS, stepDown, type Tier } from '../../lib/deviceTier';
import { buildCake, CUT, type BuiltCake } from '../cake/buildCake';
import { touch, type Touched } from '../cake/touch';
import type { CakeSpec } from '../cake/spec';
import { buildChef, type Chef } from '../chef/buildChef';
import { poseChef } from '../chef/chefPoses';
import { createMaterials } from '../core/materials';
import { createStage } from '../core/renderer';
import { blobShadow } from '../core/shadow';
import { createBaker, type Baker } from './baking';
import { buildCrumbs, buildKnife, moveCrumbs } from './knife';

export interface CakeViewer {
  attach(holder: HTMLElement): void;
  show(spec: CakeSpec): Promise<void>;
  cut(open: boolean): void;
  turn(by: number): void;
  jiggle(): void;
  /** The part of the cake at this place on the screen. */
  at(clientX: number, clientY: number): Touched | null;
  /** The chef presents this cake for a few seconds. Resolves when she is done or `stop` is called. */
  present(seconds: number): { done: Promise<void>; stop(): void };
  /** A see-through picture of the cake, whole unless `asCut`. */
  picture(width: number, height: number, asCut?: boolean): HTMLCanvasElement;
  /** The same cake turning slowly, for the film and the gift page. */
  turntable(width: number, height: number, count: number): CakeSet;
}

const ease = (t: number) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;
const seconds = () => performance.now() / 1000;

function create(startTier: Tier, still: boolean): CakeViewer {
  let tier = startTier;
  const stage = createStage(tier);
  const materials = createMaterials();
  const world = new Group();
  const knife = buildKnife(materials);
  const shadow = blobShadow(3.6, 3.2);
  stage.scene.add(world);
  world.add(knife, shadow);

  let cake: BuiltCake | null = null;
  let shown: CakeSpec | null = null;
  const baker: Baker = createBaker(materials, still);
  let crumbs: Group | null = null;
  let chef: Chef | null = null;
  let order = 0;
  let turned = 0;
  let open = 0;
  let wantOpen = false;
  let cutAt = -10;
  let jiggleAt = -10;
  let presentUntil = 0;
  let endPresent: (() => void) | null = null;
  let frame = 0;
  let slowSince = 0;
  let frames = 0;

  const fit = () => {
    if (!cake) return;
    if (chef) stage.frame(4.3, 4.1, 1.35);
    else stage.frame(Math.max(wantOpen ? 3.6 : 2.95, cake.wide * 2 + (wantOpen ? 0.8 : 0.15)), cake.tallest + 0.8 + cake.above, cake.tallest * 0.46, 0.4 + cake.above);
  };

  /** Puts the slice back for a picture. */
  const whole = () => {
    world.rotation.y = 0;
    world.position.x = 0;
    knife.visible = false;
    if (crumbs) crumbs.visible = false;
    if (cake) baker.finish(cake);
    cake?.slice.position.set(0, 0, 0);
    cake?.root.scale.setScalar(1);
    if (cake?.writing) cake.writing.visible = true;
  };

  const place = (now: number) => {
    if (!cake) return false;
    const age = now - cutAt;
    let busy = Math.abs(turned - world.rotation.y) > 0.001;
    world.rotation.y += (turned - world.rotation.y) * (still ? 1 : 0.16);

    if (wantOpen && age < 1.7 && !still) {
      busy = true;
      const down = ease(age / 0.55);
      knife.visible = age < 0.95;
      const side = age < 0.5 ? CUT.middle - CUT.half : CUT.middle + CUT.half;
      knife.rotation.set(0, -side, 0.1);
      knife.position.set(0, cake.height + 0.5 - down * (cake.height * 0.75) + ease((age - 0.65) / 0.3) * 1.4, 0);
      open = ease((age - 0.75) / 0.6);
      if (crumbs) { crumbs.visible = age > 0.7; moveCrumbs(crumbs, age - 0.7, cake.height); }
    } else {
      knife.visible = false;
      const goal = wantOpen ? 1 : 0;
      open = still || Math.abs(goal - open) < 0.004 ? goal : open + (goal - open) * 0.2;
      if (open !== goal) busy = true;
      if (crumbs) crumbs.visible = wantOpen;
    }
    const out = open * 0.72;
    cake.slice.position.set(Math.cos(CUT.middle) * out, open * 0.02, Math.sin(CUT.middle) * out);
    if (baker.step(cake, now)) busy = true;
    if (cake.writing && open >= 0.05) cake.writing.visible = false;
    else if (cake.writing && !baker.busy()) cake.writing.visible = true;
    world.position.x = chef ? -0.5 : open * -0.32;

    const bounceAge = Math.min(now - jiggleAt, wantOpen ? age - 0.3 : 9);
    const bounce = !still && bounceAge > 0 && bounceAge < 1.1 ? Math.sin(bounceAge * 17) * Math.exp(-bounceAge * 4.5) * 0.06 : 0;
    if (!still && bounceAge < 1.1) busy = true;
    cake.root.scale.set(1 + bounce, 1 - bounce, 1 + bounce);

    if (chef) {
      busy = true;
      poseChef(chef, now);
      if (now > presentUntil) endPresent?.();
    }
    return busy;
  };

  /** Draws only while something is moving. */
  const run = (now: number) => {
    frame = 0;
    const busy = place(now / 1000);
    stage.draw();
    if (!busy || document.hidden) { slowSince = 0; return; }
    frames++;
    if (!slowSince) { slowSince = now; frames = 0; }
    if (now - slowSince > 1200) {
      if ((frames * 1000) / (now - slowSince) < MIN_FPS && tier !== 'lite') { tier = stepDown(tier); stage.setTier(tier); }
      slowSince = now;
      frames = 0;
    }
    frame = requestAnimationFrame(run);
  };
  const wake = () => { frame ||= requestAnimationFrame(run); };
  document.addEventListener('visibilitychange', () => !document.hidden && wake());

  return {
    attach(holder) { stage.attach(holder); wake(); },
    async show(spec) {
      const mine = ++order;
      const plan = baker.plan(shown, spec);
      const next = await buildCake(spec, materials, plan.fresh);
      if (mine !== order) { next.dispose(); return; }
      if (cake) { world.remove(cake.root); cake.dispose(); }
      if (crumbs) { world.remove(crumbs); crumbs.children.forEach((c) => (c as Mesh).geometry.dispose()); }
      cake = next;
      shown = spec;
      crumbs = buildCrumbs(materials, spec.layers[0]!.colour);
      crumbs.visible = false;
      world.add(next.root, crumbs);
      if (!wantOpen) baker.start(next, plan, seconds());
      else baker.finish(next);
      if (plan.kind === 'touch') jiggleAt = seconds();
      fit();
      wake();
    },
    cut(next) {
      if (next === wantOpen) return;
      if (next) cutAt = seconds();
      if (next && cake) baker.finish(cake);
      wantOpen = next;
      // Open, the cake turns so both cut faces look at you.
      turned = next ? CUT.middle - 0.3 : 0;
      fit();
      wake();
    },
    turn(by) { turned += by; wake(); },
    at(clientX, clientY) {
      const box = stage.canvas.getBoundingClientRect();
      if (!cake || !shown || !box.width) return null;
      return touch(world, stage.camera, cake, shown, ((clientX - box.left) / box.width) * 2 - 1, 1 - ((clientY - box.top) / box.height) * 2);
    },
    jiggle() { jiggleAt = seconds(); wake(); },
    present(length) {
      if (!chef) {
        chef = buildChef(materials);
        chef.root.scale.setScalar(1.15);
        chef.root.position.set(0.62, 0, -1.3);
        stage.scene.add(chef.root);
      }
      wantOpen = false;
      turned = 0;
      presentUntil = seconds() + length;
      fit();
      wake();
      let stop = () => {};
      const done = new Promise<void>((resolve) => {
        stop = () => {
          if (chef) stage.scene.remove(chef.root);
          chef = null;
          endPresent = null;
          fit();
          wake();
          resolve();
        };
        endPresent = stop;
      });
      return { done, stop: () => stop() };
    },
    picture(w, h, asCut = false) {
      const angle = world.rotation.y;
      if (!asCut) whole();
      const { copies } = stage.pictures(w, h, 1, () => {});
      world.rotation.y = angle;
      wake();
      return copies[0]!;
    },
    turntable(w, h, count) {
      const angle = world.rotation.y;
      whole();
      const turn = (i: number) => { world.rotation.y = count > 1 ? TURN.from + ((TURN.to - TURN.from) * i) / (count - 1) : 0; };
      const height = cake?.height ?? 1;
      const { copies, at } = stage.pictures(w, h, count, turn, new Vector3(0, height, 0));
      const side = stage.pictures(w, h, 0, () => {}, new Vector3(1, height, 0)).at;
      world.rotation.y = angle;
      wake();
      return { frames: copies, ratio: h / w, top: { x: at.x, y: at.y, unit: side.x - at.x }, ...(cake?.candles && { aside: cake.candles }) };
    },
  };
}

let viewer: CakeViewer | null = null;

/** Everyone shares one viewer, so the phone only ever holds one 3D picture. */
export function sharedViewer(tier: Tier, still: boolean): CakeViewer {
  return (viewer ??= create(tier, still));
}
