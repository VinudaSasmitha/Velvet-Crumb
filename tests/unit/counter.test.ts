import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { counterCakes, wordsFor } from '../../src/config/counter';
import { days } from '../../src/config/days';
import { kinds, sameWords } from '../../src/config/kinds';
import { daysUntil } from '../../src/lib/celebrate';
import { fitSize, readDesign } from '../../src/lib/designLink';
import { matches, plain } from '../../src/lib/find';
import { totalPrice } from '../../src/lib/price';

const find = (typed: string) => counterCakes.filter((c) => matches(typed, plain([...wordsFor(c), ...c.kinds.map((k) => `${k} ${sameWords[k]}`)].join(' ')))).map((c) => c.id);

describe('the counter', () => {
  it('has unique cakes the studio accepts as they are, with their pictures', () => {
    expect(new Set(counterCakes.map((c) => c.id)).size).toBe(counterCakes.length);
    for (const c of counterCakes) {
      expect(readDesign(JSON.parse(JSON.stringify(c.design))), c.id).toEqual({ ...c.design, toppings: expect.arrayContaining([...c.design.toppings]) });
      expect(fitSize(c.design).size, c.id).toBe(c.design.size);
      for (const end of ['.avif', '.webp', '-cut.webp']) expect(existsSync(`src/assets/cakes/${c.id}${end}`), c.id + end).toBe(true);
    }
  });
  it('shows the same price as the studio, at an everyday level', () => {
    for (const c of counterCakes) {
      expect(c.price).toBe(totalPrice(c.design));
      if (c.design.size === '1') expect(c.price, c.id).toBeGreaterThanOrEqual(2600), expect(c.price, c.id).toBeLessThanOrEqual(6500);
    }
  });
  it('has a cake for every kind and every day', () => {
    for (const k of kinds) expect(counterCakes.filter((c) => c.kinds.includes(k.id)).length, k.id).toBeGreaterThan(2);
    for (const d of days) expect(counterCakes.some((c) => c.id === d.cake), d.id).toBe(true);
  });
});

describe('search', () => {
  it('finds by name, flavour, shape and topping', () => {
    expect(find('lemon meadow')).toEqual(['lemon-meadow']);
    expect(find('mango')).toContain('mango-sunshine');
    expect(find('heart strawberries')).toEqual(['rose-letter']);
  });
  it('forgives a slip of the finger, capitals and spaces', () => {
    expect(find('  CHOCOLTE ')).toContain('chocolate-classic');
    expect(find('unicron')).toContain('unicorn-dream');
  });
  it('understands Singlish and Sinhala', () => {
    expect(find('lamai')).toContain('teddy-picnic');
    expect(find('නත්තල්')).toContain('christmas-morning');
  });
  it('finds nothing for nonsense', () => expect(find('zzqqx')).toEqual([]));
});

it('counts the days to the next date, over the new year too', () => {
  expect(daysUntil(12, 25, new Date(2026, 11, 23))).toBe(2);
  expect(daysUntil(1, 1, new Date(2026, 11, 23))).toBe(9);
  expect(daysUntil(2, 14, new Date(2026, 1, 14, 23))).toBe(0);
});
