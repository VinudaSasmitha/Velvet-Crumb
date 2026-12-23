import { AdditiveBlending, Color, DoubleSide, MeshStandardMaterial, NormalBlending, ShaderMaterial, type Texture, Vector3 } from 'three';

/** Shared by everything in the shop: seconds since it opened. */
export const clock = { value: 0 };

/** Where the warm lamps hang. Shiny things catch them, so highlights slide as you look around. */
const lamps = [[0, -0.9, 4.13], [-0.75, 1.5, 2.4], [0.8, 1.5, 2.4], [0, 1.9, 2.5], [0, -0.6, 3], [-4, -1.5, 2.9]].map((p) => new Vector3(...p));

/** Surfaces with the evening light already painted on. Only the shine is worked out live. */
export function painted(map: Texture, calm = 1): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: { map: { value: map }, lift: { value: 1 }, calm: { value: calm }, time: clock, lamps: { value: lamps } },
    vertexShader: `
      attribute float gloss;
      varying vec2 vUv; varying vec3 vAt; varying vec3 vN; varying float vGloss;
      void main() {
        vUv = uv; vGloss = gloss;
        vec4 at = modelMatrix * vec4(position, 1.0);
        vAt = at.xyz;
        vN = mat3(modelMatrix) * normal;
        gl_Position = projectionMatrix * viewMatrix * at;
      }`,
    fragmentShader: `
      uniform sampler2D map; uniform float lift; uniform float calm; uniform float time; uniform vec3 lamps[6];
      varying vec2 vUv; varying vec3 vAt; varying vec3 vN; varying float vGloss;
      void main() {
        vec3 paint = texture2D(map, vUv).rgb * lift;
        paint = mix(vec3(dot(paint, vec3(0.3, 0.6, 0.1))), paint, calm);
        vec3 see = normalize(cameraPosition - vAt);
        vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
        vec3 r = reflect(-see, n);
        float tight = mix(14.0, 90.0, vGloss);
        float shine = 0.0;
        for (int i = 0; i < 6; i++) {
          vec3 to = lamps[i] - vAt;
          float far = dot(to, to);
          shine += pow(max(dot(r, normalize(to)), 0.0), tight) / (1.0 + far * 0.35);
        }
        float edge = pow(1.0 - max(dot(n, see), 0.0), 4.0);
        float breath = 1.0 + 0.02 * sin(time * 2.1) + 0.012 * sin(time * 5.3);
        vec3 light = vec3(1.0, 0.68, 0.36) * shine * vGloss * 1.3;
        light += paint * edge * vGloss * 0.8;
        gl_FragColor = vec4(paint * breath + light, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

/** The chef and her cake: real light, colours in the corners, and how rough each spot is in the fourth number. */
export function living(): MeshStandardMaterial {
  const m = new MeshStandardMaterial({ roughness: 1, side: DoubleSide });
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 tint;\nvarying vec4 vTint;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTint = tint;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec4 vTint;')
      .replace('#include <color_fragment>', 'diffuseColor.rgb *= pow(vTint.rgb, vec3(2.2));')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vTint.a, 0.12, 1.0);')
      // Light that goes a little way into skin, cream and fruit comes back warm at the edges.
      .replace('#include <opaque_fragment>', `
        float rimAmount = pow(1.0 - max(dot(normalize(normal), normalize(vViewPosition)), 0.0), 3.0);
        outgoingLight += diffuseColor.rgb * vec3(1.0, 0.55, 0.3) * rimAmount * 0.55;
        #include <opaque_fragment>`);
  };
  return m;
}

const glowing = { transparent: true, depthWrite: false, blending: AdditiveBlending };

/** Soft light in the air around bulbs and flames, all in one drawing step. */
export function halo(): ShaderMaterial {
  return new ShaderMaterial({
    ...glowing,
    uniforms: { time: clock, high: { value: 800 } },
    vertexShader: `
      attribute float size; attribute float flame;
      uniform float time; uniform float high;
      varying float vPower;
      void main() {
        vec4 at = modelViewMatrix * vec4(position, 1.0);
        float dance = flame * (0.16 * sin(time * 9.0 + position.x * 40.0) + 0.1 * sin(time * 15.7 + position.y * 60.0));
        at.z += 0.08;
        gl_Position = projectionMatrix * at;
        gl_PointSize = min(size * (1.0 + dance) * high * projectionMatrix[1][1] / -at.z, 420.0);
        vPower = (0.34 + 0.6 * flame + dance) * smoothstep(0.15, 0.8, -at.z);
      }`,
    fragmentShader: `
      varying float vPower;
      void main() {
        float far = length(gl_PointCoord - 0.5) * 2.0;
        float soft = max(0.0, 1.0 - far);
        gl_FragColor = vec4(vec3(1.0, 0.5, 0.18) * (soft * soft * soft * 0.75 + pow(soft, 9.0) * 0.7) * vPower, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

/** Flour and dust that hang in the lamp light. */
export function flour(): ShaderMaterial {
  return new ShaderMaterial({
    ...glowing,
    uniforms: { time: clock, high: { value: 800 } },
    vertexShader: `
      attribute vec2 way;
      uniform float time; uniform float high;
      varying float vPower;
      void main() {
        float life = fract(way.x + time * way.y * 0.06);
        vec3 p = position + vec3(0.09 * sin(life * 7.0 + way.x * 30.0), 0.07 * cos(life * 5.0 + way.x * 50.0), life * 1.1);
        vec4 at = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * at;
        gl_PointSize = clamp(0.0075 * high * projectionMatrix[1][1] / -at.z, 1.0, high * 0.009);
        vPower = sin(life * 3.1416) * (0.35 + 0.65 * abs(sin(time * 0.7 + way.x * 20.0))) * smoothstep(0.7, 1.3, -at.z);
      }`,
    fragmentShader: `
      varying float vPower;
      void main() {
        float soft = max(0.0, 1.0 - length(gl_PointCoord - 0.5) * 2.0);
        gl_FragColor = vec4(vec3(1.0, 0.86, 0.66) * soft * soft * vPower * 0.75, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

/** Window glass: a slanted gleam that slides when you move, and a little evening sky. */
export function glass(): ShaderMaterial {
  return new ShaderMaterial({
    ...glowing, side: DoubleSide,
    uniforms: {},
    vertexShader: `
      varying vec3 vAt; varying vec2 vUv;
      void main() {
        vec4 at = modelMatrix * vec4(position, 1.0);
        vAt = at.xyz; vUv = uv;
        gl_Position = projectionMatrix * viewMatrix * at;
      }`,
    fragmentShader: `
      varying vec3 vAt; varying vec2 vUv;
      void main() {
        vec3 see = normalize(vAt - cameraPosition);
        float slide = vAt.x * 1.1 + vAt.z * 0.75 + see.x * 5.0;
        float band = smoothstep(0.62, 0.7, fract(slide * 0.42)) * smoothstep(0.98, 0.86, fract(slide * 0.42));
        float thin = smoothstep(0.42, 0.45, fract(slide * 0.42)) * smoothstep(0.52, 0.49, fract(slide * 0.42));
        float edge = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x) * smoothstep(0.0, 0.1, vUv.y) * smoothstep(1.0, 0.7, vUv.y);
        gl_FragColor = vec4(vec3(0.5, 0.6, 0.9) * (0.012 + (band * 0.05 + thin * 0.035) * edge), 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

/** A soft patch of light (behind the sign, on the doorstep), or of shade with `dark`. */
export function patch(colour: string, power: number, dark = false): ShaderMaterial {
  return new ShaderMaterial({
    ...glowing, side: DoubleSide, ...(dark && { blending: NormalBlending }),
    uniforms: { colour: { value: new Color(colour) }, power: { value: power } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform vec3 colour; uniform float power; varying vec2 vUv;
      void main() {
        float soft = max(0.0, 1.0 - length((vUv - 0.5) * 2.0));
        gl_FragColor = ${dark ? 'vec4(colour, min(1.0, soft * power))' : 'vec4(colour * soft * soft * power, 1.0)'};
        #include <colorspace_fragment>
      }`,
  });
}
