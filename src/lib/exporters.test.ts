import { describe, expect, test } from 'vitest';
import {
  promptBundleMarkdown,
  promptForShot,
  resolveLighting,
  resolveStyle,
  storyboardSheetHTML,
  subjectClause,
} from './exporters';
import type { SceneMeta } from '../state/store';
import type { Shot } from './types';

const scene: SceneMeta = {
  projectName: 'Test',
  sceneName: 'INT. DINER — NIGHT',
  aspectId: '16:9',
  description: 'in a dim diner at night',
  lightingKey: 'windowSoft',
  lightingText: '',
  styleKey: 'cinematic35',
  styleText: '',
  targetModel: 'generic',
  envPanorama: '',
  keyLightKey: 'none',
};

const shot: Shot = {
  id: 's1',
  code: '1A',
  title: 'Shot 1',
  dialogue: '',
  notes: '',
  moveNote: '',
  aspectId: '16:9',
  thumbnail: '',
  camera: {
    x: -2,
    y: 1.55,
    z: 3,
    tx: 0,
    ty: 1.4,
    tz: 0,
    roll: 0,
    focal: 50,
    sensorId: 's35-169',
    aperture: 2.8,
    movement: 'dollyIn',
  },
  actors: [
    { id: 'ava', name: 'Ava', x: -0.9, z: 0 },
    { id: 'ben', name: 'Ben', x: 0.9, z: 0.2 },
  ],
  axisAId: 'ava',
  axisBId: 'ben',
  shotSize: 'MS',
  subjectId: 'ava',
  durationSec: 2,
  action: 'Ava slides the envelope across the table',
};

describe('scene meta resolution', () => {
  test('preset keys resolve to research vocabulary strings', () => {
    expect(resolveLighting(scene)).toContain('window light');
    expect(resolveStyle(scene)).toContain('35mm film');
  });
  test('free text overrides the preset', () => {
    expect(resolveLighting({ ...scene, lightingText: 'single match flare' })).toBe(
      'single match flare',
    );
  });
});

describe('subjectClause', () => {
  test('uses the action line when present', () => {
    expect(subjectClause(shot)).toContain('envelope');
  });
  test('falls back to the primary subject name', () => {
    expect(subjectClause({ ...shot, action: '' })).toContain('Ava');
  });
});

describe('promptForShot', () => {
  test('weaves shot data into the flat template', () => {
    const { prompt } = promptForShot(shot, scene, 'generic');
    expect(prompt).toContain('Medium shot');
    expect(prompt).toContain('50mm');
    expect(prompt).toContain('Slow dolly in');
    expect(prompt).toContain('dim diner');
  });
});

describe('bundle + sheet outputs', () => {
  test('markdown bundle lists every shot with its code', () => {
    const md = promptBundleMarkdown([shot, { ...shot, id: 's2', code: '1B' }], scene, 'kling2x');
    expect(md).toContain('## Shot 1A');
    expect(md).toContain('## Shot 1B');
    expect(md).toContain('Negative prompt:');
  });

  test('storyboard sheet is a 6-up grid with codes, lens data and timing', () => {
    const html = storyboardSheetHTML([shot], scene, 'generic');
    expect(html).toContain('repeat(3, 1fr)');
    expect(html).toContain('1A');
    expect(html).toContain('50mm');
    expect(html).toContain('dollyIn · 2s · in 00:00:00:00');
    expect(html).toContain('aspect-ratio: 16 / 9');
  });

  test('sheet escapes HTML in user text', () => {
    const evil = { ...shot, action: '<script>alert(1)</script>' };
    const html = storyboardSheetHTML([evil], scene, 'generic');
    expect(html).not.toContain('<script>alert');
    expect(html).toContain('&lt;script&gt;');
  });

  test('sheet drops non-data-URL thumbnails (crafted project files)', () => {
    const evil = { ...shot, thumbnail: '" onerror="alert(1)' };
    const html = storyboardSheetHTML([evil], scene, 'generic');
    expect(html).not.toContain('onerror');
    expect(html).toContain('no frame');
    const js = { ...shot, thumbnail: 'javascript:alert(1)' };
    expect(storyboardSheetHTML([js], scene, 'generic')).not.toContain('javascript:');
    const good = { ...shot, thumbnail: 'data:image/jpeg;base64,abc' };
    expect(storyboardSheetHTML([good], scene, 'generic')).toContain('data:image/jpeg;base64,abc');
  });
});
