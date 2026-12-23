import { Color, DoubleSide, Plane, Vector3, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, PMREMGenerator, Scene, type Texture, type WebGLRenderer } from 'three';

export interface Materials {
  clay: MeshStandardMaterial;
  icing: MeshStandardMaterial;
  /** The same two, but only drawn above `pour`: that is how icing runs down over the bare layers. */
  coat: MeshStandardMaterial;
  glaze: MeshStandardMaterial;
  pour: Plane;
  /** The same two again for toppings, which fall into place one by one as `clock` runs. */
  dropMatt: MeshStandardMaterial;
  dropShiny: MeshStandardMaterial;
  clock: { value: number };
}

/** Each corner carries the moment its piece lands, so hundreds of pieces fall in one drawing step. */
function falling(material: MeshStandardMaterial, clock: { value: number }): MeshStandardMaterial {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uClock = clock;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float wait;\nuniform float uClock;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float age = uClock - wait;
        float down = clamp(age / 0.38, 0.0, 1.0);
        transformed.y += age < 0.0 ? 500.0 : (1.0 - down * down) * 1.9;
        if (age > 0.38) transformed.y += abs(sin((age - 0.38) * 13.0)) * exp(-(age - 0.38) * 8.0) * 0.16;`);
  };
  return material;
}

/** A tiny pretend room: a warm window, an amber lamp and a dusk-blue wall. Shiny icing reflects it. */
export function shopReflections(renderer: WebGLRenderer): Texture {
  const room = new Scene();
  room.background = new Color('#2a1712');
  const panel = (colour: string, power: number, w: number, h: number, at: [number, number, number]) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(colour).multiplyScalar(power), side: DoubleSide }));
    m.position.set(...at);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  panel('#fff0da', 7, 5, 4, [-4, 5, 4]);
  panel('#ffb469', 5, 3, 5, [6, 2, -2]);
  panel('#6f83d8', 2.2, 4, 5, [-6, 1, -4]);
  panel('#ffd9ab', 1.4, 9, 9, [0, 7, 0]);
  const generator = new PMREMGenerator(renderer);
  const map = generator.fromScene(room, 0.03).texture;
  generator.dispose();
  return map;
}

/** Colour is stored in each shape's corners, so these few materials cover everything. */
export function createMaterials(): Materials {
  const make = (roughness: number, more = {}) => new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness, ...more });
  const pour = new Plane(new Vector3(0, 1, 0), 100);
  const clock = { value: 100 };
  return {
    clay: make(0.62), icing: make(0.22),
    coat: make(0.5, { clippingPlanes: [pour] }), glaze: make(0.18, { clippingPlanes: [pour] }), pour,
    dropMatt: falling(make(0.6), clock), dropShiny: falling(make(0.24), clock), clock,
  };
}
