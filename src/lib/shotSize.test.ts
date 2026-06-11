import { describe, expect, test } from 'vitest';
import { SHOT_SIZE_BANDS, bandDistance, classifyShotSize } from './shotSize';

const H = 1.75; // standing adult, docs/research/storyboard-conventions.md

describe('shot size classifier', () => {
  test('worked check from research §1.2: Hf ≈ 0.76m -> MS', () => {
    // bottom cut at waist 1.05m, top at 1.81m (8% headroom) -> Hf ≈ 0.76
    expect(classifyShotSize(H, 0.76).code).toBe('MS');
  });

  test.each([
    [10.0, 'EWS'], // S = 0.175
    [4.0, 'WS'], // S = 0.4375
    [2.0, 'FS'], // S = 0.875
    [1.45, 'MLS'], // S ≈ 1.21
    [1.1, 'MWS'], // S ≈ 1.59
    [0.8, 'MS'], // S ≈ 2.19
    [0.55, 'MCU'], // S ≈ 3.18
    [0.36, 'CU'], // S ≈ 4.86
    [0.25, 'BCU'], // S = 7.0
    [0.15, 'ECU'], // S ≈ 11.7
  ] as Array<[number, string]>)('frame height %fm -> %s', (frameH, code) => {
    expect(classifyShotSize(H, frameH).code).toBe(code);
  });

  test('band edges are contiguous and ordered', () => {
    for (let i = 1; i < SHOT_SIZE_BANDS.length; i++) {
      expect(SHOT_SIZE_BANDS[i].min).toBe(SHOT_SIZE_BANDS[i - 1].max);
    }
    expect(SHOT_SIZE_BANDS[0].min).toBe(0);
    expect(SHOT_SIZE_BANDS[SHOT_SIZE_BANDS.length - 1].max).toBe(Infinity);
  });

  test('exact threshold S=0.25 belongs to WS (min inclusive)', () => {
    // S = 1.75/7 = 0.25 exactly
    expect(classifyShotSize(H, 7.0).code).toBe('WS');
  });

  test('degenerate frame height -> ECU', () => {
    expect(classifyShotSize(H, 0).code).toBe('ECU');
  });

  test('shorter subject classified by its own height', () => {
    // 1.2m child filling a 0.6m frame: S = 2.0 -> MS
    expect(classifyShotSize(1.2, 0.6).code).toBe('MS');
  });
});

describe('band distance (for 30° rule)', () => {
  test('MS -> CU is 2 bands apart', () => {
    expect(bandDistance('MS', 'CU')).toBe(2);
  });
  test('same band is 0', () => {
    expect(bandDistance('WS', 'WS')).toBe(0);
  });
  test('EWS -> ECU spans the whole taxonomy (9)', () => {
    expect(bandDistance('EWS', 'ECU')).toBe(9);
  });
});
