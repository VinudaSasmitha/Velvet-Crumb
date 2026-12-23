import { BufferAttribute, BufferGeometry, Color, Euler, Material, Matrix4, Mesh, Quaternion, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

type Triple = [number, number, number];

export interface Placement {
  at?: Triple;
  turn?: Triple;
  size?: Triple | number;
}

/** Colours a shape and moves it into place, ready to be merged with others. */
export function part(source: BufferGeometry, colour: string, place: Placement = {}): BufferGeometry {
  const geometry = source.index ? source.toNonIndexed() : source.clone();
  geometry.deleteAttribute('uv');
  const size = place.size ?? 1;
  geometry.applyMatrix4(
    new Matrix4().compose(
      new Vector3(...(place.at ?? [0, 0, 0])),
      new Quaternion().setFromEuler(new Euler(...(place.turn ?? [0, 0, 0]))),
      typeof size === 'number' ? new Vector3(size, size, size) : new Vector3(...size),
    ),
  );
  const c = new Color(colour);
  const count = geometry.getAttribute('position').count;
  const colours = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) colours.set([c.r, c.g, c.b], i * 3);
  geometry.setAttribute('color', new BufferAttribute(colours, 3));
  return geometry;
}

/** Joins many parts into one mesh, so the phone draws them in one go. */
export function merged(parts: BufferGeometry[], material: Material): Mesh {
  const geometry = mergeGeometries(parts);
  parts.forEach((p) => p.dispose());
  return new Mesh(geometry, material);
}

/** Tiny handmade dents. Depends only on position, so edges never split apart. */
export function wobble(geometry: BufferGeometry, amount: number): BufferGeometry {
  const p = geometry.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    p.setXYZ(
      i,
      x + Math.sin(y * 7 + z * 5) * amount,
      y + Math.sin(x * 6 + z * 8) * amount * 0.5,
      z + Math.sin(x * 5 + y * 9) * amount,
    );
  }
  return geometry;
}
