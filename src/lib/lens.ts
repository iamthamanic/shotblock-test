/**
 * Real lens math — pinhole/thin-lens model.
 * Formulas and fixture values: docs/research/lens-math.md
 * Lengths in mm inside formulas; world distances in meters where suffixed `M`.
 */

export interface SensorFormat {
  id: string;
  name: string;
  /** mm */
  width: number;
  /** mm */
  height: number;
  /** circle of confusion, mm ("CoC common" convention) */
  coc: number;
}

export const SENSORS: readonly SensorFormat[] = [
  { id: 'ff', name: 'Full Frame (36×24)', width: 36.0, height: 24.0, coc: 0.029 },
  { id: 's35', name: 'Super 35 (24.89×18.66)', width: 24.89, height: 18.66, coc: 0.025 },
  { id: 's35-169', name: 'Super 35 16:9 (24.6×13.8)', width: 24.6, height: 13.8, coc: 0.02 },
  { id: 'm43', name: 'Micro 4/3 (17.3×13)', width: 17.3, height: 13.0, coc: 0.015 },
  { id: 'alexa65', name: 'ARRI Alexa 65 (54.12×25.58)', width: 54.12, height: 25.58, coc: 0.04 },
  { id: 'imax', name: 'IMAX 15/70 (70.41×52.63)', width: 70.41, height: 52.63, coc: 0.059 },
] as const;

export const DEFAULT_SENSOR_ID = 's35-169';

export const CINEMA_PRIMES = [16, 24, 35, 50, 85, 135] as const;

export const APERTURES = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16] as const;

export function getSensor(id: string): SensorFormat {
  const s = SENSORS.find((x) => x.id === id);
  return s ?? SENSORS[0];
}

const RAD2DEG = 180 / Math.PI;

/** FOV in degrees across a sensor dimension d (mm) for focal f (mm). */
export function fovDeg(d: number, f: number): number {
  return 2 * Math.atan(d / (2 * f)) * RAD2DEG;
}

/** Horizontal FOV in degrees. */
export function hFovDeg(sensor: SensorFormat, focal: number): number {
  return fovDeg(sensor.width, focal);
}

/** Vertical FOV in degrees — the value three.js PerspectiveCamera.fov expects. */
export function vFovDeg(sensor: SensorFormat, focal: number): number {
  return fovDeg(sensor.height, focal);
}

/** Hyperfocal distance in mm: H = f²/(N·c) + f */
export function hyperfocalMm(focal: number, aperture: number, coc: number): number {
  return (focal * focal) / (aperture * coc) + focal;
}

export interface DofResult {
  /** meters */
  hyperfocalM: number;
  /** meters */
  nearM: number;
  /** meters; Infinity when subject at/beyond hyperfocal */
  farM: number;
  /** meters; Infinity when farM is Infinity */
  totalM: number;
}

/**
 * Depth of field limits for focal f (mm), aperture N, CoC c (mm),
 * subject distance in meters.
 */
export function depthOfField(
  focal: number,
  aperture: number,
  coc: number,
  subjectM: number,
): DofResult {
  const H = hyperfocalMm(focal, aperture, coc);
  const s = subjectM * 1000;
  const near = (s * (H - focal)) / (H + s - 2 * focal);
  const far = s >= H ? Infinity : (s * (H - focal)) / (H - s);
  return {
    hyperfocalM: H / 1000,
    nearM: near / 1000,
    farM: far === Infinity ? Infinity : far / 1000,
    totalM: far === Infinity ? Infinity : (far - near) / 1000,
  };
}

/**
 * Fraction of frame height occupied by a subject of height subjectHM (m)
 * at perpendicular depth depthM (m) along the optical axis.
 * fraction = (f · h) / (d · sensorHeight); f/sh dimensionless so meters are fine.
 */
export function framingFraction(
  focal: number,
  sensorHeight: number,
  subjectHM: number,
  depthM: number,
): number {
  if (depthM <= 0) return Infinity;
  return (focal * subjectHM) / (depthM * sensorHeight);
}

/** World-space height (m) covered by the frame at depth d (m), given vertical FOV in degrees. */
export function frameHeightAtDepth(depthM: number, vfovDegrees: number): number {
  return 2 * depthM * Math.tan((vfovDegrees / 2) * (Math.PI / 180));
}

/** Human-readable DoF summary, e.g. "2.74–3.32 m (0.58 m)" */
export function formatDof(d: DofResult): string {
  const near = d.nearM.toFixed(2);
  if (d.farM === Infinity) return `${near} m–∞`;
  return `${near}–${d.farM.toFixed(2)} m (${d.totalM.toFixed(2)} m)`;
}
