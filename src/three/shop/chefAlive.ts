import { BufferAttribute, BufferGeometry, Euler, Group, InstancedMesh, type Material, Matrix4, Mesh, Quaternion, Vector3 } from 'three';
import type { ShopHead } from './shopFile';

const SWIRLS = 12;
const PIPE = -0.2;
const TAU = Math.PI * 2;
/** The base of her neck. */
const HOME = new Vector3(-0.1, 2.74, 1.42);
const UP = new Vector3(0, 0, 1);

export const ease = (t: number, a = 0, b = 1) => {
  const k = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

/** A soft pipe between three points: sleeves, forearms and the cream coming out of the bag. */
function pipe(radius: number, colour: string, rough: number, material: Material, rings = 10, sides = 12) {
  const shape = new BufferGeometry();
  const n = rings * sides;
  const at = new BufferAttribute(new Float32Array(n * 3), 3);
  const out = new BufferAttribute(new Float32Array(n * 3), 3);
  const tint = new Uint8Array(n * 4);
  const real = [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16));
  for (let i = 0; i < n; i++) tint.set([...real, rough * 255], i * 4);
  const index: number[] = [];
  for (let r = 0; r < rings - 1; r++) for (let s = 0; s < sides; s++) {
    const a = r * sides + s, b = r * sides + ((s + 1) % sides);
    index.push(a, b, a + sides, b, b + sides, a + sides);
  }
  shape.setAttribute('position', at).setAttribute('normal', out).setAttribute('tint', new BufferAttribute(tint, 4, true));
  shape.setIndex(index);
  const mesh = new Mesh(shape, material);
  mesh.frustumCulled = false;
  const p = new Vector3(), d = new Vector3(), x = new Vector3(), y = new Vector3();
  const bend = (a: Vector3, b: Vector3, e: Vector3) => {
    for (let r = 0; r < rings; r++) {
      const t = r / (rings - 1), u = 1 - t;
      p.set(0, 0, 0).addScaledVector(a, u * u).addScaledVector(b, 2 * u * t).addScaledVector(e, t * t);
      d.set(0, 0, 0).addScaledVector(b, u).addScaledVector(a, -u).addScaledVector(e, t).addScaledVector(b, -t).normalize();
      x.set(0, 1, 0).cross(d).normalize();
      y.copy(d).cross(x);
      for (let s = 0; s < sides; s++) {
        const k = (s / sides) * TAU, cx = Math.cos(k), cy = Math.sin(k), i = r * sides + s;
        const nx = x.x * cx + y.x * cy, ny = x.y * cx + y.y * cy, nz = x.z * cx + y.z * cy;
        out.setXYZ(i, nx, ny, nz);
        at.setXYZ(i, p.x + nx * radius, p.y + ny * radius, p.z + nz * radius);
      }
    }
    at.needsUpdate = out.needsUpdate = true;
  };
  return { mesh, bend };
}

/** Her cake and the pastry chef herself, moved by hand-written poses (the same ones as in blender/icing.py). */
export function createChef(head: ShopHead, shapes: Map<string, BufferGeometry>, skin: Material) {
  const all = new Group();
  const part = (name: string, inside: Group) => { const m = new Mesh(shapes.get(name), skin); inside.add(m); return m; };
  const { at, top, size } = head.cake!;
  const berries = head.berries!;

  const plate = new Group();
  plate.position.set(...at);
  part('stand', all);
  part('cake', plate);
  const swirls = ['swirl', 'blush'].map((n) => new InstancedMesh(shapes.get(n), skin, SWIRLS / 2));
  const fruit = new InstancedMesh(shapes.get('berry'), skin, berries.length);
  plate.add(...swirls, fruit);
  [...swirls, fruit].forEach((m) => { m.frustumCulled = false; });

  const root = new Group(), face = new Group(), bag = new Group();
  root.rotation.order = face.rotation.order = bag.rotation.order = 'ZYX';
  part('body', root);
  part('head', face);
  const eyes = part('eyes', face), wink = part('wink', face), laugh = part('laugh', face);
  part('bag', bag);
  root.add(face);
  all.add(plate, root, bag);
  const arms = [1, -1].map((side) => {
    const sleeve = pipe(0.05, '#fbf0e0', 0.8, skin), fore = pipe(0.031, '#eeb088', 0.5, skin);
    const cuff = new Mesh(shapes.get('cuff'), skin), hand = new Mesh(shapes.get(side > 0 ? 'right' : 'left'), skin);
    all.add(sleeve.mesh, fore.mesh, cuff, hand);
    return { side, sleeve, fore, cuff, hand };
  });
  const cream = pipe(0.008, '#fff0dc', 0.45, skin, 4, 10);
  all.add(cream.mesh);

  const along = (a: Vector3, b: Vector3, c: Vector3, t: number) => new Vector3().addScaledVector(a, (1 - t) ** 2).addScaledVector(b, 2 * t * (1 - t)).addScaledVector(c, t * t);
  const reach = (arm: (typeof arms)[number], from: Vector3, to: Vector3) => {
    const elbow = from.clone().add(to).multiplyScalar(0.5).add(new Vector3(arm.side * 0.14, 0.05, -0.13));
    const p = (i: number) => along(from, elbow, to, i / 13);
    arm.sleeve.bend(from, p(4), p(8));
    arm.fore.bend(p(7), p(10), p(13));
    arm.cuff.position.copy(p(8));
    arm.cuff.quaternion.setFromUnitVectors(UP, p(9).sub(p(7)).normalize());
    arm.hand.position.copy(to);
  };

  const m4 = new Matrix4(), q = new Quaternion(), e = new Euler(0, 0, 0, 'ZYX'), v = new Vector3(), s3 = new Vector3();
  /** `t` runs 0 to 1: piping, then berries, then a proud smile. `now` keeps her breathing; `joy` is a happy hop. */
  const pose = (t: number, now: number, joy = 0) => {
    const work = Math.min(1, t / 0.76) * SWIRLS;
    const done = Math.min(Math.floor(work), SWIRLS);
    const p = work - done;
    const busy = done < SWIRLS;
    const squeeze = busy ? Math.sin(Math.PI * Math.min(1, p / 0.62)) : 0;
    const grow = busy ? ease(p, 0, 0.6) : 0;
    const turned = busy ? done + ease(p, 0.62, 1) : SWIRLS - 1;
    plate.rotation.z = (TAU * turned) / SWIRLS + 0.7 * ease(t, 0.76, 1) + (t >= 1 ? Math.sin(now * 0.5) * 0.25 : 0);
    for (let i = 0; i < SWIRLS; i++) {
      const a = PIPE - (TAU * i) / SWIRLS;
      const g = i < done ? 1 : i === done ? grow : 0;
      const wide = g < 0.03 ? 0 : 0.45 + 0.55 * g;
      m4.compose(v.set(size * 0.76 * Math.cos(a), size * 0.76 * Math.sin(a), top), q.identity(), s3.set(wide, wide, g < 0.03 ? 0 : Math.max(g, 0.05)));
      swirls[i % 2]!.setMatrixAt(i >> 1, m4);
    }
    berries.forEach(([x, y, rest, rx, ry, rz, big], i) => {
      const a = 0.77 + i * 0.016;
      const k = Math.min(1, Math.max(0, (t - a) / 0.06));
      const settle = k >= 1 ? 0.012 * Math.abs(Math.sin((t - a - 0.06) * 60)) * Math.exp(-(t - a - 0.06) * 45) : 0;
      m4.compose(v.set(x!, y!, rest! + 0.4 * (1 - k * k) + settle), q.setFromEuler(e.set(rx!, ry!, rz!)), s3.setScalar(k > 0 ? big! : 0));
      fruit.setMatrixAt(i, m4);
    });
    swirls.forEach((w) => { w.instanceMatrix.needsUpdate = true; });
    fruit.instanceMatrix.needsUpdate = true;

    const lift = ease(t, 0.76, 0.86);
    const height = 0.012 + size * 0.24 * grow + 0.03 * ease(p, 0.62, 0.8) * (1 - ease(p, 0.84, 1)) * (busy ? 1 : 0);
    const breath = Math.sin(now * 1.9) * 0.0035;
    const hop = joy * Math.abs(Math.sin(joy * 9)) * 0.04;
    const tip = v.set(at[0] + size * 0.76 * Math.cos(PIPE), at[1] + size * 0.76 * Math.sin(PIPE), at[2] + top + height).clone();
    cream.mesh.visible = squeeze > 0.1;
    if (cream.mesh.visible) cream.bend(tip.clone().add(new Vector3(0, 0, 0.006)), tip.clone().add(new Vector3(0, 0.0005, -0.003)), tip.clone().add(new Vector3(0, 0, -0.012)));

    const sway = 0.025 * Math.sin(work * 0.9) * (1 - lift) + lift * 0.045 * Math.sin(now * 1.3);
    const smile = t > 0.88;
    const blink = !smile && (now % 3.4) < 0.13;
    root.position.set(HOME.x + sway * 0.4, HOME.y, HOME.z + breath + 0.004 * Math.sin(squeeze * Math.PI) + hop);
    root.rotation.y = sway * 0.3;
    face.position.set(0, -0.012, 0.225);
    face.rotation.set(0.2 * (1 - lift) + 0.03 * squeeze - joy * 0.08, 0.1 * (1 - lift) - 0.13 * lift + sway, -0.12 * (1 - lift));
    eyes.visible = !(smile || blink);
    wink.visible = smile || blink;
    laugh.visible = smile;
    tip.add(new Vector3(0.12, 0.05, 0.1 + hop / Math.max(lift, 0.01)).multiplyScalar(lift));
    bag.position.copy(tip);
    bag.rotation.set(-0.42 + 0.15 * lift, 0.42 + 0.1 * lift, 0);
    const grip = new Vector3(0, 0, 0.165 - 0.012 * squeeze).applyEuler(bag.rotation).add(tip).add(new Vector3(0.03, 0.012, 0));
    const rise = new Vector3(0, 0, breath + hop);
    reach(arms[0]!, new Vector3(HOME.x + 0.155, HOME.y, HOME.z - 0.075).add(rise), grip);
    const rest = new Vector3(at[0] - size * 1.12, at[1] + 0.1, 1.08 + 0.13);
    const cheer = new Vector3(-0.41 + 0.02 * Math.sin(now * 5) * lift, 2.52, 1.62 + 0.015 * Math.sin(now * 4) + hop);
    reach(arms[1]!, new Vector3(HOME.x - 0.155, HOME.y, HOME.z - 0.075).add(rise), rest.lerp(cheer, ease(t, 0.84, 0.95)));
  };
  return { all, pose };
}
