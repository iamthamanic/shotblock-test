import { describe, expect, test } from 'vitest';
import { animaticTimeline } from './animaticExport';
import { colorName, hexToHsl } from './color';
import { CROWD_MAX, clampCrowdDim, crowdSlots } from './crowd';
import { nameWithColor, shotListJSON, subjectClause } from './exporters';
import type { SceneMeta } from '../state/store';
import type { Shot } from './types';

function shot(over: Partial<Shot> = {}): Shot {
  return {
    id: 's1',
    code: '1A',
    title: 'Shot 1',
    thumbnail: 'data:image/jpeg;base64,abc',
    camera: {
      x: 0, y: 1.5, z: 3, tx: 0, ty: 1.4, tz: 0,
      roll: 0, focal: 50, sensorId: 'ff', aperture: 2.8, movement: 'static',
    },
    actors: [
      { id: 'a', name: 'Maya', x: -1, z: 0, color: '#e07a5f' },
      { id: 'b', name: 'Dan', x: 1, z: 0, color: '#3d8bfd' },
    ],
    shotSize: 'MS',
    subjectId: 'a',
    durationSec: 2,
    action: '',
    dialogue: '',
    notes: '',
    moveNote: '',
    aspectId: '16:9',
    ...over,
  };
}

const scene: SceneMeta = {
  projectName: 'Test',
  sceneName: 'INT. TEST — DAY',
  description: 'a test stage',
  lightingKey: 'windowSoft',
  lightingText: '',
  styleKey: 'cinematic35',
  styleText: '',
  targetModel: 'generic',
  aspectId: '16:9',
  envPanorama: '',
  keyLightKey: 'none',
};

describe('crowd array (libtv 群众阵列)', () => {
  test('3×3 produces 9 slots inside the footprint', () => {
    const slots = crowdSlots(3, 3, 2.4, 2.4);
    expect(slots).toHaveLength(9);
    for (const s of slots) {
      expect(Math.abs(s.x)).toBeLessThanOrEqual(1.2 + 0.15);
      expect(Math.abs(s.z)).toBeLessThanOrEqual(1.2 + 0.15);
    }
  });

  test('1×1 sits at the origin (no spread, jitter only)', () => {
    const [s] = crowdSlots(1, 1, 2, 2);
    expect(Math.abs(s.x)).toBeLessThan(0.25);
    expect(Math.abs(s.z)).toBeLessThan(0.25);
  });

  test('layout is deterministic across calls', () => {
    expect(crowdSlots(4, 5, 3, 3)).toEqual(crowdSlots(4, 5, 3, 3));
  });

  test('dimensions clamp to sane bounds', () => {
    expect(clampCrowdDim(0)).toBe(1);
    expect(clampCrowdDim(99)).toBe(CROWD_MAX);
    expect(crowdSlots(99, 99, 5, 5)).toHaveLength(CROWD_MAX * CROWD_MAX);
  });

  test('height scale stays human (0.92–1.08)', () => {
    for (const s of crowdSlots(5, 5, 4, 4)) {
      expect(s.scale).toBeGreaterThanOrEqual(0.92);
      expect(s.scale).toBeLessThanOrEqual(1.08);
    }
  });
});

describe('color names (libtv 色块站位)', () => {
  test('primary hues resolve to plain words', () => {
    expect(colorName('#e63946')).toBe('red');
    expect(colorName('#3d8bfd')).toBe('blue');
    expect(colorName('#7bbf8e')).toBe('green');
    expect(colorName('#b48ec9')).toBe('purple');
  });

  test('actor palette amber resolves', () => {
    expect(colorName('#e8b04b')).toBe('amber');
  });

  test('achromatics and invalid input', () => {
    expect(colorName('#111111')).toBe('black');
    expect(colorName('#fafafa')).toBe('white');
    expect(colorName('#808080')).toBe('gray');
    expect(colorName('not-a-color')).toBe('');
    expect(hexToHsl('zzz')).toBeNull();
  });
});

describe('prompt marker references', () => {
  test('subject clause tags the subject color', () => {
    expect(subjectClause(shot())).toBe('Maya (in red) holds the moment');
  });

  test('two-shot clause tags both actors', () => {
    expect(subjectClause(shot({ subjectId: undefined }))).toBe(
      'Maya (in red) and Dan (in blue) in the scene',
    );
  });

  test('explicit action line wins, untagged', () => {
    expect(subjectClause(shot({ action: 'Maya slams the door' }))).toBe('Maya slams the door');
  });

  test('snapshot without color falls back to bare name', () => {
    expect(nameWithColor({ id: 'x', name: 'Ava', x: 0, z: 0 })).toBe('Ava');
  });
});

describe('shot list JSON (agent export)', () => {
  test('serializes structured plan with prompt and blocking markers', () => {
    const parsed = JSON.parse(shotListJSON([shot(), shot({ id: 's2', code: '1B', durationSec: 3 })], scene, 'generic'));
    expect(parsed.tool).toBe('shotblock');
    expect(parsed.shots).toHaveLength(2);
    expect(parsed.totalSec).toBe(5);
    expect(parsed.shots[0].camera.focalMm).toBe(50);
    expect(parsed.shots[0].blocking[0]).toMatchObject({ name: 'Maya', marker: 'red' });
    expect(parsed.shots[0].prompt).toContain('Maya');
    expect(parsed.shots[1].timecodeIn).toBe('00:00:02:00');
  });

  test('marks ride along when present', () => {
    const markA = { x: 0, y: 1.5, z: 4, tx: 0, ty: 1.4, tz: 0, focal: 24 };
    const markB = { ...markA, z: 2 };
    const s = shot();
    const withMarks = { ...s, camera: { ...s.camera, marks: [markA, markB] } };
    const parsed = JSON.parse(shotListJSON([withMarks], scene, 'generic'));
    expect(parsed.shots[0].camera.marks[1].z).toBe(2);
  });
});

describe('animatic timeline', () => {
  test('frame counts follow durations at 24fps', () => {
    const tl = animaticTimeline([shot({ durationSec: 2 }), shot({ id: 's2', durationSec: 0.5 })]);
    expect(tl.map((t) => t.frames)).toEqual([48, 12]);
  });

  test('shots without canvas thumbnails are skipped', () => {
    const tl = animaticTimeline([shot(), shot({ id: 's2', thumbnail: '' })]);
    expect(tl).toHaveLength(1);
  });
});
