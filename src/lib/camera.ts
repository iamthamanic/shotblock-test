/**
 * Pure camera helpers: forward vector, subject framing, live shot analysis,
 * camera-angle classification (thresholds from
 * docs/research/storyboard-conventions.md §2).
 */

import { depthOfField, frameHeightAtDepth, getSensor, hFovDeg, vFovDeg, type DofResult } from './lens';
import type { CameraAngle } from './prompt';
import { classifyShotSize, type ShotSizeBand } from './shotSize';
import type { Actor, CameraItem, ShotCameraSnap } from './types';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

type CameraLike = Pick<
  CameraItem,
  'x' | 'y' | 'z' | 'tx' | 'ty' | 'tz' | 'roll' | 'focal' | 'sensorId' | 'aperture'
>;

export function forwardOf(cam: CameraLike): Vec3 {
  const dx = cam.tx - cam.x;
  const dy = cam.ty - cam.y;
  const dz = cam.tz - cam.z;
  const len = Math.hypot(dx, dy, dz) || 1;
  return { x: dx / len, y: dy / len, z: dz / len };
}

/** Perpendicular depth from camera to a world point along the optical axis. */
export function depthAlong(cam: CameraLike, p: Vec3): number {
  const f = forwardOf(cam);
  return (p.x - cam.x) * f.x + (p.y - cam.y) * f.y + (p.z - cam.z) * f.z;
}

const MIN_SUBJECT_DEPTH_M = 0.3;

/**
 * The actor the camera is "about": smallest angular offset from the optical
 * axis among actors in front of the camera (chest height used as the aim point).
 */
export function primarySubject(cam: CameraLike, actors: readonly Actor[]): Actor | undefined {
  const f = forwardOf(cam);
  let best: Actor | undefined;
  let bestAngle = Infinity;
  for (const a of actors) {
    const aim = { x: a.x, y: a.height * 0.73, z: a.z }; // chest landmark
    const depth = depthAlong(cam, aim);
    if (depth < MIN_SUBJECT_DEPTH_M) continue;
    const dx = aim.x - cam.x;
    const dy = aim.y - cam.y;
    const dz = aim.z - cam.z;
    const len = Math.hypot(dx, dy, dz) || 1;
    const cos = (dx * f.x + dy * f.y + dz * f.z) / len;
    const angle = Math.acos(Math.min(1, Math.max(-1, cos)));
    if (angle < bestAngle) {
      bestAngle = angle;
      best = a;
    }
  }
  return best;
}

/** Camera pitch in degrees; positive = tilted up. */
export function pitchDeg(cam: CameraLike): number {
  return Math.asin(Math.max(-1, Math.min(1, forwardOf(cam).y))) * (180 / Math.PI);
}

/**
 * Classify the camera angle for prompts/HUD.
 * Order matters: roll (dutch) wins, then extreme pitches, then height bands.
 */
export function classifyAngle(cam: CameraLike): CameraAngle {
  if (Math.abs(cam.roll) > 5) return 'dutch';
  const pitch = pitchDeg(cam);
  if (pitch <= -60) return 'overhead';
  if (pitch >= 45 && cam.y <= 0.4) return 'wormsEye';
  if (cam.y >= 1.9 && pitch <= -10) return 'high';
  if (cam.y <= 1.2 && pitch >= 10) return 'low';
  if (cam.y >= 0.75 && cam.y < 1.0) return 'hipLevel';
  if (cam.y >= 1.25 && cam.y < 1.45) return 'shoulderLevel';
  return 'eyeLevel';
}

export interface ShotAnalysis {
  subject?: Actor;
  /** depth along optical axis to subject, m */
  depthM?: number;
  /** frame height at subject plane, m */
  frameHeightM?: number;
  band: ShotSizeBand;
  angle: CameraAngle;
  hfovDeg: number;
  vfovDeg: number;
  dof?: DofResult;
  sensorName: string;
}

/** Everything the HUD and the capture pipeline need, from camera + actors. */
export function analyzeShot(cam: CameraLike, actors: readonly Actor[]): ShotAnalysis {
  const sensor = getSensor(cam.sensorId);
  const vfov = vFovDeg(sensor, cam.focal);
  const hfov = hFovDeg(sensor, cam.focal);
  const subject = primarySubject(cam, actors);
  const angle = classifyAngle(cam);
  if (!subject) {
    return {
      band: classifyShotSize(1.75, Infinity),
      angle,
      hfovDeg: hfov,
      vfovDeg: vfov,
      sensorName: sensor.name,
    };
  }
  const depth = depthAlong(cam, { x: subject.x, y: subject.height * 0.73, z: subject.z });
  const frameH = frameHeightAtDepth(depth, vfov);
  return {
    subject,
    depthM: depth,
    frameHeightM: frameH,
    band: classifyShotSize(subject.height, frameH),
    angle,
    hfovDeg: hfov,
    vfovDeg: vfov,
    dof: depthOfField(cam.focal, cam.aperture, sensor.coc, depth),
    sensorName: sensor.name,
  };
}

/** Snapshot of the live camera fields stored on a captured shot. */
export function snapCamera(cam: CameraItem): ShotCameraSnap {
  return {
    x: cam.x,
    y: cam.y,
    z: cam.z,
    tx: cam.tx,
    ty: cam.ty,
    tz: cam.tz,
    roll: cam.roll,
    focal: cam.focal,
    sensorId: cam.sensorId,
    aperture: cam.aperture,
    movement: cam.movement,
  };
}
