import { BufferGeometry, LatheGeometry, SphereGeometry, Vector2 } from 'three';
import { part, type Placement } from '../core/parts';

const profile = [[0, 0], [0.07, 0.03], [0.14, 0.12], [0.17, 0.22], [0.14, 0.29], [0.07, 0.32], [0, 0.31]]
  .map(([x, y]) => new Vector2(x, y));

type Place = Placement & { size?: number };

/** A chubby strawberry with seeds and a leaf crown, standing on its tip. */
export function strawberry(place: Place): BufferGeometry[] {
  const parts = [part(new LatheGeometry(profile, 18), '#EC3355')];
  const seed = new SphereGeometry(0.012, 5, 4);
  for (let i = 0; i < 22; i++) {
    const angle = i * 2.4;
    const high = i % 2 === 0;
    const radius = high ? 0.166 : i % 4 === 1 ? 0.135 : 0.105;
    parts.push(part(seed, '#FFE29A', { at: [Math.cos(angle) * radius, high ? 0.21 : i % 4 === 1 ? 0.115 : 0.08, Math.sin(angle) * radius] }));
  }
  const leaf = new SphereGeometry(0.085, 8, 6);
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    parts.push(
      part(leaf, '#5E9B57', {
        at: [Math.cos(angle) * 0.07, 0.315, Math.sin(angle) * 0.07],
        turn: [0, -angle, 0.25],
        size: [1, 0.22, 0.45],
      }),
    );
  }
  seed.dispose();
  leaf.dispose();
  return parts.map((g) => placed(g, place));
}

/** Moves every piece of the finished berry together. */
function placed(geometry: BufferGeometry, { at = [0, 0, 0], turn = [0, 0, 0], size = 1 }: Place): BufferGeometry {
  return geometry.scale(size, size, size).rotateX(turn[0]).rotateZ(turn[2]).rotateY(turn[1]).translate(...at);
}
