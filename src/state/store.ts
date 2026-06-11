import { create } from 'zustand';
import { analyzeShot, snapCamera } from '../lib/camera';
import { makeId, shotCode } from '../lib/ids';
import { DEFAULT_SENSOR_ID } from '../lib/lens';
import type { Movement, TargetModel } from '../lib/prompt';
import type { Actor, CameraItem, PropItem, Selection, Shot } from '../lib/types';

export interface SceneMeta {
  description: string;
  lightingKey: string;
  lightingText: string;
  styleKey: string;
  styleText: string;
  targetModel: TargetModel;
}

export interface ShotblockState {
  actors: Actor[];
  props: PropItem[];
  cameras: CameraItem[];
  shots: Shot[];
  selection: Selection;
  activeCameraId: string | null;
  axisAId: string | null;
  axisBId: string | null;
  /** monotonic counter for setup letters (never reused after deletes) */
  setupCounter: number;
  scene: SceneMeta;
  isDragging: boolean;
  playerOpen: boolean;
  exportOpen: boolean;

  addActor: () => void;
  addProp: (kind: PropItem['kind']) => void;
  addCamera: () => void;
  updateActor: (id: string, patch: Partial<Actor>) => void;
  updateProp: (id: string, patch: Partial<PropItem>) => void;
  updateCamera: (id: string, patch: Partial<CameraItem>) => void;
  removeSelected: () => void;
  select: (sel: Selection) => void;
  setActiveCamera: (id: string) => void;
  setAxis: (aId: string | null, bId: string | null) => void;
  aimActiveCameraAt: (actorId: string) => void;
  captureShot: (thumbnail: string) => void;
  updateShot: (id: string, patch: Partial<Shot>) => void;
  removeShot: (id: string) => void;
  moveShot: (id: string, dir: -1 | 1) => void;
  setScene: (patch: Partial<SceneMeta>) => void;
  setDragging: (v: boolean) => void;
  setPlayerOpen: (v: boolean) => void;
  setExportOpen: (v: boolean) => void;
  loadProject: (json: string) => boolean;
  serialize: () => string;
}

const ACTOR_COLORS = ['#e8b04b', '#5aa7d9', '#c96b6b', '#7bbf8e', '#b48ec9', '#d9985a'];
const DEFAULT_MOVEMENT: Movement = 'static';

function demoScene() {
  const ava: Actor = {
    id: makeId('actor'),
    name: 'Ava',
    color: ACTOR_COLORS[0],
    x: -0.9,
    z: 0,
    rotY: -Math.PI / 2,
    height: 1.7,
  };
  const ben: Actor = {
    id: makeId('actor'),
    name: 'Ben',
    color: ACTOR_COLORS[1],
    x: 0.9,
    z: 0.2,
    rotY: Math.PI / 2,
    height: 1.82,
  };
  const table: PropItem = {
    id: makeId('prop'),
    name: 'Table',
    kind: 'box',
    x: 0,
    z: 0.1,
    rotY: 0,
    w: 1.1,
    d: 0.8,
    h: 0.75,
    color: '#6b5d4a',
  };
  const camA: CameraItem = {
    id: makeId('cam'),
    name: 'CAM A',
    x: -2.2,
    y: 1.55,
    z: 3.2,
    tx: 0.9,
    ty: 1.45,
    tz: 0.2,
    roll: 0,
    focal: 50,
    sensorId: DEFAULT_SENSOR_ID,
    aperture: 2.8,
    movement: DEFAULT_MOVEMENT,
  };
  return { actors: [ava, ben], props: [table], cameras: [camA] };
}

const STORAGE_KEY = 'shotblock-project-v1';

interface PersistedProject {
  actors: Actor[];
  props: PropItem[];
  cameras: CameraItem[];
  shots: Shot[];
  axisAId: string | null;
  axisBId: string | null;
  setupCounter: number;
  scene: SceneMeta;
  activeCameraId: string | null;
}

function defaultScene(): SceneMeta {
  return {
    description: 'in a dim diner at night, rain streaking the window behind them',
    lightingKey: 'windowSoft',
    lightingText: '',
    styleKey: 'cinematic35',
    styleText: '',
    targetModel: 'generic',
  };
}

const finite = (v: unknown, fallback: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? v : fallback;

/**
 * Minimal runtime guards over untrusted project JSON (file load or
 * localStorage): clamp the numbers that drive geometry/timing, and drop
 * thumbnails that are not canvas-captured data URLs.
 */
function sanitizeProject(p: PersistedProject): PersistedProject | null {
  if (!Array.isArray(p.actors) || !Array.isArray(p.cameras)) return null;
  return {
    ...p,
    actors: p.actors.map((a) => ({
      ...a,
      x: finite(a.x, 0),
      z: finite(a.z, 0),
      rotY: finite(a.rotY, 0),
      height: Math.min(Math.max(finite(a.height, 1.75), 0.3), 3),
    })),
    props: (Array.isArray(p.props) ? p.props : []).map((pr) => ({
      ...pr,
      x: finite(pr.x, 0),
      z: finite(pr.z, 0),
      rotY: finite(pr.rotY, 0),
      w: Math.max(finite(pr.w, 1), 0.05),
      d: Math.max(finite(pr.d, 1), 0.05),
      h: Math.max(finite(pr.h, 1), 0.05),
    })),
    cameras: p.cameras.map((c) => ({
      ...c,
      x: finite(c.x, 0),
      y: finite(c.y, 1.6),
      z: finite(c.z, 3),
      tx: finite(c.tx, 0),
      ty: finite(c.ty, 1.4),
      tz: finite(c.tz, 0),
      roll: Math.min(Math.max(finite(c.roll, 0), -90), 90),
      focal: Math.min(Math.max(finite(c.focal, 35), 4), 1200),
      aperture: Math.min(Math.max(finite(c.aperture, 2.8), 0.7), 32),
    })),
    shots: (Array.isArray(p.shots) ? p.shots : []).map((sh) => ({
      ...sh,
      durationSec: Math.min(Math.max(finite(sh.durationSec, 2), 0.25), 600),
      thumbnail:
        typeof sh.thumbnail === 'string' && sh.thumbnail.startsWith('data:image/')
          ? sh.thumbnail
          : '',
      action: typeof sh.action === 'string' ? sh.action : '',
    })),
  };
}

function loadPersisted(): PersistedProject | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return sanitizeProject(JSON.parse(raw) as PersistedProject);
  } catch {
    return null;
  }
}

function initialState() {
  const persisted = loadPersisted();
  if (persisted) {
    return {
      actors: persisted.actors,
      props: persisted.props ?? [],
      cameras: persisted.cameras,
      shots: persisted.shots ?? [],
      axisAId: persisted.axisAId,
      axisBId: persisted.axisBId,
      setupCounter: persisted.setupCounter ?? (persisted.shots?.length || 0),
      scene: { ...defaultScene(), ...persisted.scene },
      activeCameraId: persisted.activeCameraId ?? persisted.cameras[0]?.id ?? null,
    };
  }
  const demo = demoScene();
  return {
    ...demo,
    shots: [] as Shot[],
    axisAId: demo.actors[0].id,
    axisBId: demo.actors[1].id,
    setupCounter: 0,
    scene: defaultScene(),
    activeCameraId: demo.cameras[0].id,
  };
}

export const useStore = create<ShotblockState>((set, get) => ({
  ...initialState(),
  selection: null,
  isDragging: false,
  playerOpen: false,
  exportOpen: false,

  addActor: () =>
    set((s) => {
      const n = s.actors.length;
      const a: Actor = {
        id: makeId('actor'),
        name: `Actor ${n + 1}`,
        color: ACTOR_COLORS[n % ACTOR_COLORS.length],
        x: ((n % 5) - 2) * 1.2,
        z: -1.5 - Math.floor(n / 5),
        rotY: 0,
        height: 1.75,
      };
      return { actors: [...s.actors, a], selection: { type: 'actor', id: a.id } };
    }),

  addProp: (kind) =>
    set((s) => {
      const p: PropItem = {
        id: makeId('prop'),
        name: kind === 'box' ? `Box ${s.props.length + 1}` : `Cylinder ${s.props.length + 1}`,
        kind,
        x: 2,
        z: -2,
        rotY: 0,
        w: 1,
        d: 1,
        h: kind === 'box' ? 1 : 1.1,
        color: '#7a7367',
      };
      return { props: [...s.props, p], selection: { type: 'prop', id: p.id } };
    }),

  addCamera: () =>
    set((s) => {
      const n = s.cameras.length;
      const letter = String.fromCharCode(65 + (n % 26));
      const cam: CameraItem = {
        id: makeId('cam'),
        name: `CAM ${letter}`,
        x: 2.5 + n * 0.4,
        y: 1.55,
        z: 3.5,
        tx: 0,
        ty: 1.4,
        tz: 0,
        roll: 0,
        focal: 35,
        sensorId: DEFAULT_SENSOR_ID,
        aperture: 2.8,
        movement: DEFAULT_MOVEMENT,
      };
      return {
        cameras: [...s.cameras, cam],
        selection: { type: 'camera', id: cam.id },
        activeCameraId: cam.id,
      };
    }),

  updateActor: (id, patch) =>
    set((s) => ({ actors: s.actors.map((a) => (a.id === id ? { ...a, ...patch } : a)) })),

  updateProp: (id, patch) =>
    set((s) => ({ props: s.props.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),

  updateCamera: (id, patch) =>
    set((s) => ({ cameras: s.cameras.map((c) => (c.id === id ? { ...c, ...patch } : c)) })),

  removeSelected: () =>
    set((s) => {
      const sel = s.selection;
      if (!sel) return s;
      if (sel.type === 'actor') {
        return {
          actors: s.actors.filter((a) => a.id !== sel.id),
          axisAId: s.axisAId === sel.id ? null : s.axisAId,
          axisBId: s.axisBId === sel.id ? null : s.axisBId,
          selection: null,
        };
      }
      if (sel.type === 'prop') {
        return { props: s.props.filter((p) => p.id !== sel.id), selection: null };
      }
      const cameras = s.cameras.filter((c) => c.id !== sel.id);
      return {
        cameras,
        activeCameraId:
          s.activeCameraId === sel.id ? (cameras[0]?.id ?? null) : s.activeCameraId,
        selection: null,
      };
    }),

  select: (sel) => set({ selection: sel }),

  setActiveCamera: (id) => set({ activeCameraId: id }),

  setAxis: (aId, bId) => set({ axisAId: aId, axisBId: bId }),

  aimActiveCameraAt: (actorId) =>
    set((s) => {
      const cam = s.cameras.find((c) => c.id === s.activeCameraId);
      const actor = s.actors.find((a) => a.id === actorId);
      if (!cam || !actor) return s;
      const patch = { tx: actor.x, ty: actor.height * 0.85, tz: actor.z };
      return { cameras: s.cameras.map((c) => (c.id === cam.id ? { ...c, ...patch } : c)) };
    }),

  captureShot: (thumbnail) =>
    set((s) => {
      const cam = s.cameras.find((c) => c.id === s.activeCameraId);
      if (!cam) return s;
      const analysis = analyzeShot(cam, s.actors);
      const shot: Shot = {
        id: makeId('shot'),
        code: shotCode(s.setupCounter),
        thumbnail,
        camera: snapCamera(cam),
        actors: s.actors.map((a) => ({ id: a.id, name: a.name, x: a.x, z: a.z })),
        axisAId: s.axisAId ?? undefined,
        axisBId: s.axisBId ?? undefined,
        shotSize: analysis.band.code,
        subjectId: analysis.subject?.id,
        durationSec: 2,
        action: '',
      };
      return { shots: [...s.shots, shot], setupCounter: s.setupCounter + 1 };
    }),

  updateShot: (id, patch) =>
    set((s) => ({ shots: s.shots.map((sh) => (sh.id === id ? { ...sh, ...patch } : sh)) })),

  removeShot: (id) => set((s) => ({ shots: s.shots.filter((sh) => sh.id !== id) })),

  moveShot: (id, dir) =>
    set((s) => {
      const i = s.shots.findIndex((sh) => sh.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= s.shots.length) return s;
      const shots = [...s.shots];
      const [moved] = shots.splice(i, 1);
      shots.splice(j, 0, moved);
      return { shots };
    }),

  setScene: (patch) => set((s) => ({ scene: { ...s.scene, ...patch } })),
  setDragging: (v) => set({ isDragging: v }),
  setPlayerOpen: (v) => set({ playerOpen: v }),
  setExportOpen: (v) => set({ exportOpen: v }),

  loadProject: (json) => {
    try {
      const p = sanitizeProject(JSON.parse(json) as PersistedProject);
      if (!p) return false;
      set({
        actors: p.actors,
        props: p.props ?? [],
        cameras: p.cameras,
        shots: p.shots ?? [],
        axisAId: p.axisAId ?? null,
        axisBId: p.axisBId ?? null,
        setupCounter: p.setupCounter ?? (p.shots?.length || 0),
        scene: { ...defaultScene(), ...p.scene },
        activeCameraId: p.activeCameraId ?? p.cameras[0]?.id ?? null,
        selection: null,
      });
      return true;
    } catch {
      return false;
    }
  },

  serialize: () => {
    const s = get();
    const p: PersistedProject = {
      actors: s.actors,
      props: s.props,
      cameras: s.cameras,
      shots: s.shots,
      axisAId: s.axisAId,
      axisBId: s.axisBId,
      setupCounter: s.setupCounter,
      scene: s.scene,
      activeCameraId: s.activeCameraId,
    };
    return JSON.stringify(p, null, 2);
  },
}));

if (import.meta.env.DEV) {
  // E2E hook: lets browser tests drive the store directly.
  (window as unknown as Record<string, unknown>).__shotblockStore = useStore;
}

/** Debounced localStorage autosave. */
let saveTimer: ReturnType<typeof setTimeout> | undefined;
useStore.subscribe(() => {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(STORAGE_KEY, useStore.getState().serialize());
    } catch {
      // quota exceeded — drop autosave silently; explicit export still works
    }
  }, 800);
});
