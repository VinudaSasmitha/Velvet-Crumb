import type { Chef } from './buildChef';

/** Breathing, blinking, head tilts and piping. `t` is time in seconds. */
export function poseChef(chef: Chef, t: number): void {
  chef.body.scale.y = 1 + Math.sin(t * 2.2) * 0.012;
  chef.head.position.y = 1.56 + Math.sin(t * 2.2) * 0.012;
  chef.head.rotation.z = Math.sin(t * 0.7) * 0.06;
  chef.head.rotation.y = -0.12 + Math.sin(t * 0.45) * 0.14;
  chef.pipingArm.rotation.x = -0.45 + Math.sin(t * 2.6) * 0.07;
  chef.pipingArm.rotation.z = 0.7 + Math.cos(t * 2.6) * 0.05;
  chef.root.position.y = -0.05 + Math.abs(Math.sin(t * 2.2)) * 0.018;
  const blink = t % 3.4;
  chef.eyes.scale.y = blink < 0.16 ? 0.12 : 1;
}
