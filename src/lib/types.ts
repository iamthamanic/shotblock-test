/** Scene entity types shared by the store, 3D components, and pure helpers. */

import type { Movement } from './prompt';
import type { ShotSizeCode } from './shotSize';

export interface Actor {
  id: string;
  name: string;
  color: string;
  x: number;
  z: number;
  /** facing, radians around Y */
  rotY: number;
  /** meters */
  height: number;
}

export type PropKind = 'box' | 'cylinder';

export interface PropItem {
  id: string;
  name: string;
  kind: PropKind;
  x: number;
  z: number;
  rotY: number;
  /** width, depth, height in meters */
  w: number;
  d: number;
  h: number;
  color: string;
}

export interface CameraItem {
  id: string;
  name: string;
  x: number;
  y: number;
  z: number;
  /** look-at target */
  tx: number;
  ty: number;
  tz: number;
  /** dutch roll, degrees */
  roll: number;
  /** mm */
  focal: number;
  sensorId: string;
  /** f-number */
  aperture: number;
  movement: Movement;
}

export interface ShotCameraSnap {
  x: number;
  y: number;
  z: number;
  tx: number;
  ty: number;
  tz: number;
  roll: number;
  focal: number;
  sensorId: string;
  aperture: number;
  movement: Movement;
}

export interface ShotActorSnap {
  id: string;
  name: string;
  x: number;
  z: number;
}

export interface Shot {
  id: string;
  /** setup code, e.g. "1A" */
  code: string;
  /** JPEG data URL captured from the camera preview */
  thumbnail: string;
  camera: ShotCameraSnap;
  actors: ShotActorSnap[];
  axisAId?: string;
  axisBId?: string;
  shotSize: ShotSizeCode;
  /** primary framed subject at capture time */
  subjectId?: string;
  durationSec: number;
  /** editable action/description line */
  action: string;
}

export type Selection =
  | { type: 'actor'; id: string }
  | { type: 'prop'; id: string }
  | { type: 'camera'; id: string }
  | null;
