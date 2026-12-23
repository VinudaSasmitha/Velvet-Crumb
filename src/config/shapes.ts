// Every cake shape, with its price in rupees (paid once per cake). SAMPLE PRICES: change them to your own.
import { ownDraw, isOwn } from '../lib/ownShape';
import { bakeOutline, both, box, cog, curve, petals, polygon, read, silhouette, star, type Blob, type Draw, type Outline } from '../lib/outlines';

export const shapeGroups = ['Classic', 'Hearts', 'Flowers', 'Stars', 'Animals', 'Party', 'Things'] as const;
export type ShapeGroup = (typeof shapeGroups)[number];

export interface ShapeOption {
  id: string;
  name: string;
  group: ShapeGroup;
  price: number;
  /** The smallest cake this shape can be cut from. */
  minKg: number;
  draw: Draw;
  /** How soft the corners are. */
  soft: number;
}

const list: ShapeOption[] = [];
const add = (group: ShapeGroup, price: number, soft: number, shapes: readonly (readonly [id: string, name: string, draw: Draw])[]) =>
  shapes.forEach(([id, name, draw]) => list.push({ id, name, group, price, soft, draw, minKg: price >= 800 ? 1 : 0.5 }));

const heart = (wide = 1, tall = 1, dent = 5) => curve((t) => [Math.sin(t) ** 3 * wide, ((13 * Math.cos(t) - dent * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16 + 0.1) * tall]);
const wave = (n: number, deep: number): Draw => (a) => 1 - deep + deep * Math.abs(Math.sin((a * n) / 2)) ** 0.7;

add('Classic', 0, 0, [['round', 'Round', () => 1]]);
add('Classic', 250, 5, [
  ['square', 'Square', box(1, 1, 9)], ['softsquare', 'Soft square', box(1, 1, 4)], ['rectangle', 'Rectangle', box(1.25, 0.85, 9)],
  ['longbox', 'Long box', box(1.5, 0.75, 9)], ['oval', 'Oval', box(1.2, 0.85, 2)], ['longoval', 'Long oval', box(1.4, 0.75, 2)],
  ['egg', 'Egg', silhouette([0, -0.15, 0.85], [0, 0.1, 0.78, 1.05])], ['pillow', 'Pillow', both(box(1, 1, 9), petals(4, 0.12, 1, Math.PI / 4))],
  ['almond', 'Almond', silhouette([[-1.35, 0], [-0.8, 0.52], [0, 0.78], [0.8, 0.52], [1.35, 0], [0.8, -0.52], [0, -0.78], [-0.8, -0.52]])],
  ['drop', 'Water drop', silhouette([0, -0.25, 0.8], [[-0.7, 0.12], [0, 1.35], [0.7, 0.12]])], ['arch', 'Arch', silhouette([0, 0.15, 0.85], [[-0.85, 0.15], [0.85, 0.15], [0.85, -0.95], [-0.85, -0.95]])],
  ['halfmoon', 'Half round', silhouette([[-1.2, -0.45], [1.2, -0.45], [1.12, 0.05], [0.85, 0.45], [0.45, 0.7], [0, 0.78], [-0.45, 0.7], [-0.85, 0.45], [-1.12, 0.05]])],
]);
add('Classic', 300, 7, [
  ['triangle', 'Triangle', polygon(3)], ['diamond', 'Diamond', silhouette([[0, 1.25], [0.95, 0], [0, -1.25], [-0.95, 0]])], ['pentagon', 'Pentagon', polygon(5)],
  ['hexagon', 'Hexagon', polygon(6)], ['heptagon', 'Seven sides', polygon(7)], ['octagon', 'Octagon', polygon(8)], ['decagon', 'Ten sides', polygon(10)],
  ['kite', 'Kite', silhouette([[0, 0.85], [0.85, 0.25], [0, -1.3], [-0.85, 0.25]])], ['gem', 'Gem', silhouette([[-0.65, 0.75], [0.65, 0.75], [1.15, 0.2], [0, -1.15], [-1.15, 0.2]])],
]);
add('Hearts', 500, 9, [
  ['heart', 'Heart', heart()], ['wideheart', 'Wide heart', heart(1.25, 0.9)], ['tallheart', 'Tall heart', heart(0.9, 1.2)], ['puffyheart', 'Puffy heart', silhouette([-0.48, 0.32, 0.6], [0.48, 0.32, 0.6], [[-1.02, 0.1], [0, -1.05], [1.02, 0.1]])],
]);
add('Hearts', 650, 3, [
  ['laceheart', 'Lace heart', both(heart(), wave(26, 0.09))], ['ruffleheart', 'Ruffle heart', both(heart(), wave(16, 0.14))], ['loveheart', 'Heart with wings', silhouette([-0.4, 0.3, 0.5], [0.4, 0.3, 0.5], [[-0.85, 0.1], [0, -0.9], [0.85, 0.1]], [-1.1, 0.35, 0.42, 0.26], [1.1, 0.35, 0.42, 0.26], [-1, 0.02, 0.3, 0.2], [1, 0.02, 0.3, 0.2])],
]);
add('Flowers', 450, 4, [
  ['clover3', 'Three-leaf clover', petals(3, 0.5, 0.6)], ['clover4', 'Four-leaf clover', petals(4, 0.5, 0.6)], ['flower5', 'Five petals', petals(5, 0.36, 0.7)], ['flower6', 'Six petals', petals(6, 0.33, 0.7)],
  ['flower7', 'Seven petals', petals(7, 0.3, 0.7)], ['flower8', 'Daisy', petals(8, 0.28, 0.7)], ['flower10', 'Marigold', petals(10, 0.22, 0.7)], ['flower12', 'Sunflower', petals(12, 0.2, 1.2)],
  ['lotus5', 'Temple flower', petals(5, 0.45, 1.5)], ['lotus6', 'Water lily', petals(6, 0.42, 1.8)], ['lotus8', 'Lotus', petals(8, 0.4, 2)], ['lotus10', 'Dahlia', petals(10, 0.32, 2)],
  ['tulip', 'Tulip', silhouette([0, -0.3, 0.82, 0.7], [[-0.82, -0.2], [-0.86, 0.95], [-0.4, 0.45], [0, 1.1], [0.4, 0.45], [0.86, 0.95], [0.82, -0.2]])],
]);
add('Flowers', 350, 1, [
  ['scallop12', 'Scalloped round', wave(12, 0.12)], ['scallop20', 'Fluted round', wave(20, 0.08)], ['scallop32', 'Lace round', wave(32, 0.06)],
  ['scallopsquare', 'Scalloped square', both(box(1, 1, 7), wave(20, 0.1))], ['scallopoval', 'Scalloped oval', both(box(1.2, 0.85, 2), wave(18, 0.1))],
]);
add('Stars', 500, 4, [
  ['star4', 'North star', star(4, 0.45)], ['star5', 'Star', star(5, 0.5)], ['star6', 'Six-point star', star(6, 0.6)], ['star7', 'Seven-point star', star(7, 0.62)], ['star8', 'Eight-point star', star(8, 0.68)],
  ['star10', 'Party star', star(10, 0.74)], ['star12', 'Sunburst', star(12, 0.76)], ['star16', 'Bright sun', star(16, 0.82)],
  ['snowflake', 'Snowflake', both(star(6, 0.55), petals(12, 0.2, 0.8))], ['compass', 'Compass', (a) => Math.max(star(4, 0.32)(a), star(4, 0.3, Math.PI / 4)(a) * 0.72)],
]);
add('Stars', 450, 16, [['softstar4', 'Soft four-point', star(4, 0.5)], ['softstar5', 'Soft star', star(5, 0.55)], ['softstar6', 'Soft six-point', star(6, 0.62)], ['cog8', 'Little cog', cog(8, 0.24)]]);
add('Stars', 450, 2, [['cog12', 'Cog wheel', cog(12, 0.18)]]);
add('Animals', 900, 3, [
  ['cat', 'Cat', silhouette([0, -0.1, 0.95, 0.85], [[-0.88, 0.1], [-0.85, 1.1], [-0.2, 0.66]], [[0.88, 0.1], [0.85, 1.1], [0.2, 0.66]])], ['bear', 'Bear', silhouette([0, -0.08, 0.92], [-0.72, 0.72, 0.36], [0.72, 0.72, 0.36])],
  ['mouse', 'Mouse', silhouette([0, -0.2, 0.8], [-0.78, 0.65, 0.5], [0.78, 0.65, 0.5])], ['bunny', 'Bunny', silhouette([0, -0.3, 0.78], [-0.34, 0.85, 0.23, 0.68], [0.34, 0.85, 0.23, 0.68])],
  ['dog', 'Puppy', silhouette([0, 0, 0.8, 0.85], [-0.86, -0.02, 0.27, 0.6], [0.86, -0.02, 0.27, 0.6], [0, -0.5, 0.5, 0.42])], ['pig', 'Piglet', silhouette([0, -0.05, 0.95, 0.85], [[-0.85, 0.35], [-0.75, 0.98], [-0.25, 0.7]], [[0.85, 0.35], [0.75, 0.98], [0.25, 0.7]])],
  ['frog', 'Frog', silhouette([0, -0.15, 1.05, 0.75], [-0.5, 0.55, 0.36], [0.5, 0.55, 0.36])], ['owl', 'Owl', silhouette([0, -0.1, 0.8, 0.98], [[-0.78, 0.2], [-0.72, 1.15], [0, 0.72], [0.72, 1.15], [0.78, 0.2]])],
  ['fox', 'Fox', silhouette([[-0.95, 1.05], [-0.38, 0.62], [0.38, 0.62], [0.95, 1.05], [1, 0.05], [0, -1.05], [-1, 0.05]])], ['fish', 'Fish', silhouette([0.15, 0, 1.0, 0.68], [[-0.5, 0], [-1.35, 0.7], [-1.15, 0], [-1.35, -0.7]])],
  ['butterfly', 'Butterfly', silhouette([-0.68, 0.45, 0.56, 0.58], [0.68, 0.45, 0.56, 0.58], [-0.52, -0.52, 0.42, 0.46], [0.52, -0.52, 0.42, 0.46], [0, 0, 0.2, 0.8])], ['turtle', 'Turtle', silhouette([0, 0, 0.88, 0.8], [0, 0.98, 0.28, 0.34], [-0.78, 0.62, 0.26], [0.78, 0.62, 0.26], [-0.78, -0.62, 0.24], [0.78, -0.62, 0.24])],
  ['elephant', 'Elephant', silhouette([0, 0.05, 0.62, 0.78], [-0.86, 0.15, 0.48, 0.62], [0.86, 0.15, 0.48, 0.62], [0, -0.85, 0.2, 0.5])], ['chick', 'Chick', silhouette([0, -0.1, 0.9], [0, 0.9, 0.16, 0.28], [-0.95, -0.1, 0.3, 0.22], [0.95, -0.1, 0.3, 0.22])],
]);
add('Party', 800, 2, [
  ['crown', 'Crown', silhouette([[-0.95, -0.7], [-1.12, 0.65], [-0.52, 0.12], [0, 0.98], [0.52, 0.12], [1.12, 0.65], [0.95, -0.7]])], ['balloon', 'Balloon', silhouette([0, 0.18, 0.86, 0.98], [[-0.16, -0.7], [-0.24, -1.1], [0.24, -1.1], [0.16, -0.7]])],
  ['giftbox', 'Gift box', silhouette([[-0.9, -0.9], [-0.9, 0.55], [0.9, 0.55], [0.9, -0.9]], [-0.36, 0.76, 0.38, 0.27], [0.36, 0.76, 0.38, 0.27])], ['cupcake', 'Cupcake', silhouette([[-0.62, -0.95], [-0.84, 0], [0.84, 0], [0.62, -0.95]], [0, 0.12, 0.95, 0.45], [0, 0.48, 0.66, 0.42], [0, 0.85, 0.3, 0.3])],
  ['bell', 'Bell', silhouette([0, 0.3, 0.6, 0.72], [[-0.6, 0.3], [-0.98, -0.72], [0.98, -0.72], [0.6, 0.3]], [0, -0.78, 0.25])], ['tree', 'Christmas tree', silhouette([[0, 1.3], [0.48, 0.55], [0.3, 0.55], [0.78, -0.12], [0.5, -0.12], [1, -0.85], [-1, -0.85], [-0.5, -0.12], [-0.78, -0.12], [-0.3, 0.55], [-0.48, 0.55]], [[-0.2, -0.8], [-0.2, -1.12], [0.2, -1.12], [0.2, -0.8]])],
  ['bow', 'Ribbon bow', silhouette([[-1.25, 0.72], [-0.15, 0.24], [0.15, 0.24], [1.25, 0.72], [1.25, -0.72], [0.15, -0.24], [-0.15, -0.24], [-1.25, -0.72]], [0, 0, 0.33])], ['pumpkin', 'Pumpkin', silhouette([-0.55, -0.08, 0.5, 0.72], [0.55, -0.08, 0.5, 0.72], [0, -0.08, 0.55, 0.8], [[-0.12, 0.6], [-0.08, 1.02], [0.18, 1.02], [0.12, 0.6]])],
  ['lantern', 'Vesak lantern', silhouette([[0, 1.2], [0.55, 0.72], [0.95, 0], [0.55, -0.72], [0, -1.2], [-0.55, -0.72], [-0.95, 0], [-0.55, 0.72]])], ['trophy', 'Trophy', silhouette([[-0.68, 0.95], [0.68, 0.95], [0.5, -0.1], [0.18, -0.42], [0.5, -0.98], [-0.5, -0.98], [-0.18, -0.42], [-0.5, -0.1]], [-0.78, 0.48, 0.3], [0.78, 0.48, 0.3])],
]);
add('Things', 800, 2, [
  ['house', 'House', silhouette([[-0.85, -0.85], [-0.85, 0.25], [-1.08, 0.25], [0, 1.12], [1.08, 0.25], [0.85, 0.25], [0.85, -0.85]])], ['castle', 'Castle', silhouette([[-1, -0.85], [-1, 0.85], [-0.62, 0.85], [-0.62, 0.45], [-0.25, 0.45], [-0.25, 0.8], [0.25, 0.8], [0.25, 0.45], [0.62, 0.45], [0.62, 0.85], [1, 0.85], [1, -0.85]])],
  ['cloud', 'Cloud', silhouette([-0.68, -0.18, 0.5], [0.72, -0.18, 0.47], [-0.22, 0.28, 0.58], [0.35, 0.18, 0.5], [0, -0.3, 0.7, 0.4])], ['shield', 'Shield', silhouette([[-0.88, 0.85], [0, 1], [0.88, 0.85], [0.84, -0.1], [0.5, -0.7], [0, -1.1], [-0.5, -0.7], [-0.84, -0.1]])],
  ['icecream', 'Ice cream', silhouette([0, 0.45, 0.72], [[-0.62, 0.15], [0, -1.35], [0.62, 0.15]])], ['rocket', 'Rocket', silhouette([0, 0.15, 0.46, 1.1], [[-0.4, -0.2], [-0.9, -0.95], [-0.32, -0.72]], [[0.4, -0.2], [0.9, -0.95], [0.32, -0.72]])],
  ['car', 'Car', silhouette([[-1.2, -0.35], [-1.2, 0.12], [-0.72, 0.2], [-0.42, 0.68], [0.42, 0.68], [0.78, 0.2], [1.2, 0.08], [1.2, -0.35]], [-0.65, -0.38, 0.28], [0.65, -0.38, 0.28])], ['shirt', 'T-shirt', silhouette([[-0.6, -0.95], [-0.6, 0.2], [-0.95, -0.02], [-1.2, 0.42], [-0.5, 0.88], [0.5, 0.88], [1.2, 0.42], [0.95, -0.02], [0.6, 0.2], [0.6, -0.95]])],
  ['dress', 'Dress', silhouette([[-0.42, 0.98], [-0.28, 0.2], [-0.95, -0.95], [0.95, -0.95], [0.28, 0.2], [0.42, 0.98]])], ['handbag', 'Handbag', silhouette([[-0.85, 0.2], [-1.02, -0.85], [1.02, -0.85], [0.85, 0.2]], [0, 0.25, 0.52, 0.62])],
  ['apple', 'Apple', silhouette([-0.36, -0.05, 0.62, 0.82], [0.36, -0.05, 0.62, 0.82], [0.2, 0.95, 0.3, 0.16])], ['pear', 'Pear', silhouette([0, -0.35, 0.82, 0.72], [0, 0.45, 0.46, 0.62])], ['leaf', 'Leaf', silhouette([[0, 1.25], [0.55, 0.62], [0.78, 0], [0.5, -0.62], [0.08, -0.95], [0.08, -1.28], [-0.08, -1.28], [-0.08, -0.95], [-0.5, -0.62], [-0.78, 0], [-0.55, 0.62]])],
  ['mushroom', 'Mushroom', silhouette([0, 0.2, 1.05, 0.72], [[-0.36, 0], [-0.42, -0.98], [0.42, -0.98], [0.36, 0]])], ['bottle', 'Baby bottle', silhouette([[-0.58, -1], [-0.58, 0.28], [-0.34, 0.55], [0.34, 0.55], [0.58, 0.28], [0.58, -1]], [0, 0.82, 0.24, 0.36])],
  ['mitten', 'Mitten', silhouette([0.08, 0.2, 0.62, 0.85], [[-0.5, -1], [-0.52, 0.2], [0.68, 0.2], [0.62, -1]], [-0.72, 0.02, 0.36, 0.3])], ['bat', 'Cricket bat', silhouette([[-0.36, -1.25], [-0.36, 0.35], [-0.13, 0.55], [-0.13, 1.3], [0.13, 1.3], [0.13, 0.55], [0.36, 0.35], [0.36, -1.25]])],
  ['teacup', 'Teacup', silhouette([[-0.82, 0.55], [-0.66, -0.35], [-0.3, -0.78], [0.3, -0.78], [0.66, -0.35], [0.82, 0.55]], [0.88, 0.05, 0.36, 0.34])], ['puzzle', 'Puzzle piece', silhouette([[-0.75, -0.75], [-0.75, 0.75], [0.75, 0.75], [0.75, -0.75]], [0, 0.88, 0.27], [0.88, 0, 0.27])],
  ['camera', 'Camera', silhouette([[-1.1, -0.68], [-1.1, 0.5], [-0.45, 0.5], [-0.3, 0.82], [0.3, 0.82], [0.45, 0.5], [1.1, 0.5], [1.1, -0.68]])],
]);

add('Party', 800, 2, [
  ['candy', 'Wrapped candy', silhouette([0, 0, 0.7], [[-0.4, 0], [-1.3, 0.55], [-1.15, 0], [-1.3, -0.55]], [[0.4, 0], [1.3, 0.55], [1.15, 0], [1.3, -0.55]])], ['snowman', 'Snowman', silhouette([0, -0.42, 0.82, 0.76], [0, 0.6, 0.52], [[-0.36, 0.95], [-0.36, 1.32], [0.36, 1.32], [0.36, 0.95]])],
  ['gradcap', 'Graduation cap', silhouette([[-1.35, 0.3], [0, 0.88], [1.35, 0.3], [0, -0.25]], [[-0.72, 0.1], [-0.72, -0.55], [0, -0.78], [0.72, -0.55], [0.72, 0.1]])], ['ring', 'Diamond ring', silhouette([0, -0.3, 0.86], [[-0.4, 0.5], [-0.55, 0.92], [-0.28, 1.2], [0.28, 1.2], [0.55, 0.92], [0.4, 0.5]])],
  ['umbrella', 'Umbrella', silhouette([[-1.2, 0], [-1.08, 0.45], [-0.75, 0.82], [0, 1.05], [0.75, 0.82], [1.08, 0.45], [1.2, 0], [0.6, 0.12], [-0.6, 0.12]], [[-0.13, 0], [-0.13, -1.1], [0.13, -1.1], [0.13, 0]])],
]);
add('Animals', 900, 3, [
  ['teddy', 'Teddy bear', silhouette([0, -0.2, 0.66, 0.72], [0, 0.72, 0.46], [-0.4, 1.12, 0.2], [0.4, 1.12, 0.2], [-0.74, 0.12, 0.34, 0.24], [0.74, 0.12, 0.34, 0.24], [-0.52, -0.88, 0.3], [0.52, -0.88, 0.3])], ['whale', 'Whale', silhouette([-0.15, 0, 0.95, 0.62], [[0.5, 0.1], [1.05, 0.72], [1.2, 0.35], [1.45, 0.4], [1.1, -0.15], [0.6, -0.3]])],
  ['shell', 'Sea shell', silhouette([[-0.35, -0.72], [-0.3, -0.98], [0.3, -0.98], [0.35, -0.72]], ...[-64, -40, -13, 13, 40, 64].map((d): Blob => [Math.sin((d * Math.PI) / 180) * 0.8, Math.cos((d * Math.PI) / 180) * 0.8 - 0.35, 0.3]), [0, -0.2, 0.78, 0.6])],
]);
add('Things', 800, 2, [
  ['bulb', 'Light bulb', silhouette([0, 0.3, 0.8], [[-0.5, -0.2], [-0.36, -1.05], [0.36, -1.05], [0.5, -0.2]])], ['flame', 'Flame', silhouette([0, -0.35, 0.76], [[-0.74, -0.2], [-0.5, 0.55], [-0.22, 0.3], [0.08, 1.35], [0.45, 0.6], [0.6, 0.75], [0.74, -0.2]])],
  ['plane', 'Aeroplane', silhouette([0, 0.05, 0.24, 1.25], [[-0.1, 0.4], [-1.3, -0.15], [-1.3, -0.42], [0, -0.12], [1.3, -0.42], [1.3, -0.15], [0.1, 0.4]], [[-0.1, -0.7], [-0.52, -1.1], [0.52, -1.1], [0.1, -0.7]])], ['boat', 'Sail boat', silhouette([[-1.15, -0.25], [-0.72, -0.85], [0.72, -0.85], [1.15, -0.25]], [[-0.8, -0.28], [0.05, 1.2], [0.82, -0.28]])],
  ['bus', 'Bus', silhouette([[-1.2, -0.45], [-1.2, 0.62], [1.05, 0.62], [1.2, 0.1], [1.2, -0.45]], [-0.65, -0.48, 0.25], [0.65, -0.48, 0.25])], ['pineapple', 'Pineapple', silhouette([0, -0.3, 0.62, 0.82], [[-0.2, 0.4], [-0.6, 1.0], [-0.22, 0.85], [0, 1.35], [0.22, 0.85], [0.6, 1.0], [0.2, 0.4]])],
  ['guitar', 'Guitar', silhouette([0, -0.65, 0.66, 0.52], [0, 0.02, 0.5, 0.42], [[-0.13, 0.2], [-0.13, 1.3], [0.13, 1.3], [0.13, 0.2]])],
]);

export const shapes: readonly ShapeOption[] = list;

/** SAMPLE PRICE for a shape the customer draws. */
export const ownShape = { name: 'Your own drawing', price: 750, minKg: 1 } as const;

/** Any shape by its id, also one drawn by a customer. */
export function shapeFor(id: string): ShapeOption {
  if (isOwn(id)) return { id, ...ownShape, group: 'Things', soft: 9, draw: ownDraw(id) };
  return shapes.find((s) => s.id === id) ?? shapes[0]!;
}

const baked = new Map<string, Float32Array>();

/** The edge of a shape. Measured the first time it is needed. */
export function outlineFor(id: string, radius: number): Outline {
  const shape = shapeFor(id);
  let table = baked.get(shape.id);
  if (!table) {
    table = bakeOutline(shape.draw, shape.soft);
    // Only the latest drawings are kept: there can be hundreds while someone is drawing.
    if (isOwn(id)) for (const old of [...baked.keys()].filter(isOwn).slice(0, -6)) baked.delete(old);
    baked.set(shape.id, table);
  }
  return read(table, radius);
}
