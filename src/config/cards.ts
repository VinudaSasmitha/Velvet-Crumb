// Everything a customer can choose for the video card and the candle surprise.
import type { Occasion } from './options';

export type Prop = 'bulbs' | 'awning' | 'bunting' | 'stars' | 'hearts' | 'balloons' | 'lanterns' | 'snow' | 'petals' | 'fireworks' | 'moon' | 'lamps' | 'clouds' | 'sun' | 'sparkle' | 'tree';
export const frames = ['none', 'gold', 'double', 'scallops', 'candy', 'hearts', 'flowers', 'lace', 'dots', 'ribbon'] as const;
export const parties = ['confetti', 'hearts', 'stars', 'petals', 'bubbles', 'none'] as const;
export type Frame = (typeof frames)[number];
export type Party = (typeof parties)[number];

export const frameNames: Record<Frame, string> = { none: 'No border', gold: 'Gold line', double: 'Double line', scallops: 'Scallops', candy: 'Candy stripe', hearts: 'Hearts', flowers: 'Flowers', lace: 'Lace', dots: 'Pearls', ribbon: 'Ribbon corners' };
export const partyNames: Record<Party, string> = { confetti: 'Confetti', hearts: 'Hearts', stars: 'Stars', petals: 'Petals', bubbles: 'Bubbles', none: 'Nothing' };

export interface Template {
  id: string;
  name: string;
  for: readonly Occasion[];
  from: string;
  to: string;
  ink: string;
  /** Border and small lights. */
  spark: string;
  frame: Frame;
  party: Party;
  tune: string;
  props: readonly Prop[];
  colours: readonly string[];
}

const warm = ['#c92a36', '#ffb45e', '#fbefdc', '#f1a3ae', '#a9c17f', '#f3be55'];
const love = ['#ff4d6d', '#ffd1dc', '#ffffff', '#c9184a'];
const gold = ['#f3be55', '#fff1d0', '#d99b3f', '#ffffff'];
const bright = ['#ff5d8f', '#ffd23f', '#3bceac', '#4f8fe0', '#ffffff', '#ff8c42'];

const t = (id: string, name: string, who: readonly Occasion[], [from, to, ink, spark]: readonly [string, string, string, string], frame: Frame, party: Party, tune: string, props: readonly Prop[], colours: readonly string[]): Template =>
  ({ id, name, for: who, from, to, ink, spark, frame, party, tune, props, colours });

export const templates: readonly [Template, ...Template[]] = [
  t('candles', 'Candle light', ['birthday'], ['#8a4519', '#190c10', '#fff0d8', '#ffb45e'], 'none', 'confetti', 'birthday', ['bulbs'], warm),
  t('balloons', 'Balloon party', ['birthday'], ['#fff3c9', '#ff9fb6', '#7a1b4a', '#ff5d8f'], 'dots', 'confetti', 'birthday', ['balloons', 'bunting'], bright),
  t('bluesky', 'Little one\'s birthday', ['birthday', 'baby'], ['#e6f7ff', '#8cc9f0', '#1d3f73', '#ffffff'], 'candy', 'stars', 'birthday', ['clouds', 'balloons'], bright),
  t('neon', 'Night party', ['birthday', 'newyear'], ['#7a2a8f', '#130a2a', '#fff0fb', '#ff7ad9'], 'double', 'stars', 'party', ['stars', 'balloons'], ['#ff7ad9', '#7afcff', '#fff36b', '#ffffff']),
  t('valentine', 'Valentine', ['valentine'], ['#ff5d73', '#6d0a26', '#fff0ee', '#ffc2cf'], 'hearts', 'hearts', 'romance', ['hearts'], love),
  t('sweetheart', 'Sweetheart', ['valentine', 'anniversary', 'engagement'], ['#ffe9ec', '#ef8fa6', '#7a0f33', '#e23a63'], 'lace', 'hearts', 'romance', ['hearts', 'petals'], love),
  t('rosenight', 'Roses at night', ['anniversary', 'valentine'], ['#7d1630', '#16060d', '#ffe7d6', '#f0b36a'], 'gold', 'petals', 'romance', ['petals', 'bulbs'], love),
  t('ivory', 'Ivory wedding', ['wedding', 'engagement'], ['#fffaf0', '#e4cfa8', '#5b3d1e', '#c9973f'], 'flowers', 'petals', 'wedding', ['petals', 'sparkle'], gold),
  t('garden', 'Garden wedding', ['wedding', 'mother'], ['#f3f8e6', '#9dbd8c', '#24452a', '#ffffff'], 'flowers', 'petals', 'wedding', ['petals', 'bulbs'], ['#ffffff', '#f9c6d2', '#d9ecc0']),
  t('proposal', 'She said yes', ['engagement'], ['#475a9e', '#0f1430', '#fff4dc', '#ffe1a0'], 'gold', 'hearts', 'romance', ['stars', 'hearts'], gold),
  t('baby', 'Hello baby', ['baby'], ['#fff6e3', '#bfe3d6', '#2f5f58', '#f7b7c5'], 'scallops', 'bubbles', 'lullaby', ['clouds', 'stars'], ['#f9c6d2', '#bfe0f5', '#fff3b8', '#ffffff']),
  t('graduate', 'Graduation', ['graduation'], ['#34478f', '#0c1230', '#fff4dc', '#f3be55'], 'double', 'stars', 'grand', ['stars', 'sparkle'], gold),
  t('congrats', 'Congratulations', ['congrats', 'graduation'], ['#a02c52', '#230a1c', '#fff2dd', '#ffcf6e'], 'gold', 'confetti', 'grand', ['fireworks'], warm),
  t('avurudu', 'Avurudu sun', ['avurudu'], ['#ffe27a', '#e2572b', '#5d1208', '#9e1022'], 'lace', 'petals', 'avurudu', ['sun', 'lamps'], ['#fff1b0', '#d7263d', '#ffffff', '#ff9a4d']),
  t('vesak', 'Vesak lanterns', ['vesak'], ['#3f5aa6', '#0b1230', '#fff6dd', '#ffd98a'], 'dots', 'none', 'calm', ['stars', 'lanterns'], ['#ffffff']),
  t('christmas', 'Christmas', ['christmas'], ['#2f7a4c', '#0a2618', '#fff6e6', '#f3be55'], 'candy', 'stars', 'jingle', ['snow', 'bulbs', 'tree'], ['#d7263d', '#ffffff', '#f3be55']),
  t('newyear', 'New Year', ['newyear', 'congrats'], ['#273469', '#070a1c', '#fff4d9', '#ffd76a'], 'gold', 'stars', 'auld', ['fireworks', 'stars'], gold),
  t('eid', 'Eid', ['eid'], ['#1f7a6d', '#06241f', '#fff6dd', '#f3cf7a'], 'gold', 'stars', 'calm', ['stars', 'moon', 'lanterns'], gold),
  t('deepavali', 'Deepavali', ['deepavali'], ['#9c2f86', '#210a2c', '#fff0d2', '#ffb03a'], 'scallops', 'confetti', 'avurudu', ['lamps', 'fireworks'], ['#ffb03a', '#ff5d8f', '#fff1b0', '#7afcff']),
  t('mother', 'For Amma', ['mother', 'thanks'], ['#fff1f3', '#f2b3c4', '#6b1636', '#d9466f'], 'flowers', 'petals', 'romance', ['petals'], love),
  t('father', 'For Thaththa', ['father', 'thanks'], ['#d9e6ea', '#5f8896', '#10303c', '#ffffff'], 'double', 'stars', 'grand', ['sparkle', 'bunting'], ['#1f6f8b', '#f3be55', '#ffffff']),
  t('awning', 'Shop awning', ['thanks', 'none'], ['#fdf0db', '#e6bf90', '#7a1b2a', '#b3222d'], 'none', 'confetti', 'velvet', ['awning'], warm),
  t('getwell', 'Get well soon', ['getwell'], ['#fffbe6', '#a8dcc0', '#1f5a48', '#ffb84d'], 'dots', 'bubbles', 'calm', ['sun', 'clouds'], ['#ffd98a', '#ffffff', '#f9c6d2']),
  t('dusk', 'Evening sky', ['none'], ['#56609e', '#11142c', '#fff0d8', '#ffd48a'], 'none', 'stars', 'velvet', ['stars', 'bulbs'], gold),
];

export const tunes = [
  { id: 'velvet', name: 'Velvet music box' },
  { id: 'birthday', name: 'Happy Birthday' },
  { id: 'romance', name: 'Romantic piano' },
  { id: 'wedding', name: 'Here Comes the Bride' },
  { id: 'party', name: 'Party beat' },
  { id: 'lullaby', name: 'Baby lullaby' },
  { id: 'grand', name: 'Well done!' },
  { id: 'avurudu', name: 'Festival drums' },
  { id: 'calm', name: 'Calm bells' },
  { id: 'jingle', name: 'Jingle Bells' },
  { id: 'auld', name: 'Auld Lang Syne' },
  { id: 'none', name: 'No music' },
] as const;

/** The customer's own look. It starts from a template and every part can be changed. */
export interface CardLook {
  template: string;
  back: string;
  ink: string;
  spark: string;
  frame: Frame;
  party: Party;
  tune: string;
}

export const lookOf = (x: Template): CardLook => ({ template: x.id, back: x.from, ink: x.ink, spark: x.spark, frame: x.frame, party: x.party, tune: x.tune });
/** Templates made for this day come first. */
export const templatesFor = (day: Occasion): Template[] => [...templates].sort((a, b) => Number(b.for.includes(day)) - Number(a.for.includes(day)));
