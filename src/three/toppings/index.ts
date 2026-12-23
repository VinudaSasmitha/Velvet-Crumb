import type { BufferGeometry } from 'three';
import type { Topping } from '../../config/options';
import { bar, chip, cookie, curl, shard, truffle, wafer } from './chocolate';
import { almond, blueberries, cherry, citrus, kiwi, pistachio, raspberry } from './fruit';
import { cashew, flower, macaron, popcorn, swirl } from './small';
import { strawberry } from './strawberry';
import { butterfly, candle, donut, heartSweet, leaves, lollipop, marshmallows, meringue, rose, sprinkle, starSweet } from './sweets';

type Make = (i: number) => BufferGeometry[];
export interface ToppingLook {
  /** `tall` pieces stand at the back so they never hide the writing; `scatter` is sprinkled all over. */
  where: 'rim' | 'tall' | 'scatter';
  make: Make;
  /** How many to sprinkle. */
  many?: number;
}

const macarons = ['#F1A7B4', '#B9D39A', '#F4D079', '#C9A2C8'];
const petals = ['#F6B9C4', '#FFF1E0', '#F0889B', '#F8D9A0'];
const roses = ['#E0506F', '#F9C6D2', '#FFF1E0'];
const rim = (make: Make): ToppingLook => ({ where: 'rim', make });
const tall = (make: Make): ToppingLook => ({ where: 'tall', make });
const scatter = (many: number, make: Make): ToppingLook => ({ where: 'scatter', make, many });

/** How every topping looks and where it goes. Drip and gold leaf follow the cake's own surface, so they are made elsewhere. */
export const looks: Record<Exclude<Topping, 'drip' | 'goldleaf'>, ToppingLook> = {
  chips: scatter(60, chip), curls: rim(curl), shards: tall(shard), truffles: rim(truffle), bars: tall(bar), cookies: rim(cookie), wafers: tall(wafer),
  strawberries: rim((i) => strawberry({ size: 0.95 + (i % 3) * 0.08 })), raspberries: rim(raspberry), blueberries: rim(blueberries), cherries: rim(cherry),
  orange: rim(() => citrus('#F08A24', '#FFA63D', '#FFE9C9')), lemon: rim(() => citrus('#F2C81E', '#FFE45C', '#FFFBE3')), kiwi: rim(kiwi),
  macarons: rim((i) => macaron(macarons[i % 4]!)), donuts: rim(donut), lollipops: tall(lollipop), marshmallows: rim(marshmallows), meringues: rim(meringue),
  popcorn: rim((i) => [0, 1, 2].flatMap((k) => popcorn(i + k).map((g) => g.translate(Math.cos(k * 2.1) * 0.09, (k % 2) * 0.05, Math.sin(k * 2.1) * 0.09)))),
  swirls: rim((i) => swirl(i % 2 ? '#FFF3DE' : '#F9D9D2', 0.13)), sprinkles: scatter(110, sprinkle), hearts: rim(heartSweet), stars: rim(starSweet),
  cashews: scatter(44, () => cashew()), almonds: scatter(60, almond), pistachios: scatter(110, pistachio),
  floral: rim((i) => flower(petals[i % 4]!, 1.25)), roses: rim((i) => rose(roses[i % 3]!)), leaves: rim(leaves), butterflies: rim(butterfly), candles: tall(candle),
};
