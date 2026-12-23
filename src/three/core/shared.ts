import { ACESFilmicToneMapping, type Texture, WebGLRenderer } from 'three';
import { shopReflections } from './materials';

let renderer: WebGLRenderer | null = null;
let room: Texture | null = null;
const redraw = new Set<() => void>();

/** The one renderer (and its canvas) of the whole page. Sections take turns: whoever holds the canvas draws. */
export function sharedRenderer(): WebGLRenderer {
  if (renderer) return renderer;
  renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.localClippingEnabled = true;
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.display = 'block';
  // If the phone takes the graphics memory back, ask for it again and redraw.
  canvas.addEventListener('webglcontextlost', (event) => event.preventDefault());
  canvas.addEventListener('webglcontextrestored', () => {
    room = null;
    redraw.forEach((each) => each());
  });
  return renderer;
}

/** What shiny things reflect. */
export const reflections = (): Texture => (room ??= shopReflections(sharedRenderer()));

/** Called after the graphics memory came back. */
export function onRestored(each: () => void): void {
  redraw.add(each);
}
