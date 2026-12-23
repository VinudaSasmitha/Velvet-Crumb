import { BufferAttribute, BufferGeometry } from 'three';

export interface ShopPiece {
  name: string;
  points: number;
  corners: number;
  low: [number, number, number];
  span: [number, number, number];
  /** Which painted picture it wears. Pieces without one carry their colour in their corners. */
  map?: 'street' | 'room';
}
/** Name, place and size of a light that glows in the air. */
export type Glow = [string, number, number, number, number];
export interface ShopHead {
  glows: Glow[];
  pieces: ShopPiece[];
  /** x, y, resting height, three turns and the size of each strawberry. */
  berries?: number[][];
  cake?: { at: [number, number, number]; top: number; size: number };
}

async function unzipped(url: string): Promise<ArrayBuffer> {
  const answer = await fetch(url);
  if (!answer.ok || !answer.body) throw new Error('The shop did not arrive.');
  const packed = await answer.arrayBuffer();
  const start = new Uint8Array(packed, 0, 2);
  if (start[0] !== 0x1f || start[1] !== 0x8b) return packed;
  return new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

/** Reads the file made by blender/web_file.py: every column holds the steps between neighbours. */
export async function readShop(url: string): Promise<{ head: ShopHead; shapes: Map<string, BufferGeometry> }> {
  const data = await unzipped(url);
  const bytes = new Uint8Array(data);
  const line = bytes.indexOf(10);
  const head = JSON.parse(new TextDecoder().decode(bytes.subarray(0, line))) as ShopHead;
  let at = line + 1;
  const column = <T extends Uint8Array | Uint16Array | Uint32Array>(Kind: { new (b: ArrayBuffer): T; BYTES_PER_ELEMENT: number }, count: number): T => {
    const size = count * Kind.BYTES_PER_ELEMENT;
    const steps = new Kind(data.slice(at, at + size));
    at += size;
    for (let i = 1; i < count; i++) steps[i] = steps[i]! + steps[i - 1]!;
    return steps;
  };
  const shapes = new Map<string, BufferGeometry>();
  for (const piece of head.pieces) {
    await new Promise((next) => setTimeout(next)); // let taps and scrolling through between pieces
    const n = piece.points;
    const place = new Float32Array(n * 3);
    for (let k = 0; k < 3; k++) {
      const c = column(Uint16Array, n);
      for (let i = 0; i < n; i++) place[i * 3 + k] = piece.low[k]! + (c[i]! / 65535) * piece.span[k]!;
    }
    const mix = <T extends Uint8Array | Uint16Array>(Kind: { new (b: ArrayBuffer): T; BYTES_PER_ELEMENT: number }, wide: number): T => {
      const all = new Kind(new ArrayBuffer(n * wide * Kind.BYTES_PER_ELEMENT));
      for (let k = 0; k < wide; k++) {
        const c = column(Kind, n);
        for (let i = 0; i < n; i++) all[i * wide + k] = c[i]!;
      }
      return all;
    };
    const shape = new BufferGeometry();
    shape.setAttribute('position', new BufferAttribute(place, 3));
    shape.setAttribute('normal', new BufferAttribute(new Int8Array(mix(Uint8Array, 3).buffer), 3, true));
    if (piece.map) {
      shape.setAttribute('uv', new BufferAttribute(mix(Uint16Array, 2), 2, true));
      shape.setAttribute('gloss', new BufferAttribute(mix(Uint8Array, 1), 1, true));
    } else {
      shape.setAttribute('tint', new BufferAttribute(mix(Uint8Array, 4), 4, true));
    }
    shape.setIndex(new BufferAttribute(column(Uint32Array, piece.corners), 1));
    shapes.set(piece.name, shape);
  }
  return { head, shapes };
}
