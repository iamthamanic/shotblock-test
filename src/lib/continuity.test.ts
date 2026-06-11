import { describe, expect, test } from 'vitest';
import {
  azimuthDeg,
  azimuthDeltaDeg,
  checkLineCross,
  isJumpCutRisk,
  sideOfAxis,
} from './continuity';

// Axis A(0,0) -> B(4,0): the line is the x-axis on the ground plane.
const A = { x: 0, z: 0 };
const B = { x: 4, z: 0 };

describe('sideOfAxis', () => {
  test('camera at z=+3 and z=-3 are on opposite sides', () => {
    const s1 = sideOfAxis(A, B, { x: 2, z: 3 });
    const s2 = sideOfAxis(A, B, { x: 2, z: -3 });
    expect(s1).not.toBe(0);
    expect(s2).not.toBe(0);
    expect(s1).toBe(-s2 as number);
  });

  test('camera on the line extension is neutral (0)', () => {
    expect(sideOfAxis(A, B, { x: 8, z: 0 })).toBe(0);
    expect(sideOfAxis(A, B, { x: -5, z: 0 })).toBe(0);
  });

  test('camera within 10° of the line is neutral', () => {
    // at x=8, z=1: angle from line = atan(1/8) ≈ 7.1° < 10° -> neutral
    expect(sideOfAxis(A, B, { x: 8, z: 1 })).toBe(0);
    // at x=8, z=2: angle ≈ 14° -> sided
    expect(sideOfAxis(A, B, { x: 8, z: 2 })).not.toBe(0);
  });

  test('degenerate axis (A === B) is neutral', () => {
    expect(sideOfAxis(A, A, { x: 2, z: 3 })).toBe(0);
  });
});

describe('checkLineCross (180° rule)', () => {
  const camNear = { x: 2, z: 3 };
  const camFar = { x: 2, z: -3 };

  test('same side -> ok', () => {
    const v = checkLineCross(
      { a: A, b: B, camera: camNear },
      { a: A, b: B, camera: { x: 3, z: 4 } },
    );
    expect(v.kind).toBe('ok');
  });

  test('opposite sides -> crossed', () => {
    const v = checkLineCross({ a: A, b: B, camera: camNear }, { a: A, b: B, camera: camFar });
    expect(v.kind).toBe('crossed');
  });

  test('neutral shot on the line never flags', () => {
    const v = checkLineCross(
      { a: A, b: B, camera: camNear },
      { a: A, b: B, camera: { x: 9, z: 0 } },
    );
    expect(v.kind).toBe('neutral');
  });

  test('after a neutral shot, either side is ok (line reset)', () => {
    const v = checkLineCross(
      { a: A, b: B, camera: { x: 9, z: 0 } },
      { a: A, b: B, camera: camFar },
    );
    expect(v.kind).toBe('ok');
  });

  test('subject movement re-establishes the axis instead of flagging', () => {
    const v = checkLineCross(
      { a: A, b: B, camera: camNear },
      { a: { x: 0, z: 2 }, b: B, camera: camFar }, // A moved 2m
    );
    expect(v.kind).toBe('reset-subject-moved');
  });

  test('sub-threshold subject drift still flags the cross', () => {
    const v = checkLineCross(
      { a: A, b: B, camera: camNear },
      { a: { x: 0.1, z: 0.1 }, b: B, camera: camFar }, // 14cm drift
    );
    expect(v.kind).toBe('crossed');
  });
});

describe('30° rule (jump cuts)', () => {
  const subject = { x: 0, z: 0 };

  test('azimuth math: camera due +z is 0°, due +x is 90°', () => {
    expect(azimuthDeg(subject, { x: 0, z: 5 })).toBeCloseTo(0, 5);
    expect(azimuthDeg(subject, { x: 5, z: 0 })).toBeCloseTo(90, 5);
    expect(azimuthDeltaDeg(170, -170)).toBeCloseTo(20, 5);
  });

  test('25° move at same shot size -> jump cut risk', () => {
    const prev = { subject, camera: { x: 0, z: 5 }, shotSize: 'MS' as const };
    const az = (25 * Math.PI) / 180;
    const next = {
      subject,
      camera: { x: 5 * Math.sin(az), z: 5 * Math.cos(az) },
      shotSize: 'MS' as const,
    };
    expect(isJumpCutRisk(prev, next)).toBe(true);
  });

  test('35° move at same shot size -> fine', () => {
    const prev = { subject, camera: { x: 0, z: 5 }, shotSize: 'MS' as const };
    const az = (35 * Math.PI) / 180;
    const next = {
      subject,
      camera: { x: 5 * Math.sin(az), z: 5 * Math.cos(az) },
      shotSize: 'MS' as const,
    };
    expect(isJumpCutRisk(prev, next)).toBe(false);
  });

  test('small move but ≥2 band size change (MS -> CU) -> fine', () => {
    const prev = { subject, camera: { x: 0, z: 5 }, shotSize: 'MS' as const };
    const next = { subject, camera: { x: 0.5, z: 3 }, shotSize: 'CU' as const };
    expect(isJumpCutRisk(prev, next)).toBe(false);
  });

  test('small move and 1 band change (MS -> MCU) -> risk', () => {
    const prev = { subject, camera: { x: 0, z: 5 }, shotSize: 'MS' as const };
    const next = { subject, camera: { x: 0.2, z: 4.5 }, shotSize: 'MCU' as const };
    expect(isJumpCutRisk(prev, next)).toBe(true);
  });
});
