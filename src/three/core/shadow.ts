import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';

/** A soft painted shadow: far cheaper than real shadows. */
export function blobShadow(width: number, depth: number): Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const g = canvas.getContext('2d')!;
  const fade = g.createRadialGradient(32, 32, 4, 32, 32, 32);
  fade.addColorStop(0, 'rgba(90,45,35,0.38)');
  fade.addColorStop(1, 'rgba(90,45,35,0)');
  g.fillStyle = fade;
  g.fillRect(0, 0, 64, 64);
  const mesh = new Mesh(
    new PlaneGeometry(width, depth),
    new MeshBasicMaterial({ map: new CanvasTexture(canvas), transparent: true, depthWrite: false }),
  );
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}
