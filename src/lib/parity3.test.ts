import { describe, expect, it } from 'vitest';
import { resolveLighting } from './exporters';
import { isGlb } from './modelAssets';
import { KEY_LIGHT_PRESETS } from './prompt';
import type { SceneMeta } from '../state/store';

const scene = (over: Partial<SceneMeta>): SceneMeta => ({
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
  ...over,
});

describe('key light presets (libtv 主光位)', () => {
  it('every preset except none has a prompt phrase and a label', () => {
    for (const [key, p] of Object.entries(KEY_LIGHT_PRESETS)) {
      expect(p.label.length).toBeGreaterThan(0);
      if (key === 'none') expect(p.phrase).toBe('');
      else expect(p.phrase.length).toBeGreaterThan(10);
    }
  });

  it('covers the classic positions: rembrandt, split, rim, butterfly, underlight', () => {
    expect(Object.keys(KEY_LIGHT_PRESETS)).toEqual(
      expect.arrayContaining(['rembrandtL', 'rembrandtR', 'sideL', 'sideR', 'rim', 'top', 'under', 'front']),
    );
  });

  it('camera-left presets use positive azimuth, camera-right negative', () => {
    expect(KEY_LIGHT_PRESETS.rembrandtL.az).toBeGreaterThan(0);
    expect(KEY_LIGHT_PRESETS.rembrandtR.az).toBeLessThan(0);
    expect(KEY_LIGHT_PRESETS.under.el).toBeLessThan(0);
  });
});

describe('resolveLighting with key light', () => {
  it('appends the key phrase to the mood preset', () => {
    const s = scene({ keyLightKey: 'rembrandtL' });
    const lighting = resolveLighting(s);
    expect(lighting).toContain('window light');
    expect(lighting).toContain('Rembrandt key from camera-left');
  });

  it('none leaves the lighting sentence untouched', () => {
    expect(resolveLighting(scene({}))).not.toContain(';');
  });

  it('key phrase still applies over free-text lighting', () => {
    const s = scene({ lightingText: 'candlelit interior', keyLightKey: 'rim' });
    expect(resolveLighting(s)).toBe('candlelit interior; key behind the subject, strong rim light silhouette');
  });
});

describe('GLB import validation', () => {
  const glbHeader = (magic: number) => {
    const buf = new ArrayBuffer(16);
    new DataView(buf).setUint32(0, magic, true);
    return buf;
  };

  it('accepts the binary glTF magic', () => {
    expect(isGlb(glbHeader(0x46546c67))).toBe(true);
  });

  it('rejects other content and short buffers', () => {
    expect(isGlb(glbHeader(0x12345678))).toBe(false);
    expect(isGlb(new ArrayBuffer(4))).toBe(false);
  });
});
