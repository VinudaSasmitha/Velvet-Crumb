// The signature cakes. SAMPLE cakes and notes: change them to your own. Prices are added up from options.ts.
import type { Kind } from './kinds';
import { sandwich, type Design } from './options';

export interface CakeLayer {
  name: string;
  colour: string;
  /** Sponge is thick, filling is thin. */
  kind: 'sponge' | 'filling';
}

export type Finish = 'swirls' | 'drip' | 'berries' | 'flowers' | 'pearls' | 'ribbon' | 'cashews' | 'popcorn';

export interface SignatureCake {
  id: string;
  name: string;
  note: string;
  kinds: readonly Kind[];
  shape: 'round' | 'square';
  /** Height compared with a normal cake. */
  tall: number;
  /** Outside icing colour. Leave it out to show bare sides. */
  icing?: string;
  finish: Finish;
  accent: string;
  /** Bottom to top. */
  layers: CakeLayer[];
  /** Your own photo of this cake: put it in public/photos and write its name here, like 'blush.jpg'. */
  photo?: string;
  /** What "Make it yours" opens in the studio. */
  startWith: Partial<Design>;
}

const sponge = (name: string, colour: string): CakeLayer => ({ name, colour, kind: 'sponge' });
const filling = (name: string, colour: string): CakeLayer => ({ name, colour, kind: 'filling' });

const redVelvet = sponge('Red velvet sponge', '#9E1F2B');
const creamCheese = filling('Cream cheese', '#FFF4E4');
const chocolate = sponge('Chocolate sponge', '#4A2417');
const ganache = filling('Dark ganache', '#2A120B');
const vanilla = sponge('Vanilla sponge', '#EBC37F');
const lemon = sponge('Lemon sponge', '#F2D468');
const pistachio = sponge('Pistachio sponge', '#A9BC74');
const caramelSponge = sponge('Caramel sponge', '#C98945');
const buttercream = filling('Buttercream', '#FFF0D2');

export const signatureCakes: SignatureCake[] = [
  {
    id: 'blush-velvet', name: 'Blush Velvet', note: 'Soft cocoa with a gentle tang', kinds: ['love', 'birthday'],
    shape: 'round', tall: 1, icing: '#F1B3B5', finish: 'swirls', accent: '#9E1F2B',
    layers: [redVelvet, creamCheese, redVelvet, creamCheese],
    startWith: { shape: 'round', frosting: 'blush', ...sandwich('velvet', 'cheese'), border: 'crumbs', trim: '#9E1F2B', toppings: ['swirls'] },
  },
  {
    id: 'midnight-ganache', name: 'Midnight Ganache', note: 'Deep, silky, not too sweet', kinds: ['chocolate', 'birthday'],
    shape: 'round', tall: 1.35, icing: '#5A2F1E', finish: 'drip', accent: '#1F0D08',
    layers: [chocolate, ganache, chocolate, ganache],
    startWith: { shape: 'round', frosting: 'chocolate', ...sandwich('chocolate', 'ganache'), toppings: ['drip'] },
  },
  {
    id: 'strawberry-cloud', name: 'Strawberry Cloud', note: 'Light, fresh and fruity', kinds: ['fruit', 'birthday'],
    shape: 'round', tall: 1, finish: 'berries', accent: '#D21F33',
    layers: [vanilla, filling('Strawberry compote', '#C2243F'), filling('Whipped cream', '#FFF6E8'), vanilla],
    startWith: { shape: 'round', frosting: 'vanilla', finish: 'open', border: 'none', ...sandwich('vanilla', 'berry'), toppings: ['strawberries'] },
  },
  {
    id: 'lemon-meadow', name: 'Lemon Meadow', note: 'Bright lemon, sweet berries', kinds: ['fruit'],
    shape: 'square', tall: 0.95, icing: '#F7E5A0', finish: 'flowers', accent: '#E8899A',
    layers: [lemon, filling('Berry compote', '#A3214B'), buttercream, lemon],
    startWith: { shape: 'square', frosting: 'vanilla', colour: '#F7E5A0', ...sandwich('lemon', 'berry'), toppings: ['floral'] },
  },
  {
    id: 'pistachio-pearl', name: 'Pistachio Pearl', note: 'Nutty, creamy, elegant', kinds: ['wedding'],
    shape: 'round', tall: 1.05, icing: '#B4C78F', finish: 'pearls', accent: '#F4E6C8',
    layers: [pistachio, filling('White chocolate cream', '#FFF3DA'), pistachio],
    startWith: { shape: 'round', frosting: 'pistachio', ...sandwich('pistachio', 'buttercream'), border: 'pearls', trim: '#F4E6C8', toppings: [] },
  },
  {
    id: 'ribbon-memories', name: 'Ribbon Memories', note: 'A classic ribbon cake', kinds: ['classic', 'birthday'],
    shape: 'square', tall: 0.95, icing: '#FBEBD3', finish: 'ribbon', accent: '#F1A7B4',
    layers: [sponge('Pink butter sponge', '#EE9BAA'), buttercream, sponge('Green butter sponge', '#A9CC8E'), buttercream, sponge('Yellow butter sponge', '#F4D774')],
    startWith: { shape: 'square', frosting: 'vanilla', layers: ['#EE9BAA', '#A9CC8E', '#F4D774'].map((colour) => ({ sponge: 'butter' as const, colour })), fillings: ['buttercream', 'buttercream'], border: 'rainbow', toppings: [] },
  },
  {
    id: 'ceylon-love-cake', name: 'Ceylon Love Cake', note: 'Honey, cardamom and rose', kinds: ['classic', 'festive'],
    shape: 'square', tall: 0.6, finish: 'cashews', accent: '#F0D9A6',
    layers: [sponge('Semolina and cashew', '#B9742C')],
    startWith: { shape: 'square', frosting: 'vanilla', colour: '#C98945', ...sandwich('butter', 'buttercream'), border: 'none', toppings: ['cashews'] },
  },
  {
    id: 'salted-caramel-hug', name: 'Salted Caramel Hug', note: 'Buttery with a pinch of salt', kinds: ['classic'],
    shape: 'round', tall: 1.05, icing: '#F3DDB8', finish: 'popcorn', accent: '#B9601A',
    layers: [caramelSponge, filling('Salted caramel', '#A8561A'), filling('Cream', '#FFF3DA'), caramelSponge],
    startWith: { shape: 'round', frosting: 'vanilla', ...sandwich('butter', 'caramel'), trim: '#B9601A', toppings: ['drip', 'popcorn'] },
  },
];
