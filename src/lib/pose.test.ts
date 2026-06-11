import { describe, expect, it } from 'vitest';
import { nameWithColor } from './exporters';
import {
  clampRig,
  DEFAULT_RIG,
  headHeightY,
  isPoseKey,
  JOINT_DEFS,
  pelvisY,
  POSE_KEYS,
  POSE_PRESETS,
  poseDescriptor,
  presetRig,
  resolveRig,
} from './pose';
import type { PoseRig } from './types';

const H = 1.75;

describe('pose presets', () => {
  it('every preset stays within its joint limits', () => {
    for (const key of POSE_KEYS) {
      const rig = presetRig(key);
      for (const def of JOINT_DEFS) {
        const v = rig[def.key];
        expect(v, `${key}.${String(def.key)}`).toBeGreaterThanOrEqual(def.min);
        expect(v, `${key}.${String(def.key)}`).toBeLessThanOrEqual(def.max);
      }
    }
  });

  it('exposes the libtv preset set: stand/sit/walk/run/point/fight/crouch/fallen/talk', () => {
    expect(POSE_KEYS).toHaveLength(9);
    expect(POSE_KEYS).toContain('fighting');
    expect(POSE_KEYS).toContain('fallen');
  });

  it('joint defs cover every rig key exactly once', () => {
    const keys = JOINT_DEFS.map((j) => j.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys.sort()).toEqual((Object.keys(DEFAULT_RIG) as Array<keyof PoseRig>).sort());
  });

  it('isPoseKey accepts presets and rejects junk', () => {
    expect(isPoseKey('sitting')).toBe(true);
    expect(isPoseKey('flying')).toBe(false);
    expect(isPoseKey(undefined)).toBe(false);
  });
});

describe('resolveRig', () => {
  it('returns the preset base when no overrides exist', () => {
    expect(resolveRig({ pose: 'sitting' }).lKnee).toBe(85);
  });

  it('merges clamped joint overrides over the preset', () => {
    const rig = resolveRig({ pose: 'standing', rig: { lElbow: 999, headYaw: -30 } });
    expect(rig.lElbow).toBe(145);
    expect(rig.headYaw).toBe(-30);
  });

  it('falls back to standing for legacy/unknown pose keys', () => {
    expect(resolveRig({ pose: 'bogus' as never }).lHipPitch).toBe(0);
  });
});

describe('clampRig', () => {
  it('drops non-finite values and clamps out-of-range ones', () => {
    const out = clampRig({ lKnee: NaN, rKnee: -50, torsoPitch: 400 } as Partial<PoseRig>);
    expect(out.lKnee).toBeUndefined();
    expect(out.rKnee).toBe(0);
    expect(out.torsoPitch).toBe(90);
  });
});

describe('forward kinematics heights', () => {
  it('standing head sits near the classic 0.93h eye band', () => {
    const y = headHeightY({ pose: 'standing', height: H });
    expect(y).toBeGreaterThan(H * 0.88);
    expect(y).toBeLessThan(H * 0.97);
  });

  it('sitting drops the head roughly to chair height', () => {
    const sit = headHeightY({ pose: 'sitting', height: H });
    const stand = headHeightY({ pose: 'standing', height: H });
    // chair sit ≈ 0.45m seat + ~0.8m upper body ≈ 0.76 of standing height
    expect(sit).toBeLessThan(stand * 0.8);
    expect(sit).toBeGreaterThan(1.0);
  });

  it('fallen body lies close to the ground', () => {
    expect(headHeightY({ pose: 'fallen', height: H })).toBeLessThan(0.55);
    expect(pelvisY(presetRig('fallen'), H)).toBeLessThan(0.35);
  });

  it('crouching is lower than standing but above sitting-on-floor', () => {
    const crouch = headHeightY({ pose: 'crouching', height: H });
    expect(crouch).toBeLessThan(headHeightY({ pose: 'standing', height: H }));
    expect(crouch).toBeGreaterThan(0.5);
  });

  it('mixed recline + forward lean composes like the mesh (sit-up from fallen)', () => {
    // fallen (bodyPitch 86, headPitch -8) + torso crunch 60°: effective torso
    // tilt is 86−60=26°, head 26−(−8)=34° → head ≈ 0.29 + 0.47 + 0.19 ≈ 0.95m
    const y = headHeightY({ pose: 'fallen', rig: { torsoPitch: 60 }, height: H });
    expect(y).toBeGreaterThan(0.85);
    expect(y).toBeLessThan(1.05);
  });
});

describe('pose descriptors in prompts', () => {
  it('standing is silent; others read naturally', () => {
    expect(poseDescriptor('standing')).toBe('');
    expect(poseDescriptor('sitting')).toBe('seated');
    expect(poseDescriptor('fallen')).toBe('lying on the ground');
    expect(poseDescriptor(undefined)).toBe('');
  });

  it('nameWithColor combines color and pose tags', () => {
    expect(nameWithColor({ id: 'a', name: 'Maya', x: 0, z: 0, color: '#e63946', pose: 'sitting' })).toBe(
      'Maya (in red, seated)',
    );
    expect(nameWithColor({ id: 'a', name: 'Dan', x: 0, z: 0, pose: 'running' })).toBe(
      'Dan (running mid-stride)',
    );
    expect(nameWithColor({ id: 'a', name: 'Sam', x: 0, z: 0, color: '#e63946', pose: 'standing' })).toBe(
      'Sam (in red)',
    );
  });
});

describe('POSE_PRESETS sanity', () => {
  it('standing preset is the neutral rig', () => {
    expect(POSE_PRESETS.standing).toEqual({});
  });
});
