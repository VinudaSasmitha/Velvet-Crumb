import { describe, expect, it } from 'vitest';
import { chooseTier, stepDown, tierForFrameRate } from '../../src/lib/deviceTier';

const calm = { reducedMotion: false };

describe('chooseTier', () => {
  it('starts at medium when the browser says nothing', () => {
    expect(chooseTier(calm)).toBe('medium');
  });
  it('picks high only for a confirmed strong device', () => {
    expect(chooseTier({ ...calm, deviceMemory: 8, hardwareConcurrency: 8 })).toBe('high');
    expect(chooseTier({ ...calm, hardwareConcurrency: 16 })).toBe('medium');
    expect(chooseTier({ ...calm, deviceMemory: 8, hardwareConcurrency: 8, effectiveType: '3g' })).toBe('medium');
  });
  it('picks lite for data saving, slow networks, weak devices and reduced motion', () => {
    expect(chooseTier({ ...calm, saveData: true })).toBe('lite');
    expect(chooseTier({ ...calm, effectiveType: 'slow-2g' })).toBe('lite');
    expect(chooseTier({ ...calm, deviceMemory: 2 })).toBe('lite');
    expect(chooseTier({ ...calm, hardwareConcurrency: 2 })).toBe('lite');
    expect(chooseTier({ reducedMotion: true })).toBe('lite');
    expect(chooseTier({ ...calm, webgl: false })).toBe('lite');
  });
});

describe('stepping down', () => {
  it('goes one level at a time and stops at lite', () => {
    expect(stepDown('high')).toBe('medium');
    expect(stepDown('medium')).toBe('lite');
    expect(stepDown('lite')).toBe('lite');
  });
  it('only steps down under 40 fps', () => {
    expect(tierForFrameRate('high', 39)).toBe('medium');
    expect(tierForFrameRate('high', 40)).toBe('high');
  });
});
