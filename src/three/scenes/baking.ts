import type { MeshBasicMaterial } from 'three';
import type { BuiltCake } from '../cake/buildCake';
import type { Placed } from '../cake/decorate';
import type { CakeSpec } from '../cake/spec';
import type { Materials } from '../core/materials';

/** Seconds. After the first cake, a choice has to show at once: nobody waits for a cake to be baked again. */
const POUR = 0.35;
const DROP = 0.6;

/** What the customer's last choice changes: the first cake, only the icing, only toppings, or something that is simply there. */
interface Plan {
  kind: 'bake' | 'ice' | 'top' | 'touch';
  fresh: (topping: Placed['topping']) => boolean;
}
export interface Baker {
  plan(before: CakeSpec | null, after: CakeSpec): Plan;
  start(cake: BuiltCake, plan: Plan, now: number): void;
  /** Moves the making along. True while there is still something to do. */
  step(cake: BuiltCake, now: number): boolean;
  finish(cake: BuiltCake): void;
  busy(): boolean;
}

const smooth = (t: number) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };

/** The first cake is made in front of you: layers drop and squash, icing runs down, toppings fall, then the words appear. */
export function createBaker(materials: Materials, still: boolean): Baker {
  let began = 0;
  let plan: Plan | null = null;

  const finish = (cake: BuiltCake) => {
    plan = null;
    materials.pour.constant = 100;
    materials.clock.value = 100;
    cake.layers.forEach((l) => { l.visible = false; });
    if (cake.writing) { cake.writing.visible = true; (cake.writing.material as MeshBasicMaterial).opacity = 1; }
  };

  return {
    plan(before, after) {
      const all = () => true;
      const body = (s: CakeSpec) => JSON.stringify([s.shape, s.tiers, s.width, s.height, s.layers]);
      if (!before) return { kind: 'bake', fresh: all };
      if (body(before) !== body(after)) return { kind: 'touch', fresh: () => false };
      if (before.finish !== after.finish || before.border !== after.border) return { kind: 'ice', fresh: () => false };
      const added = after.decorations.filter((d) => !before.decorations.includes(d));
      const stood = before.character !== after.character || before.age !== after.age;
      const fresh = (t: Placed['topping']) => (t === 'figure' ? stood : t !== null && added.includes(t));
      return { kind: added.length || stood ? 'top' : 'touch', fresh };
    },
    start(cake, next, now) {
      finish(cake);
      if (still || next.kind === 'touch') return;
      plan = next;
      began = now;
      this.step(cake, now);
    },
    step(cake, now) {
      if (!plan) return false;
      const t = now - began;
      if (plan.kind !== 'bake') {
        const long = plan.kind === 'ice' ? POUR : DROP;
        const high = cake.height + 0.2;
        materials.pour.constant = plan.kind === 'ice' ? -high * (1 - smooth(t / POUR)) : 100;
        // However many toppings there are, the last one lands in time.
        materials.clock.value = plan.kind === 'ice' ? 100 : (t / DROP) * cake.falls;
        if (t > long) finish(cake);
        return true;
      }
      const each = Math.min(0.17, 1.5 / cake.layers.length);
      const iced = cake.layers.length * each + 0.3;
      const topped = iced + 0.55;
      cake.layers.forEach((layer, i) => {
        const age = t - i * each;
        layer.visible = t < topped && age > 0;
        const down = Math.min(1, Math.max(0, age / 0.26));
        layer.position.y = (1 - down * down) * 1.6;
        const squash = age > 0.26 ? Math.sin((age - 0.26) * 20) * Math.exp(-(age - 0.26) * 9) * 0.07 : 0;
        layer.scale.set(1 + squash, 1, 1 + squash);
      });
      // Icing starts above the cake and runs down to the stand.
      materials.pour.constant = -(cake.height + 0.2 - smooth((t - iced) / 0.6) * (cake.height + 0.2));
      materials.clock.value = Math.max(-0.01, t - topped);
      const done = topped + cake.falls;
      if (cake.writing) {
        const seen = smooth((t - done + 0.3) / 0.5);
        cake.writing.visible = seen > 0;
        (cake.writing.material as MeshBasicMaterial).opacity = seen;
      }
      if (t > done + 0.3) finish(cake);
      return true;
    },
    finish,
    busy: () => plan !== null,
  };
}
