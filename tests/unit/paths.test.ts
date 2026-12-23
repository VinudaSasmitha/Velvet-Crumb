import { expect, it } from 'vitest';
import { withBase } from '../../src/lib/paths';

it('joins the base folder and a path with exactly one slash', () => {
  expect(withBase('favicon.svg', '/repo')).toBe('/repo/favicon.svg');
  expect(withBase('/favicon.svg', '/repo/')).toBe('/repo/favicon.svg');
  expect(withBase('/', '/')).toBe('/');
});
