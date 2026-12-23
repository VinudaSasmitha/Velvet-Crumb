// More cakes for the counter, all built from the studio's own choices. SAMPLE names and notes: change them to your own.
// The price of each one is added up from options.ts, so the card and the studio always agree.
import { defaultDesign, find, frostings, sandwich, type Design } from './options';
import type { Kind } from './kinds';

export interface ReadyCake {
  id: string;
  name: string;
  note: string;
  kinds: readonly Kind[];
  design: Design;
}

/** A cake starts plain. Its icing follows the frosting unless a colour is given. */
export const baked = (d: Partial<Design>): Design => ({ ...defaultDesign, toppings: [], colour: find(frostings, d.frosting ?? 'vanilla').colour, occasion: 'none', ...d });

const cake = (id: string, name: string, note: string, kinds: Kind[], design: Partial<Design>): ReadyCake => ({ id, name, note, kinds, design: baked(design) });

export const readyCakes: ReadyCake[] = [
  // Everyday
  cake('butter-classic', 'Old School Butter', 'The one from every childhood', ['classic', 'birthday'], { ...sandwich('butter', 'buttercream'), trim: '#C98234', toppings: ['swirls'] }),
  cake('chocolate-classic', 'Everyday Chocolate', 'Chocolate, more chocolate, done', ['classic', 'chocolate', 'birthday'], { frosting: 'chocolate', ...sandwich('chocolate', 'buttercream'), trim: '#F6E7CB', toppings: ['curls'] }),
  cake('little-treat', 'Little Treat', 'Half a kilo, just for us', ['classic', 'fruit'], { size: '0.5', ...sandwich('vanilla', 'buttercream', 2), toppings: ['strawberries'] }),
  cake('coffee-break', 'Coffee Break', 'Strong coffee, soft cream', ['classic'], { colour: '#C98945', ...sandwich('coffee', 'buttercream'), trim: '#5A2F1E', toppings: ['curls'] }),
  // Birthday and kids
  cake('rainbow-party', 'Rainbow Party', 'Every colour in one slice', ['birthday', 'kids'], { occasion: 'birthday', layers: ['#F58FB0', '#FFC24D', '#7FD3D0', '#C9A2E0'].map((colour) => ({ sponge: 'vanilla', colour })), fillings: ['buttercream', 'buttercream', 'buttercream'], colour: '#FFF6E8', border: 'rainbow', toppings: ['lollipops', 'sprinkles'] }),
  cake('teddy-picnic', 'Teddy Picnic', 'A bear guarding the strawberries', ['kids', 'birthday'], { occasion: 'birthday', colour: '#FFE08A', ...sandwich('butter', 'buttercream'), trim: '#5A2F1E', character: 'teddy', toppings: ['drip', 'strawberries'] }),
  cake('unicorn-dream', 'Unicorn Dream', 'Lilac clouds and sugar stars', ['kids', 'birthday'], { occasion: 'birthday', colour: '#C9A2E0', ...sandwich('ribbon', 'buttercream'), border: 'rainbow', character: 'unicorn', toppings: ['stars'] }),
  cake('dino-garden', 'Dino Garden', 'A baby dino in the leaves', ['kids', 'birthday'], { occasion: 'birthday', frosting: 'pistachio', colour: '#B4C78F', ...sandwich('chocolate', 'buttercream'), finish: 'freckle', trim: '#5E9B57', character: 'dino', toppings: ['leaves'] }),
  cake('panda-nap', 'Panda Nap', 'Black, white and very sleepy', ['kids', 'chocolate'], { colour: '#FFF6E8', ...sandwich('chocolate', 'buttercream'), finish: 'dots', trim: '#1D1B22', character: 'panda', toppings: ['cookies'] }),
  cake('robot-lab', 'Robot Lab', 'For small inventors', ['kids', 'birthday'], { occasion: 'birthday', shape: 'square', colour: '#4F8FE0', ...sandwich('vanilla', 'buttercream'), trim: '#FFC24D', character: 'robot', toppings: ['stars'] }),
  cake('kitty-tea-party', 'Kitty Tea Party', 'Pink icing, whiskers included', ['kids', 'birthday'], { occasion: 'birthday', frosting: 'blush', ...sandwich('vanilla', 'berry'), border: 'rosettes', trim: '#FFF6E8', character: 'kitty', toppings: ['hearts'] }),
  cake('first-birthday', 'First Birthday', 'One candle, one bunny, many photos', ['birthday', 'kids'], { occasion: 'birthday', colour: '#A7C7F2', ...sandwich('vanilla', 'buttercream'), border: 'pearls', trim: '#FFF6E8', character: 'bunny', age: '1', toppings: ['macarons'] }),
  cake('golden-21', 'Golden Twenty-One', 'Dark icing, gold everywhere', ['birthday', 'chocolate'], { occasion: 'birthday', colour: '#1D1B22', ...sandwich('chocolate', 'ganache'), border: 'pearls', trim: '#DDB56C', age: '21', toppings: ['goldleaf'] }),
  cake('donut-shop', 'Donut Shop', 'Mini donuts on a pink drip', ['birthday', 'kids'], { occasion: 'birthday', colour: '#FFF6E8', ...sandwich('vanilla', 'caramel'), trim: '#F58FB0', toppings: ['drip', 'donuts', 'sprinkles'] }),
  // Love
  cake('be-mine', 'Be Mine', 'A red heart covered in roses', ['love'], { occasion: 'valentine', shape: 'heart', frosting: 'blush', colour: '#D7263D', border: 'rosettes', trim: '#F9C6D2', toppings: ['roses', 'hearts'] }),
  cake('berry-kiss', 'Berry Kiss', 'Lace edges and fresh raspberries', ['love', 'fruit'], { occasion: 'anniversary', shape: 'laceheart', frosting: 'blush', ...sandwich('velvet', 'berry'), trim: '#FFF6E8', toppings: ['raspberries'] }),
  cake('rose-letter', 'Rose Letter', 'Soft pink, a little gold', ['love', 'birthday'], { occasion: 'anniversary', shape: 'heart', frosting: 'blush', ...sandwich('vanilla', 'cheese'), trim: '#FFF6E8', toppings: ['strawberries', 'goldleaf'] }),
  cake('amma', 'For Amma', 'A flower she can eat', ['love', 'fruit'], { occasion: 'mother', shape: 'flower6', frosting: 'blush', ...sandwich('lemon', 'berry'), border: 'pearls', trim: '#FFF6E8', toppings: ['floral'] }),
  // Wedding
  cake('garden-wedding', 'Garden Vows', 'Two tiers, flowers all the way up', ['wedding'], { occasion: 'wedding', build: 'two', size: '3', colour: '#FFF6E8', ...sandwich('vanilla', 'cheese'), border: 'pearls', trim: '#FFF6E8', toppings: ['floral', 'goldleaf'] }),
  cake('pearl-promise', 'Pearl Promise', 'Three tiers of roses and pearls', ['wedding'], { occasion: 'wedding', build: 'three', size: '5', colour: '#FFF6E8', ...sandwich('fruit', 'buttercream'), border: 'pearls', trim: '#F4E6C8', toppings: ['roses'] }),
  cake('golden-hour', 'Golden Hour', 'Champagne icing for the engagement', ['wedding', 'love'], { occasion: 'engagement', build: 'two', size: '3', frosting: 'gold', ...sandwich('butter', 'caramel'), border: 'rosettes', trim: '#FFF6E8', toppings: ['goldleaf'] }),
  // Chocolate
  cake('triple-chocolate', 'Triple Chocolate', 'Tall, dark and full of truffles', ['chocolate', 'birthday'], { build: 'tall', frosting: 'chocolate', ...sandwich('chocolate', 'ganache', 4), trim: '#2A120B', toppings: ['drip', 'shards', 'truffles'] }),
  cake('cookie-mountain', 'Cookie Mountain', 'Cream cookies and chocolate squares', ['chocolate', 'kids'], { colour: '#FFF6E8', ...sandwich('chocolate', 'buttercream'), trim: '#3A1810', toppings: ['drip', 'bars', 'cookies'] }),
  cake('hazelnut-heaven', 'Hazelnut Heaven', 'Hazelnut cream and crisp wafers', ['chocolate'], { colour: '#C98945', ...sandwich('chocolate', 'hazelnut'), trim: '#3A1810', toppings: ['drip', 'wafers', 'almonds'] }),
  // Fruit
  cake('mango-sunshine', 'Mango Sunshine', 'Mango cream, bright as noon', ['fruit'], { colour: '#FFC24D', ...sandwich('vanilla', 'mango'), trim: '#FFF6E8', toppings: ['orange'] }),
  cake('passion-island', 'Passion Island', 'Coconut, passion fruit and kiwi', ['fruit'], { colour: '#FFF6E8', ...sandwich('coconut', 'passion'), trim: '#B4C78F', toppings: ['kiwi', 'leaves'] }),
  cake('berry-basket', 'Berry Basket', 'Three berries, no room for more', ['fruit', 'birthday'], { ...sandwich('vanilla', 'berry'), toppings: ['strawberries', 'raspberries', 'blueberries'] }),
  // Festive
  cake('avurudu-morning', 'Avurudu Morning', 'Butter cake, cashews and red beads', ['festive', 'classic'], { occasion: 'avurudu', shape: 'flower12', frosting: 'gold', ...sandwich('butter', 'buttercream'), border: 'pearls', trim: '#9E1F2B', toppings: ['cashews'] }),
  cake('christmas-morning', 'Christmas Morning', 'Rich fruit cake with cherries', ['festive', 'classic'], { occasion: 'christmas', colour: '#FFF6E8', ...sandwich('fruit', 'buttercream'), finish: 'dots', trim: '#D7263D', toppings: ['cherries', 'leaves'] }),
  cake('midnight-countdown', 'Midnight Countdown', 'Navy sky, gold stars', ['festive', 'chocolate'], { occasion: 'newyear', frosting: 'navy', ...sandwich('chocolate', 'caramel'), border: 'pearls', trim: '#DDB56C', toppings: ['stars', 'goldleaf'] }),
  cake('vesak-lotus', 'Vesak Lotus', 'White petals, soft lilac', ['festive'], { occasion: 'vesak', shape: 'lotus8', colour: '#C9A2E0', ...sandwich('coconut', 'buttercream'), trim: '#FFF6E8', toppings: ['floral'] }),
  cake('cap-and-gown', 'Cap and Gown', 'For the one who finished', ['festive', 'chocolate'], { occasion: 'graduation', shape: 'square', frosting: 'navy', ...sandwich('chocolate', 'ganache'), border: 'pearls', trim: '#DDB56C', toppings: ['stars', 'goldleaf'] }),
];
