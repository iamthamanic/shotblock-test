import { describe, expect, test } from 'vitest';
import { generateCoverage } from './coverage';
import { sideOfAxis } from './continuity';
import { distanceForS, frameSubjectAs, overTheShoulder, povOf, twoShot } from './framing';
import {
  aspectRatioOf,
  extractionArea,
  getSensor,
  hFovForAspect,
  vFovDeg,
  vFovForAspect,
} from './lens';
import { classifyMove, lerpMark, type CameraMark } from './movement';
import { buildScene } from './sceneChat';

const FF = getSensor('ff');

describe('aspect extraction', () => {
  test('16:9 from full frame crops height: 36 × 20.25', () => {
    const a = extractionArea(FF, aspectRatioOf('16:9'));
    expect(a.width).toBeCloseTo(36, 5);
    expect(a.height).toBeCloseTo(20.25, 2);
  });

  test('9:16 from full frame crops width: 13.5 × 24', () => {
    const a = extractionArea(FF, aspectRatioOf('9:16'));
    expect(a.height).toBeCloseTo(24, 5);
    expect(a.width).toBeCloseTo(13.5, 2);
  });

  test('2.39:1 vertical FOV is narrower than native 3:2', () => {
    expect(vFovForAspect(FF, 50, 2.39)).toBeLessThan(vFovDeg(FF, 50));
  });

  test('horizontal FOV unchanged when delivery is wider than sensor', () => {
    expect(hFovForAspect(FF, 50, 2.39)).toBeCloseTo(39.5978, 3);
  });
});

describe('move classification', () => {
  const mark = (px: number, py: number, pz: number, f = 50, tx = 0, ty = 1.4, tz = 0): CameraMark => ({
    position: { x: px, y: py, z: pz },
    target: { x: tx, y: ty, z: tz },
    focal: f,
  });

  test('moving 1.5m toward the target is a push in', () => {
    const r = classifyMove(mark(0, 1.5, 4), mark(0, 1.5, 2.5));
    expect(r.movement).toBe('dollyIn');
    expect(r.note).toBe('Push in 1.5m');
  });

  test('moving away is a pull out', () => {
    expect(classifyMove(mark(0, 1.5, 3), mark(0, 1.5, 5)).movement).toBe('dollyOut');
  });

  test('lateral move is a truck', () => {
    const r = classifyMove(mark(0, 1.5, 4), mark(1.8, 1.5, 4));
    expect(['truckLeft', 'truckRight']).toContain(r.movement);
  });

  test('vertical move is a pedestal', () => {
    expect(classifyMove(mark(0, 1.0, 4), mark(0, 2.4, 4)).movement).toBe('pedestalUp');
  });

  test('focal change in place is a zoom', () => {
    const r = classifyMove(mark(0, 1.5, 4, 28), mark(0, 1.5, 4, 65));
    expect(r.movement).toBe('zoomIn');
    expect(r.note).toContain('28→65');
  });

  test('dolly with counter-zoom is a dolly zoom', () => {
    expect(classifyMove(mark(0, 1.5, 4, 85), mark(0, 1.5, 2.5, 35)).movement).toBe('dollyZoom');
  });

  test('aim-only swing is a pan', () => {
    const r = classifyMove(mark(0, 1.5, 4, 50, -3, 1.4, 0), mark(0, 1.5, 4, 50, 3, 1.4, 0));
    expect(['panLeft', 'panRight']).toContain(r.movement);
  });

  test('no change is static; lerp midpoint is halfway', () => {
    expect(classifyMove(mark(0, 1.5, 4), mark(0, 1.5, 4)).movement).toBe('static');
    const mid = lerpMark(mark(0, 1, 4, 24), mark(2, 2, 2, 85), 0.5);
    expect(mid.position.x).toBeCloseTo(1);
    expect(mid.focal).toBeCloseTo(54.5);
  });
});

describe('framing solver', () => {
  const subject = { x: 0, z: 0, rotY: 0, height: 1.75 };
  const vfov = vFovDeg(FF, 50); // 26.99°

  test('distanceForS: closer for tighter shots', () => {
    const dCU = distanceForS(4.7, 1.75, vfov);
    const dWS = distanceForS(0.45, 1.75, vfov);
    expect(dCU).toBeLessThan(dWS);
  });

  test('frameSubjectAs keeps the current bearing', () => {
    const pose = frameSubjectAs('MS', subject, { vfovDeg: vfov, from: { x: 0, z: 5 } });
    expect(pose.position.z).toBeGreaterThan(0); // still on +z side
    expect(Math.abs(pose.position.x)).toBeLessThan(0.01);
    // and aims at the subject
    expect(pose.target.x).toBe(0);
    expect(pose.target.z).toBe(0);
  });

  test('frameSubjectAs MS produces an MS-distance camera', () => {
    const pose = frameSubjectAs('MS', subject, { vfovDeg: vfov, from: { x: 0, z: 5 } });
    const d = Math.hypot(pose.position.x, pose.position.z);
    expect(d).toBeCloseTo(distanceForS(2.2, 1.75, vfov), 3);
  });

  test('OTS sits behind the foreground shoulder, looking at the subject', () => {
    const fg = { x: 2, z: 0, rotY: Math.PI / 2, height: 1.8 };
    const pose = overTheShoulder(subject, fg, { vfovDeg: vfov });
    expect(pose.position.x).toBeGreaterThan(fg.x); // beyond the foreground
    expect(pose.target.x).toBe(subject.x);
  });

  test('two-shot fits both subjects', () => {
    const b = { x: 3, z: 0, rotY: 0, height: 1.8 };
    const pose = twoShot(subject, b, { vfovDeg: vfov, hfovDeg: 39.6, side: 1 });
    expect(pose.target.x).toBeCloseTo(1.5);
    const d = Math.hypot(pose.position.x - 1.5, pose.position.z);
    expect(d).toBeGreaterThan(3); // far enough back for the spread
  });

  test('POV starts at the subject eyes', () => {
    const pose = povOf({ ...subject, height: 1.75 }, { x: 0, z: -4 });
    expect(pose.position.y).toBeCloseTo(1.6, 1);
    expect(pose.target.z).toBe(-4);
  });
});

describe('coverage generator', () => {
  const A = { x: -0.9, z: 0, rotY: Math.PI / 2, height: 1.7, name: 'Ava' };
  const B = { x: 0.9, z: 0.2, rotY: -Math.PI / 2, height: 1.82, name: 'Ben' };
  const lens = {
    vfovAt: (f: number) => vFovDeg(FF, f),
    hfovAt: (f: number) => 2 * Math.atan(36 / (2 * f)) * (180 / Math.PI),
  };

  test('produces the classic 5-camera setup', () => {
    const cams = generateCoverage(A, B, 1, lens);
    expect(cams.map((c) => c.name)).toEqual(['MASTER', 'OTS Ava', 'OTS Ben', 'CU Ava', 'CU Ben']);
  });

  test('every camera respects the working side of the line', () => {
    for (const side of [1, -1] as const) {
      const cams = generateCoverage(A, B, side, lens);
      for (const cam of cams) {
        const s = sideOfAxis(
          { x: A.x, z: A.z },
          { x: B.x, z: B.z },
          { x: cam.position.x, z: cam.position.z },
        );
        expect(s === 0 || s === side).toBe(true);
      }
    }
  });

  test('singles are long-lens, master is wide', () => {
    const cams = generateCoverage(A, B, 1, lens);
    expect(cams[0].focal).toBeLessThan(cams[3].focal);
  });
});

describe('scene chat builder', () => {
  test('kitchen at night: kit, names, poses, lighting', () => {
    const s = buildScene(
      'Two friends argue in a kitchen at night. One stands near the sink, the other sits at the table.',
    );
    expect(s.sceneName).toBe('INT. KITCHEN — NIGHT');
    expect(s.lightingKey).toBe('nightStreet');
    const chars = s.entities.filter((e) => e.kind === 'character');
    expect(chars).toHaveLength(2);
    expect(s.entities.some((e) => e.propType === 'sink')).toBe(true);
    expect(s.entities.some((e) => e.propType === 'window')).toBe(true);
  });

  test('detective/bartender: roles become characters, one behind the counter', () => {
    const s = buildScene(
      'A detective interviews a bartender in a dim bar. The detective stands; the bartender is behind the counter.',
    );
    const chars = s.entities.filter((e) => e.kind === 'character');
    expect(chars.map((c) => c.name)).toContain('Detective');
    expect(chars.map((c) => c.name)).toContain('Bartender');
    const counter = s.entities.find((e) => e.propType === 'counter')!;
    const bartender = chars.find((c) => c.name === 'Bartender')!;
    expect(Math.abs(bartender.x - counter.x)).toBeLessThan(0.01);
    expect(s.lightingKey).toBe('lowKey');
  });

  test('named characters sitting on a sofa in the morning', () => {
    const s = buildScene('Maya and Dan sit on a sofa in a living room in the morning, talking quietly.');
    const chars = s.entities.filter((e) => e.kind === 'character');
    expect(chars.map((c) => c.name).sort()).toEqual(['Dan', 'Maya']);
    expect(chars.every((c) => c.pose === 'sitting')).toBe(true);
    expect(s.entities.some((e) => e.propType === 'sofa')).toBe(true);
    expect(s.sceneName).toContain('MORNING');
  });
});
