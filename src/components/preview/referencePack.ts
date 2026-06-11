/**
 * Consistency reference pack (libtv parity: 多角色换机位一致性 — their
 * 2026-06 headline workflow). One zip with everything a video model needs
 * to keep characters and staging consistent across camera changes:
 * per-character turnaround renders (front/side/back), every captured shot
 * frame, the per-shot prompts, and the machine-readable shot list.
 */

import { downloadBlob } from '../../lib/animaticExport';
import { promptBundleMarkdown, shotListJSON } from '../../lib/exporters';
import { headHeightY } from '../../lib/pose';
import { useStore } from '../../state/store';
import { capturePreviewJpeg } from './previewGl';

const RENDER_SETTLE_MS = 350;
const JPEG_QUALITY = 0.9;
const TURNAROUND_FOCAL_MM = 35;

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const slug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'character';

interface TurnaroundFrame {
  actorName: string;
  angle: 'front' | 'side' | 'back';
  dataUrl: string;
}

const ANGLES: Array<{ angle: TurnaroundFrame['angle']; az: number }> = [
  { angle: 'front', az: 0 },
  { angle: 'side', az: Math.PI / 2 },
  { angle: 'back', az: Math.PI },
];

/**
 * Renders each character alone on a bare stage from three angles by
 * borrowing the active camera (captureAll's pattern), then restores
 * the camera and the scene.
 */
export async function captureTurnarounds(
  onProgress?: (done: number, total: number) => void,
): Promise<TurnaroundFrame[]> {
  const { actors, cameras, activeCameraId } = useStore.getState();
  const cam = cameras.find((c) => c.id === activeCameraId) ?? cameras[0];
  const subjects = actors.filter((a) => !a.hidden);
  if (!cam || subjects.length === 0) return [];

  const saved = { ...cam };
  const frames: TurnaroundFrame[] = [];
  const total = subjects.length * ANGLES.length;

  try {
    for (const actor of subjects) {
      useStore.getState().setSoloActor(actor.id);
      // frame mid-body for the actual pose (a fallen actor sits near the floor)
      const aimY = Math.max(headHeightY(actor) * 0.55, 0.25);
      const dist = Math.max(actor.height * 2.5, 2.6);
      for (const { angle, az } of ANGLES) {
        // camera sits along the actor's facing (rotated per angle), looking back
        const dirX = -Math.sin(actor.rotY + az);
        const dirZ = -Math.cos(actor.rotY + az);
        useStore.getState().updateCamera(cam.id, {
          x: actor.x + dirX * dist,
          y: aimY,
          z: actor.z + dirZ * dist,
          tx: actor.x,
          ty: aimY,
          tz: actor.z,
          focal: TURNAROUND_FOCAL_MM,
        });
        await sleep(RENDER_SETTLE_MS);
        const dataUrl = capturePreviewJpeg(JPEG_QUALITY);
        if (dataUrl) frames.push({ actorName: actor.name, angle, dataUrl });
        onProgress?.(frames.length, total);
      }
    }
  } finally {
    useStore.getState().setSoloActor(null);
    useStore.getState().updateCamera(cam.id, saved);
  }
  return frames;
}

function packReadme(characters: string[], shotCount: number): string {
  return [
    'Shotblock consistency reference pack',
    '====================================',
    '',
    'Feed these files together to your video model (as reference images +',
    'prompt) so characters and staging stay consistent across camera changes:',
    '',
    '  characters/  per-character turnarounds (front / side / back)',
    '  shots/       one frame per planned camera setup',
    '  prompts.md   ready-to-paste prompt per shot',
    '  shotlist.json machine-readable plan (camera geometry, lens, blocking)',
    '',
    `Characters: ${characters.join(', ') || '—'}`,
    `Shots: ${shotCount}`,
    '',
    'Workflow: pick a shot frame, attach the turnarounds of the characters in',
    'it, paste the matching prompt, and generate. Repeat per shot — the same',
    'references keep identities locked from every angle.',
  ].join('\n');
}

let packing = false;

/** Builds and downloads the zip. Returns false when there was nothing to pack. */
export async function exportReferencePack(
  onProgress?: (done: number, total: number) => void,
): Promise<boolean> {
  if (packing) return false;
  packing = true;
  try {
    const { default: JSZip } = await import('jszip');
    const { shots, scene } = useStore.getState();

    const turnarounds = await captureTurnarounds(onProgress);
    if (turnarounds.length === 0 && shots.length === 0) return false;

    const zip = new JSZip();
    for (const t of turnarounds) {
      zip.file(`characters/${slug(t.actorName)}_${t.angle}.jpg`, t.dataUrl.split(',')[1], {
        base64: true,
      });
    }
    for (const shot of shots) {
      if (shot.thumbnail.startsWith('data:image/')) {
        zip.file(`shots/${shot.code}.jpg`, shot.thumbnail.split(',')[1], { base64: true });
      }
    }
    if (shots.length > 0) {
      zip.file('prompts.md', promptBundleMarkdown(shots, scene, scene.targetModel));
      zip.file('shotlist.json', shotListJSON(shots, scene, scene.targetModel));
    }
    zip.file('README.txt', packReadme([...new Set(turnarounds.map((t) => t.actorName))], shots.length));

    const blob = await zip.generateAsync({ type: 'blob' });
    downloadBlob('shotblock-reference-pack.zip', blob);
    return true;
  } finally {
    packing = false;
  }
}
