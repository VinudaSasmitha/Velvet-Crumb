// Everything a customer can choose, with its price in rupees.
// SAMPLE PRICES, set near what everyday Sri Lankan bakeries charge (checked December 2026: a plain 1 kg cake about Rs. 1,950,
// a chocolate one about Rs. 2,800). Change the numbers to your real ones. Shapes have theirs in shapes.ts.

export const sizes = [
  { id: '0.5', kg: 0.5, name: '500 g', serves: 'about 4 to 5', price: 1400 },
  { id: '1', kg: 1, name: '1 kg', serves: 'about 8 to 10', price: 2600 },
  { id: '1.5', kg: 1.5, name: '1.5 kg', serves: 'about 12 to 15', price: 3850 },
  { id: '2', kg: 2, name: '2 kg', serves: 'about 16 to 20', price: 5000 },
  { id: '2.5', kg: 2.5, name: '2.5 kg', serves: 'about 20 to 25', price: 6200 },
  { id: '3', kg: 3, name: '3 kg', serves: 'about 25 to 30', price: 7350 },
  { id: '4', kg: 4, name: '4 kg', serves: 'about 35 to 40', price: 9700 },
  { id: '5', kg: 5, name: '5 kg', serves: 'about 45 to 50', price: 12000 },
  { id: '6', kg: 6, name: '6 kg', serves: 'about 55 to 60', price: 14300 },
] as const;

/** How the cake is built up. Paid once per cake. `minKg` is the smallest size it can be. */
export const builds = [
  { id: 'classic', name: 'Classic', price: 0, minKg: 0.5 },
  { id: 'tall', name: 'Tall', price: 400, minKg: 1 },
  { id: 'two', name: 'Two-Tier', price: 2250, minKg: 3 },
  { id: 'three', name: 'Three-Tier', price: 4250, minKg: 4 },
] as const;

/** Paid once per cake. */
export const frostings = [
  { id: 'vanilla', name: 'Vanilla Cream', price: 0, colour: '#F6E7CB' },
  { id: 'blush', name: 'Pastel Blush', price: 0, colour: '#F1B3B5' },
  { id: 'pistachio', name: 'Pistachio', price: 200, colour: '#B4C78F' },
  { id: 'navy', name: 'Midnight Navy', price: 250, colour: '#2A3560' },
  { id: 'chocolate', name: 'Belgian Chocolate', price: 300, colour: '#5A2F1E' },
  { id: 'gold', name: 'Champagne Gold', price: 600, colour: '#DDB56C' },
] as const;

/** Little sugar-paste friends that sit on the cake. All our own, so nobody else's character is copied. */
export const characters = [
  { id: 'none', name: 'No character', price: 0 },
  { id: 'kitty', name: 'Kitty', price: 750 },
  { id: 'teddy', name: 'Teddy', price: 750 },
  { id: 'bunny', name: 'Bunny', price: 750 },
  { id: 'panda', name: 'Panda', price: 750 },
  { id: 'puppy', name: 'Puppy', price: 750 },
  { id: 'piglet', name: 'Piglet', price: 750 },
  { id: 'froggy', name: 'Froggy', price: 750 },
  { id: 'chick', name: 'Chick', price: 750 },
  { id: 'lion', name: 'Little lion', price: 900 },
  { id: 'unicorn', name: 'Unicorn', price: 900 },
  { id: 'dino', name: 'Baby dino', price: 900 },
  { id: 'elephant', name: 'Baby elephant', price: 900 },
  { id: 'robot', name: 'Robot', price: 900 },
] as const;
/** Paid once for a gold number on top, like 5 or 21. */
export const AGE_PRICE = 300;

/** Quick colours. The colour box beside them gives every other colour. */
export const colours = [
  '#FFF6E8', '#F6E7CB', '#FFE08A', '#FFC24D', '#FF9A4D', '#F2684A', '#D7263D', '#9E1F2B', '#F1B3B5', '#F58FB0', '#E0508F', '#C9A2E0',
  '#8B5FBF', '#4B2E83', '#A7C7F2', '#4F8FE0', '#2A3560', '#7FD3D0', '#1F8A8A', '#B4C78F', '#5E9B57', '#2F5D3A', '#C98945', '#5A2F1E', '#2A120B', '#9AA0A8', '#1D1B22', '#DDB56C',
] as const;
/** Paid once when the icing is a colour you mixed yourself. */
export const OWN_COLOUR_PRICE = 150;

export const finishes = [
  { id: 'plain', name: 'Smooth', price: 0 },
  { id: 'open', name: 'Open sides', price: 0 },
  { id: 'ombre', name: 'Ombre fade', price: 350 },
  { id: 'stripes', name: 'Stripes', price: 450 },
  { id: 'dots', name: 'Polka dots', price: 400 },
  { id: 'freckle', name: 'Speckled', price: 250 },
] as const;

export const borders = [
  { id: 'shells', name: 'Cream shells', price: 0 },
  { id: 'none', name: 'No border', price: 0 },
  { id: 'pearls', name: 'Sugar pearls', price: 250 },
  { id: 'rosettes', name: 'Rosettes', price: 350 },
  { id: 'rainbow', name: 'Pastel rainbow', price: 350 },
  { id: 'crumbs', name: 'Crumb edge', price: 200 },
] as const;

/** Paid per kilogram. */
export const sponges = [
  { id: 'vanilla', name: 'Madagascar Vanilla', price: 0, colour: '#EBC37F' },
  { id: 'chocolate', name: 'Belgian Chocolate', price: 250, colour: '#4A2417' },
  { id: 'lemon', name: 'Lemon Berry', price: 250, colour: '#F2D468' },
  { id: 'velvet', name: 'Red Velvet', price: 300, colour: '#9E1F2B' },
  { id: 'butter', name: 'Butter Cake', price: 0, colour: '#F0D08A' },
  { id: 'ribbon', name: 'Pink Ribbon', price: 150, colour: '#EE9BAA' },
  { id: 'coffee', name: 'Coffee', price: 200, colour: '#A06A3C' },
  { id: 'coconut', name: 'Coconut', price: 200, colour: '#F7EBD2' },
  { id: 'orange', name: 'Orange', price: 200, colour: '#F5B04C' },
  { id: 'pistachio', name: 'Pistachio', price: 400, colour: '#A9BC74' },
  { id: 'fruit', name: 'Rich Fruit', price: 450, colour: '#6B3A20' },
] as const;

/** Paid per kilogram. */
export const fillings = [
  { id: 'buttercream', name: 'Vanilla Buttercream', price: 0, colour: '#FBEBCB' },
  { id: 'cheese', name: 'Cream Cheese', price: 250, colour: '#FFF7EA' },
  { id: 'berry', name: 'Berry Compote', price: 250, colour: '#A3214B' },
  { id: 'ganache', name: 'Chocolate Ganache', price: 300, colour: '#2E150D' },
  { id: 'caramel', name: 'Salted Caramel', price: 250, colour: '#B9601A' },
  { id: 'lemoncurd', name: 'Lemon Curd', price: 250, colour: '#F7D648' },
  { id: 'mango', name: 'Mango Cream', price: 300, colour: '#FFB347' },
  { id: 'hazelnut', name: 'Hazelnut Cream', price: 350, colour: '#7A4A2A' },
  { id: 'passion', name: 'Passion Fruit', price: 300, colour: '#F0A830' },
] as const;

/** Paid once per cake. Choose as many as you like. */
export const toppings = [
  { id: 'drip', name: 'Drip', price: 400, group: 'Chocolate' },
  { id: 'chips', name: 'Chocolate chips', price: 250, group: 'Chocolate' },
  { id: 'curls', name: 'Chocolate curls', price: 350, group: 'Chocolate' },
  { id: 'shards', name: 'Chocolate shards', price: 450, group: 'Chocolate' },
  { id: 'truffles', name: 'Truffles', price: 600, group: 'Chocolate' },
  { id: 'bars', name: 'Chocolate squares', price: 450, group: 'Chocolate' },
  { id: 'cookies', name: 'Cream cookies', price: 450, group: 'Chocolate' },
  { id: 'wafers', name: 'Wafer rolls', price: 400, group: 'Chocolate' },
  { id: 'strawberries', name: 'Strawberries', price: 750, group: 'Fruit' },
  { id: 'raspberries', name: 'Raspberries', price: 800, group: 'Fruit' },
  { id: 'blueberries', name: 'Blueberries', price: 800, group: 'Fruit' },
  { id: 'cherries', name: 'Cherries', price: 500, group: 'Fruit' },
  { id: 'orange', name: 'Orange slices', price: 350, group: 'Fruit' },
  { id: 'lemon', name: 'Lemon slices', price: 350, group: 'Fruit' },
  { id: 'kiwi', name: 'Kiwi slices', price: 450, group: 'Fruit' },
  { id: 'macarons', name: 'Macarons', price: 900, group: 'Sweets' },
  { id: 'donuts', name: 'Mini donuts', price: 750, group: 'Sweets' },
  { id: 'lollipops', name: 'Lollipops', price: 450, group: 'Sweets' },
  { id: 'marshmallows', name: 'Marshmallows', price: 300, group: 'Sweets' },
  { id: 'meringues', name: 'Meringue kisses', price: 350, group: 'Sweets' },
  { id: 'popcorn', name: 'Caramel popcorn', price: 300, group: 'Sweets' },
  { id: 'swirls', name: 'Cream swirls', price: 250, group: 'Sweets' },
  { id: 'sprinkles', name: 'Rainbow sprinkles', price: 200, group: 'Sweets' },
  { id: 'hearts', name: 'Sugar hearts', price: 250, group: 'Sweets' },
  { id: 'stars', name: 'Sugar stars', price: 250, group: 'Sweets' },
  { id: 'cashews', name: 'Cashews', price: 400, group: 'Nuts' },
  { id: 'almonds', name: 'Almond flakes', price: 400, group: 'Nuts' },
  { id: 'pistachios', name: 'Pistachio crumbs', price: 450, group: 'Nuts' },
  { id: 'floral', name: 'Floral', price: 800, group: 'Decoration' },
  { id: 'roses', name: 'Cream roses', price: 900, group: 'Decoration' },
  { id: 'leaves', name: 'Green leaves', price: 250, group: 'Decoration' },
  { id: 'butterflies', name: 'Butterflies', price: 450, group: 'Decoration' },
  { id: 'goldleaf', name: 'Gold Leaf', price: 1000, group: 'Decoration' },
  { id: 'candles', name: 'Candles', price: 150, group: 'Decoration' },
] as const;
export const toppingGroups = ['Chocolate', 'Fruit', 'Sweets', 'Nuts', 'Decoration'] as const;

export const occasions = [
  { id: 'birthday', name: 'Birthday', writing: 'Happy Birthday' },
  { id: 'valentine', name: "Valentine's Day", writing: 'I Love You' },
  { id: 'anniversary', name: 'Anniversary', writing: 'To Us' },
  { id: 'wedding', name: 'Wedding', writing: 'Happily Ever After' },
  { id: 'engagement', name: 'Engagement', writing: 'She Said Yes' },
  { id: 'baby', name: 'Baby', writing: 'Hello Little One' },
  { id: 'graduation', name: 'Graduation', writing: 'You Did It' },
  { id: 'congrats', name: 'Congratulations', writing: 'Congratulations' },
  { id: 'avurudu', name: 'Avurudu', writing: 'සුභ අලුත් අවුරුද්දක්' },
  { id: 'vesak', name: 'Vesak', writing: 'Happy Vesak' },
  { id: 'christmas', name: 'Christmas', writing: 'Merry Christmas' },
  { id: 'newyear', name: 'New Year', writing: 'Happy New Year' },
  { id: 'eid', name: 'Eid', writing: 'Eid Mubarak' },
  { id: 'deepavali', name: 'Deepavali', writing: 'Happy Deepavali' },
  { id: 'mother', name: "Mother's Day", writing: 'Love You Amma' },
  { id: 'father', name: "Father's Day", writing: 'Love You Thaththa' },
  { id: 'thanks', name: 'Thank you', writing: 'Thank You' },
  { id: 'getwell', name: 'Get well soon', writing: 'Get Well Soon' },
  { id: 'none', name: 'Just because', writing: '' },
] as const;

/** Paid per kilogram. */
export const EGG_FREE_PER_KG = 150;
export const WRITING_MAX = 24;

/** A cake has two to seven sponge layers. The first few are in the price; each one more is paid once. */
export const LAYERS = { min: 2, max: 7, free: { normal: 3, tall: 4 }, extraPrice: 200 } as const;
/** Paid once for every sponge layer dyed in a colour of your own. */
export const DYED_LAYER_PRICE = 100;

/** How the words on the cake are written. Free. Sinhala and Tamil words use the phone's own letters. */
export const hands = [
  { id: 'script', name: 'Curly icing', font: 'Parisienne' },
  { id: 'bakery', name: 'Bakery sign', font: 'Berkshire Swash' },
  { id: 'flow', name: 'Flowing', font: 'Grand Hotel' },
  { id: 'round', name: 'Round and fun', font: 'Fredoka' },
] as const;
/** Days of notice you need before a cake is collected. */
export const MIN_NOTICE_DAYS = 3;
/** SAMPLE TIMES: change them to your own opening hours. */
export const pickupTimes = ['Morning (9 to 12)', 'Afternoon (12 to 4)', 'Evening (4 to 7)'] as const;

/** One of the ids in shapes.ts, or a shape the customer drew, like own-kkkk... */
export type Shape = string;
export type Build = (typeof builds)[number]['id'];
export type Finish = (typeof finishes)[number]['id'];
export type Character = (typeof characters)[number]['id'];
export type Border = (typeof borders)[number]['id'];
export type Size = (typeof sizes)[number]['id'];
export type Frosting = (typeof frostings)[number]['id'];
export type Sponge = (typeof sponges)[number]['id'];
export type Filling = (typeof fillings)[number]['id'];
export type Hand = (typeof hands)[number]['id'];
export type Topping = (typeof toppings)[number]['id'];
export type Occasion = (typeof occasions)[number]['id'];

export interface CakeLayer {
  sponge: Sponge;
  /** A food colour like #F1B3B5, or nothing for the sponge's own colour. */
  colour: string;
}

export interface Design {
  occasion: Occasion;
  shape: Shape;
  build: Build;
  size: Size;
  frosting: Frosting;
  /** Icing and trim (drip, border) colours, like #F1B3B5. */
  colour: string;
  trim: string;
  finish: Finish;
  border: Border;
  /** Sponge layers from the bottom up, and what is spread between them (always one fewer). */
  layers: CakeLayer[];
  fillings: Filling[];
  toppings: Topping[];
  character: Character;
  /** Up to three digits, or nothing. */
  age: string;
  writing: string;
  hand: Hand;
  /** The colour of the words, or nothing to choose one that is easy to read. */
  ink: string;
}

/** The same sponge and filling all the way up. */
export const sandwich = (sponge: Sponge, filling: Filling, count: number = LAYERS.free.normal): Pick<Design, 'layers' | 'fillings'> => ({
  layers: Array.from({ length: count }, () => ({ sponge, colour: '' })),
  fillings: Array.from({ length: count - 1 }, () => filling),
});

export const defaultDesign: Design = {
  occasion: 'birthday',
  shape: 'round',
  build: 'classic',
  size: '1',
  frosting: 'vanilla',
  colour: '#F6E7CB',
  trim: '#3A1810',
  finish: 'plain',
  border: 'shells',
  ...sandwich('velvet', 'cheese'),
  toppings: ['drip', 'strawberries'],
  character: 'none',
  age: '',
  writing: '',
  hand: 'script',
  ink: '',
};

export function find<T extends { id: string }>(list: readonly T[], id: string): T {
  return list.find((item) => item.id === id) ?? list[0]!;
}
