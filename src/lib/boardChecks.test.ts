import { describe, expect, test } from 'vitest';
import { analyzeBoard, liveLineStatus } from './boardChecks';
import type { Actor, Shot } from './types';

const A = { id: 'ava', name: 'Ava', x: 0, z: 0 };
const B = { id: 'ben', name: 'Ben', x: 4, z: 0 };

let n = 0;
function shot(camX: number, camZ: number, over: Partial<Shot> = {}): Shot {
  n += 1;
  return {
    id: `s${n}`,
    code: `1${String.fromCharCode(64 + n)}`,
    title: '',
    dialogue: '',
    notes: '',
    moveNote: '',
    aspectId: '16:9',
    thumbnail: '',
    camera: {
      x: camX,
      y: 1.6,
      z: camZ,
      tx: 2,
      ty: 1.4,
      tz: 0,
      roll: 0,
      focal: 50,
      sensorId: 'ff',
      aperture: 2.8,
      movement: 'static',
    },
    actors: [A, B],
    axisAId: 'ava',
    axisBId: 'ben',
    shotSize: 'MS',
    subjectId: undefined,
    durationSec: 2,
    action: '',
    ...over,
  };
}

describe('analyzeBoard — 180° rule across the cut sequence', () => {
  test('cutting to the far side flags the second shot', () => {
    const s1 = shot(2, 3);
    const s2 = shot(2, -3);
    const warnings = analyzeBoard([s1, s2]);
    expect(warnings.get(s2.id)?.[0].kind).toBe('line-cross');
    expect(warnings.get(s1.id)).toBeUndefined();
  });

  test('staying on one side is clean', () => {
    const warnings = analyzeBoard([shot(2, 3), shot(1, 4), shot(3, 2.5)]);
    expect(warnings.size).toBe(0);
  });

  test('a cutaway (shot without both subjects) resets the line', () => {
    const s1 = shot(2, 3);
    const cutaway = shot(10, 10, { actors: [A], axisAId: 'ava', axisBId: 'ben' });
    const s3 = shot(2, -3);
    const warnings = analyzeBoard([s1, cutaway, s3]);
    expect(warnings.size).toBe(0);
  });

  test('neutral shot on the line between sides is clean', () => {
    const s1 = shot(2, 3);
    const neutral = shot(9, 0); // on the line extension
    const s3 = shot(2, -3);
    const warnings = analyzeBoard([s1, neutral, s3]);
    expect(warnings.size).toBe(0);
  });
});

describe('analyzeBoard — 30° rule', () => {
  test('same subject, tiny reposition, same size -> jump cut warning', () => {
    const s1 = shot(0, 5, { subjectId: 'ava', shotSize: 'MS' });
    const s2 = shot(0.4, 5, { subjectId: 'ava', shotSize: 'MS' });
    const warnings = analyzeBoard([s1, s2]);
    expect(warnings.get(s2.id)?.some((w) => w.kind === 'jump-cut')).toBe(true);
  });

  test('same subject but 2-band size change -> clean', () => {
    const s1 = shot(0, 5, { subjectId: 'ava', shotSize: 'MS' });
    const s2 = shot(0.4, 3, { subjectId: 'ava', shotSize: 'CU' });
    const warnings = analyzeBoard([s1, s2]);
    expect(warnings.get(s2.id) ?? []).toHaveLength(0);
  });

  test('different subjects -> 30° rule not applied', () => {
    const s1 = shot(0, 5, { subjectId: 'ava', shotSize: 'MS' });
    const s2 = shot(0.4, 5, { subjectId: 'ben', shotSize: 'MS' });
    const warnings = analyzeBoard([s1, s2]);
    expect(warnings.size).toBe(0);
  });
});

describe('liveLineStatus — HUD pre-capture check', () => {
  const actors: Actor[] = [
    { ...A, color: '', rotY: 0, height: 1.75, pose: 'standing' },
    { ...B, color: '', rotY: 0, height: 1.75, pose: 'standing' },
  ];

  test('no axis configured -> none', () => {
    expect(liveLineStatus([], { x: 2, z: 3 }, actors, null, null).kind).toBe('none');
  });

  test('no prior shot -> first (free to establish either side)', () => {
    expect(liveLineStatus([], { x: 2, z: 3 }, actors, 'ava', 'ben').kind).toBe('first');
  });

  test('camera across the line from the last covering shot -> cross', () => {
    const status = liveLineStatus([shot(2, 3)], { x: 2, z: -3 }, actors, 'ava', 'ben');
    expect(status.kind).toBe('cross');
  });

  test('camera on the same side -> ok; on the line -> neutral', () => {
    expect(liveLineStatus([shot(2, 3)], { x: 1, z: 4 }, actors, 'ava', 'ben').kind).toBe('ok');
    expect(liveLineStatus([shot(2, 3)], { x: 9, z: 0 }, actors, 'ava', 'ben').kind).toBe(
      'neutral',
    );
  });
});
