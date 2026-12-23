import { describe, expect, it } from 'vitest';
import { defaultDesign, sandwich, type Design } from '../../src/config/options';
import { outlineFor, shapes } from '../../src/config/shapes';
import { designFromHash, designToHash, fitSize } from '../../src/lib/designLink';
import { addLayer, dropLayer, moveLayer } from '../../src/lib/layers';
import { angleOf, fromId, isOwn, mirrored, POINTS, toId, trace } from '../../src/lib/ownShape';
import { giftFromHash, giftToHash } from '../../src/lib/giftLink';
import { money, priceLines, totalPrice } from '../../src/lib/price';
import { load, save } from '../../src/lib/storage';
import { checkOrder, earliestDate, orderMessage, whatsappLink, type OrderDetails } from '../../src/lib/whatsapp';

const heart: Design = {
  ...defaultDesign,
  occasion: 'anniversary', shape: 'heart', size: '2', frosting: 'blush', colour: '#F1B3B5', ...sandwich('velvet', 'cheese'),
  toppings: ['strawberries', 'goldleaf'], writing: 'You & me? 100% ❤️',
};
const tiers: Design = {
  ...defaultDesign, colour: '#2A3560',
  occasion: 'wedding', shape: 'round', build: 'two', size: '4', frosting: 'navy', ...sandwich('chocolate', 'ganache'),
  toppings: ['macarons', 'goldleaf'], writing: '',
};
const order: OrderDetails = {
  name: 'Nimali & Kasun', phone: '071 234 5678', date: '2027-01-10', delivery: true, area: 'Galle #2',
  eggFree: false, allergies: 'nuts', notes: 'Call first\nplease', time: 'Evening (4 to 7)', photo: true,
};

describe('price', () => {
  it('matches the two worked examples', () => {
    expect(totalPrice(heart)).toBe(8350);
    expect(totalPrice(tiers)).toBe(16300);
  });
  it('charges egg-free for every kilogram', () => expect(totalPrice(heart, true)).toBe(8650));
  it('the lines add up and free choices are left out', () => {
    const lines = priceLines(heart);
    expect(lines.reduce((s, l) => s + l.amount, 0)).toBe(8350);
    expect(lines.map((l) => l.label)).not.toContain('Pastel Blush');
  });
  it('charges for a mixed colour, a friend and a number', () => {
    expect(totalPrice({ ...heart, colour: '#123456', character: 'kitty', age: '5' })).toBe(8350 + 150 + 750 + 300);
  });
  it('writes rupees with commas', () => expect([money(800), money(12500), money(1234567)]).toEqual(['Rs. 800', 'Rs. 12,500', 'Rs. 1,234,567']));
});

describe('WhatsApp order', () => {
  it('keeps special characters safe inside the link', () => {
    const text = orderMessage(heart, order, 'https://x.lk/#cake=1');
    const url = new URL(whatsappLink(text));
    expect(url.pathname).toBe('/94740614273');
    expect(url.searchParams.get('text')).toBe(text);
    expect(text).toContain('Writing: "You & me? 100% ❤️"');
    expect(text).toContain('Delivery: Galle #2');
    expect(text).toContain('Notes: Call first please');
    expect(text).toContain('- Heart shape: Rs. 500');
    expect(text).toContain('Date: 2027-01-10, Evening (4 to 7)');
    expect(text).toContain('sample photo');
    expect(text).toContain('Estimated total: Rs. 8,350 (delivery not included)');
  });
  it('checks what is missing', () => {
    expect(checkOrder(order, '2027-01-01')).toEqual({});
    expect(Object.keys(checkOrder({ ...order, name: ' ', phone: '12', date: '2026-01-01', area: '' }, '2027-01-01'))).toEqual(['name', 'phone', 'date', 'area']);
  });
  it('counts notice days over a new year', () => expect(earliestDate(3, new Date(2026, 11, 30))).toBe('2027-01-02'));
});

describe('layers', () => {
  const mixed: Design = { ...heart, ...addLayer({ layers: [{ sponge: 'velvet', colour: '' }, { sponge: 'chocolate', colour: '#12AB34' }, { sponge: 'vanilla', colour: '' }], fillings: ['cheese', 'ganache'] }) };
  it('adds, moves and removes', () => {
    expect(mixed.layers.map((l) => l.sponge)).toEqual(['velvet', 'chocolate', 'vanilla', 'vanilla']);
    expect(mixed.fillings).toEqual(['cheese', 'ganache', 'ganache']);
    expect(moveLayer(mixed.layers, 0, 2).map((l) => l.sponge)).toEqual(['chocolate', 'vanilla', 'velvet', 'vanilla']);
    expect(dropLayer(mixed, 0)).toEqual({ layers: mixed.layers.slice(1), fillings: ['ganache', 'ganache'] });
  });
  it('charges each flavour for its share, plus the extra and the coloured layer', () => {
    const lines = Object.fromEntries(priceLines(mixed).map((l) => [l.label, l.amount]));
    expect(lines['Red Velvet sponge (1 of 4)']).toBe(150);
    expect(lines['Belgian Chocolate sponge (1 of 4)']).toBe(130);
    expect(lines['1 extra layer']).toBe(200);
    expect(lines['1 coloured layer']).toBe(100);
  });
  it('tells the baker the order from the top', () => {
    const text = orderMessage(mixed, order, 'x');
    expect(text).toMatch(/1\. Madagascar Vanilla\n   ~ Chocolate Ganache\n2\. Madagascar Vanilla\n   ~ Chocolate Ganache\n3\. Belgian Chocolate coloured Green \(#12AB34\)\n   ~ Cream Cheese\n4\. Red Velvet/);
  });
  it('travels in the link, and old links still open', () => {
    expect(designFromHash(designToHash(mixed))).toEqual({ kind: 'ok', design: mixed });
    const old = '#cake=birthday~heart~classic~2~blush~F1B3B5~3A1810~plain~shells~velvet~cheese~bunny~5~strawberries.sprinkles~';
    expect(designFromHash(old)).toMatchObject({ kind: 'ok', design: { ...sandwich('velvet', 'cheese'), character: 'bunny', hand: 'script' } });
  });
});

describe('a shape drawn by the customer', () => {
  const round = Array.from({ length: POINTS }, () => 1);
  it('keeps the drawing through its short name', () => {
    const drawn = trace(round, null, { i: 3, r: 1.3 }, true);
    expect(drawn[mirrored(3)]).toBe(1.3);
    const id = toId(drawn);
    expect(isOwn(id)).toBe(true);
    fromId(id).forEach((r, i) => expect(Math.abs(r - drawn[i]!)).toBeLessThan(0.02));
    expect(designFromHash(designToHash({ ...heart, shape: id }))).toEqual({ kind: 'ok', design: { ...heart, shape: id } });
    expect(outlineFor(id, 1)(angleOf(3))).toBeGreaterThan(outlineFor(id, 1)(angleOf(12)));
  });
  it('fills in the points a fast finger passed over', () => {
    const drawn = trace(round, { i: 22, r: 0.5 }, { i: 2, r: 0.9 }, false);
    expect(drawn[0]).toBeCloseTo(0.7);
  });
  it('is never smaller than 1 kg', () => expect(fitSize({ ...defaultDesign, size: '0.5', shape: toId(round) }).size).toBe('1'));
});

describe('design link', () => {
  it('brings the same cake back', () => {
    for (const d of [heart, tiers, { ...heart, colour: '#12AB34', character: 'dino' as const, age: '21', finish: 'dots' as const }, { ...heart, writing: 'a~b#c සුබ' }]) expect(designFromHash(designToHash(d))).toEqual({ kind: 'ok', design: d });
  });
  it('gives the default cake for a broken link', () => {
    for (const bad of ['#cake=', '#cake=birthday~round', '#cake=%E0%A4%A', designToHash(heart).replace('heart', 'banana')]) {
      expect(designFromHash(bad)).toEqual({ kind: 'broken', design: defaultDesign });
    }
    expect(designFromHash('#studio')).toEqual({ kind: 'none' });
  });
  it('moves a small two-tier cake up to 3 kg', () => expect(fitSize({ ...tiers, size: '1' }).size).toBe('3'));
  it('has over a hundred shapes, each with its own name and a real edge', () => {
    expect(shapes.length).toBeGreaterThan(100);
    expect(new Set(shapes.map((s) => s.id)).size).toBe(shapes.length);
    for (const s of shapes) for (let a = 0; a < 6.3; a += 0.1) expect(outlineFor(s.id, 1)(a)).toBeGreaterThan(0.15);
  });
});

describe('gift link', () => {
  it('keeps the name and message, cut to length', () => {
    expect(giftFromHash(giftToHash({ name: 'අම්මා & Dad', message: 'I ❤️ you #1' }))).toEqual({ name: 'අම්මා & Dad', message: 'I ❤️ you #1' });
    const cake = designToHash(defaultDesign);
    expect(giftFromHash(giftToHash({ name: 'A', message: '', cake })).cake).toBe(cake);
    expect(giftFromHash(giftToHash({ name: 'x'.repeat(50), message: '' })).name).toHaveLength(20);
  });
});

describe('storage', () => {
  it('never throws when the phone refuses to save', () => {
    const broken = () => { throw new Error('denied'); };
    expect(save('a', 1, broken)).toBe(false);
    expect(load('a', broken)).toBeNull();
  });
});
