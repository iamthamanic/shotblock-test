import { describe, expect, test } from 'vitest';
import {
  SENSORS,
  depthOfField,
  formatDof,
  fovDeg,
  frameHeightAtDepth,
  framingFraction,
  getSensor,
  hFovDeg,
  vFovDeg,
} from './lens';

// Fixtures from docs/research/lens-math.md §2 (unrounded values, ±0.05°)
const FF_HFOV: Array<[number, number]> = [
  [14, 104.25],
  [24, 73.7398],
  [35, 54.4322],
  [50, 39.5978],
  [85, 23.9132],
  [135, 15.1893],
];

const S35_169_HFOV: Array<[number, number]> = [
  [14, 82.6032],
  [24, 54.2703],
  [35, 38.7259],
  [50, 27.6407],
  [85, 16.4678],
  [135, 10.4118],
];

describe('horizontal field of view', () => {
  const ff = getSensor('ff');
  const s35 = getSensor('s35-169');

  test.each(FF_HFOV)('full frame %dmm -> %f°', (focal, expected) => {
    expect(hFovDeg(ff, focal)).toBeCloseTo(expected, 1);
  });

  test.each(S35_169_HFOV)('super 35 16:9 %dmm -> %f°', (focal, expected) => {
    expect(hFovDeg(s35, focal)).toBeCloseTo(expected, 1);
  });

  test('worked substitution FF 50mm: 2·atan(0.36) = 39.5978°', () => {
    expect(fovDeg(36, 50)).toBeCloseTo(39.5978, 3);
  });
});

describe('vertical FOV (three.js camera.fov)', () => {
  // Fixtures from docs/research/lens-math.md §4
  test('vfov(50mm, FF 24mm) = 26.9915°', () => {
    expect(vFovDeg(getSensor('ff'), 50)).toBeCloseTo(26.9915, 3);
  });
  test('vfov(35mm, FF 24mm) = 37.8493°', () => {
    expect(vFovDeg(getSensor('ff'), 35)).toBeCloseTo(37.8493, 3);
  });
  test('vfov(85mm, FF 24mm) = 16.0714°', () => {
    expect(vFovDeg(getSensor('ff'), 85)).toBeCloseTo(16.0714, 3);
  });
  test('vfov(50mm, S35 16:9 13.8mm) = 15.7144°', () => {
    expect(vFovDeg(getSensor('s35-169'), 50)).toBeCloseTo(15.7144, 3);
  });
});

describe('depth of field', () => {
  // Fixture table from docs/research/lens-math.md §3
  test('50mm f/2.8 FF (c=0.029) at 3m: H=30.84, near=2.74, far=3.32, dof=0.58', () => {
    const r = depthOfField(50, 2.8, 0.029, 3);
    expect(r.hyperfocalM).toBeCloseTo(30.84, 2);
    expect(r.nearM).toBeCloseTo(2.74, 2);
    expect(r.farM).toBeCloseTo(3.32, 2);
    expect(r.totalM).toBeCloseTo(0.58, 2);
  });

  test('85mm f/1.4 FF (c=0.029) at 2m: H=178.04, near=1.98, far=2.02, dof=0.04', () => {
    const r = depthOfField(85, 1.4, 0.029, 2);
    expect(r.hyperfocalM).toBeCloseTo(178.04, 2);
    expect(r.nearM).toBeCloseTo(1.98, 2);
    expect(r.farM).toBeCloseTo(2.02, 2);
    expect(r.totalM).toBeCloseTo(0.04, 2);
  });

  test('35mm f/4 S35 (c=0.025) at 5m: H=12.29, near=3.56, far=8.41, dof=4.85', () => {
    const r = depthOfField(35, 4.0, 0.025, 5);
    expect(r.hyperfocalM).toBeCloseTo(12.29, 2);
    expect(r.nearM).toBeCloseTo(3.56, 2);
    expect(r.farM).toBeCloseTo(8.41, 2);
    expect(r.totalM).toBeCloseTo(4.85, 2);
  });

  test('subject at/beyond hyperfocal -> far limit is infinite', () => {
    const r = depthOfField(50, 2.8, 0.029, 31);
    expect(r.farM).toBe(Infinity);
    expect(r.totalM).toBe(Infinity);
    expect(formatDof(r)).toMatch(/∞/);
  });
});

describe('subject framing', () => {
  test('framingFraction(f=50, sh=24, h=1.8, d=4.0) === 0.9375 exactly', () => {
    expect(framingFraction(50, 24, 1.8, 4.0)).toBe(0.9375);
  });

  test('frameHeightAtDepth matches framingFraction (equivalent FOV form)', () => {
    const sensor = getSensor('ff');
    const vfov = vFovDeg(sensor, 50);
    const frameH = frameHeightAtDepth(4.0, vfov);
    expect(1.8 / frameH).toBeCloseTo(framingFraction(50, sensor.height, 1.8, 4.0), 6);
  });

  test('zero or negative depth -> Infinity (subject behind camera)', () => {
    expect(framingFraction(50, 24, 1.8, 0)).toBe(Infinity);
  });
});

describe('sensor table', () => {
  test('contains the 6 supported formats with research CoC values', () => {
    expect(SENSORS.map((s) => s.id)).toEqual(['ff', 's35', 's35-169', 'm43', 'alexa65', 'imax']);
    expect(getSensor('ff').coc).toBe(0.029);
    expect(getSensor('s35').coc).toBe(0.025);
    expect(getSensor('s35-169').width).toBe(24.6);
    expect(getSensor('s35-169').height).toBe(13.8);
  });

  test('unknown sensor id falls back to full frame', () => {
    expect(getSensor('nope').id).toBe('ff');
  });
});
