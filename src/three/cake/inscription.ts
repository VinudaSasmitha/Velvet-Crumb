import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from 'three';

/** For Sinhala, Tamil and emoji, which our own fonts do not have. */
const OTHERS = '"Noto Sans Sinhala", "Iskoola Pota", "Noto Sans Tamil", sans-serif';

/** Splits long writing into two balanced lines. */
function lines(text: string): string[] {
  if ([...text].length <= 11 || !text.includes(' ')) return [text];
  const words = text.split(' ');
  let best = [text];
  let gap = Infinity;
  for (let i = 1; i < words.length; i++) {
    const pair = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
    const diff = Math.abs(pair[0]!.length - pair[1]!.length);
    if (diff < gap) { gap = diff; best = pair; }
  }
  return best;
}

/** Writes the message on a see-through picture and lays it on the cake. */
export async function inscription(text: string, width: number, colour: string, hand: string): Promise<Mesh<PlaneGeometry, MeshBasicMaterial>> {
  await document.fonts.load(`96px "${hand}"`, text).catch(() => undefined);
  const rows = lines(text);
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 320;
  const g = canvas.getContext('2d')!;
  g.fillStyle = g.strokeStyle = colour;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineWidth = 3;
  g.lineJoin = 'round';
  let size = rows.length > 1 ? 122 : 150;
  do g.font = `${size -= 2}px "${hand}", ${OTHERS}`;
  while (Math.max(...rows.map((r) => g.measureText(r).width)) > canvas.width - 40 && size > 24);
  rows.forEach((row, i) => {
    const y = canvas.height / 2 + (i - (rows.length - 1) / 2) * size * 1.14;
    g.strokeText(row, canvas.width / 2, y);
    g.fillText(row, canvas.width / 2, y);
  });
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  const mesh = new Mesh(new PlaneGeometry(width, width / 2), new MeshBasicMaterial({ map, transparent: true, depthWrite: false }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.renderOrder = 1;
  return mesh;
}
