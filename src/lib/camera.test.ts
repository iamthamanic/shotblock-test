import { describe, expect, it, test } from 'vitest';
import { analyzeShot, classifyAngle, depthAlong, forwardOf, pathPoints, primarySubject, samplePath, toMark } from './camera';
import { classifyPath } from './movement';
import { toTimecode, setupLetter, shotCode } from './ids';
import type { Actor } from './types';

const cam = (over: Partial<Parameters<typeof analyzeShot>[0]> = {}) => ({
  x: 0,
  y: 1.6,
  z: 5,
  tx: 0,
  ty: 1.28,
  tz: 0,
  roll: 0,
  focal: 50,
  sensorId: 'ff',
  aperture: 2.8,
  ...over,
});

const actor = (over: Partial<Actor> = {}): Actor => ({
  id: 'a1',
  name: 'Ava',
  color: '#fff',
  x: 0,
  z: 0,
  rotY: 0,
  height: 1.75,
  pose: 'standing' as const,
  ...over,
});

describe('camera vectors', () => {
  test('forward is normalized toward the target', () => {
    const f = forwardOf(cam({ x: 0, y: 0, z: 5, tx: 0, ty: 0, tz: 0 }));
    expect(f.z).toBeCloseTo(-1, 6);
    expect(Math.hypot(f.x, f.y, f.z)).toBeCloseTo(1, 6);
  });

  test('depthAlong measures along the optical axis, not euclidean distance', () => {
    const c = cam({ x: 0, y: 1.6, z: 5, tx: 0, ty: 1.6, tz: 0 }); // level, looking -z
    // point off-axis: same z-depth regardless of x offset
    expect(depthAlong(c, { x: 3, y: 1.6, z: 0 })).toBeCloseTo(5, 6);
  });
});

describe('primarySubject', () => {
  test('picks the actor nearest the optical axis', () => {
    const onAxis = actor({ id: 'on', x: 0, z: 0 });
    const offAxis = actor({ id: 'off', x: 3, z: 0 });
    expect(primarySubject(cam(), [offAxis, onAxis])?.id).toBe('on');
  });

  test('ignores actors behind the camera', () => {
    const behind = actor({ id: 'behind', z: 10 });
    expect(primarySubject(cam(), [behind])).toBeUndefined();
  });
});

describe('classifyAngle', () => {
  test('roll beyond ±5° is dutch regardless of height', () => {
    expect(classifyAngle(cam({ roll: 15 }))).toBe('dutch');
  });
  test('eye-level camera looking level', () => {
    expect(classifyAngle(cam({ y: 1.6, ty: 1.6 }))).toBe('eyeLevel');
  });
  test('high camera pitched down', () => {
    expect(classifyAngle(cam({ y: 2.6, ty: 1.0 }))).toBe('high');
  });
  test('low camera pitched up', () => {
    expect(classifyAngle(cam({ y: 0.8, z: 2, ty: 1.6 }))).toBe('low');
  });
  test('straight down is overhead', () => {
    expect(classifyAngle(cam({ x: 0, y: 4, z: 0.01, tx: 0, ty: 0, tz: 0 }))).toBe('overhead');
  });
});

describe('analyzeShot', () => {
  test('FF 50mm at 5m on a 1.75m actor is a full-shot-ish frame', () => {
    // frame height at 5m with vfov(50,24): 2*5*tan(13.5°) ≈ 2.4m -> S ≈ 0.73 -> FS
    const a = analyzeShot(cam(), [actor()]);
    expect(a.subject?.id).toBe('a1');
    expect(a.depthM).toBeCloseTo(5, 1);
    expect(['FS', 'WS']).toContain(a.band.code); // boundary-adjacent
    expect(a.dof).toBeDefined();
  });

  test('long lens close in classifies tighter than wide lens far out', () => {
    const tight = analyzeShot(cam({ focal: 135, z: 3 }), [actor()]);
    const wide = analyzeShot(cam({ focal: 16, z: 8 }), [actor()]);
    expect(tight.band.min).toBeGreaterThan(wide.band.max - 0.0001);
  });

  test('no actors -> EWS fallback, no dof', () => {
    const a = analyzeShot(cam(), []);
    expect(a.band.code).toBe('EWS');
    expect(a.dof).toBeUndefined();
  });
});

describe('setup letters and timecode', () => {
  test('letters skip I and O', () => {
    const letters = Array.from({ length: 10 }, (_, i) => setupLetter(i)).join('');
    expect(letters).toBe('ABCDEFGHJK');
    expect(setupLetter(13)).toBe('P'); // …H J K L M N P
  });
  test('wraps to double letters after 24', () => {
    expect(setupLetter(24)).toBe('AA');
    expect(setupLetter(25)).toBe('AB');
  });
  test('shotCode prefixes the scene number', () => {
    expect(shotCode(0)).toBe('1A');
    expect(shotCode(8)).toBe('1J');
  });
  test('timecode at 24fps', () => {
    expect(toTimecode(0)).toBe('00:00:00:00');
    expect(toTimecode(2.5)).toBe('00:00:02:12');
    expect(toTimecode(3661)).toBe('01:01:01:00');
  });
});

describe('multi-keyframe path (libtv 运镜轨迹)', () => {
  const mark = (z: number, focal = 35, x = 0) => ({ x, y: 1.5, z, tx: 0, ty: 1.4, tz: 0, focal });

  it('two keyframes behave like the classic A→B lerp', () => {
    const path = [mark(4, 24), mark(2, 24)].map(toMark);
    const mid = samplePath(path, 0.5);
    expect(mid.position.z).toBeCloseTo(3, 5);
  });

  it('three keyframes pass through the middle mark at t=0.5', () => {
    const path = [mark(4), mark(3, 35, 1), mark(2)].map(toMark);
    const mid = samplePath(path, 0.5);
    expect(mid.position.x).toBeCloseTo(1, 1);
    expect(mid.position.z).toBeCloseTo(3, 1);
  });

  it('focal interpolates piecewise across segments', () => {
    const path = [mark(4, 24), mark(3, 50), mark(2, 50)].map(toMark);
    expect(samplePath(path, 0.25).focal).toBeCloseTo(37, 0);
    expect(samplePath(path, 0.75).focal).toBeCloseTo(50, 0);
  });

  it('pathPoints samples a smooth polyline', () => {
    const pts = pathPoints([mark(4), mark(3, 35, 1), mark(2)], 8);
    expect(pts).toHaveLength(9);
    expect(pts[0][2]).toBeCloseTo(4, 5);
    expect(pts[8][2]).toBeCloseTo(2, 5);
  });
});

describe('classifyPath', () => {
  const m = (z: number, x = 0) => ({ position: { x, y: 1.5, z }, target: { x: 0, y: 1.4, z: 0 }, focal: 35 });

  it('joins distinct segment notes in order', () => {
    const cls = classifyPath([m(5), m(3), { ...m(3), position: { x: 2.5, y: 1.5, z: 3 } }]);
    expect(cls.note).toMatch(/Push in .* → Truck/);
    expect(cls.movement).toBe('dollyIn');
  });

  it('single pair matches classifyMove behaviour', () => {
    expect(classifyPath([m(5), m(3)]).movement).toBe('dollyIn');
  });
});
