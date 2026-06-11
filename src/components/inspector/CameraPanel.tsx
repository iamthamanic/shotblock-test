import { APERTURES, CINEMA_PRIMES, SENSORS, aspectRatioOf, getSensor, hFovForAspect } from '../../lib/lens';
import { classifyMove } from '../../lib/movement';
import { MOVEMENT_WORDS, type Movement } from '../../lib/prompt';
import type { FramingPreset } from '../../lib/framing';
import { useStore } from '../../state/store';

const FRAME_PRESETS: Array<{ id: FramingPreset; label: string }> = [
  { id: 'EWS', label: 'EWS' },
  { id: 'WS', label: 'WS' },
  { id: 'FS', label: 'FS' },
  { id: 'MS', label: 'MS' },
  { id: 'MCU', label: 'MCU' },
  { id: 'CU', label: 'CU' },
  { id: 'ECU', label: 'ECU' },
  { id: 'OTS', label: 'OTS' },
  { id: 'TWO_SHOT', label: '2-SHOT' },
  { id: 'POV', label: 'POV' },
  { id: 'INSERT', label: 'INS' },
];

export function CameraPanel({ id }: { id: string }) {
  const cam = useStore((s) => s.cameras.find((c) => c.id === id));
  const actors = useStore((s) => s.actors);
  const aspectId = useStore((s) => s.scene.aspectId);
  const selection = useStore((s) => s.selection);
  const updateCamera = useStore((s) => s.updateCamera);
  const frameActiveCameraAs = useStore((s) => s.frameActiveCameraAs);
  const setMark = useStore((s) => s.setMark);
  const clearMarks = useStore((s) => s.clearMarks);
  if (!cam) return null;

  const hfov = hFovForAspect(getSensor(cam.sensorId), cam.focal, aspectRatioOf(aspectId));
  const subjectName =
    (selection?.type === 'actor' && actors.find((a) => a.id === selection.id)?.name) ||
    actors.find((a) => a.id === useStore.getState().axisAId)?.name ||
    actors[0]?.name;

  const moveCls =
    cam.markA && cam.markB
      ? classifyMove(
          { position: { x: cam.markA.x, y: cam.markA.y, z: cam.markA.z }, target: { x: cam.markA.tx, y: cam.markA.ty, z: cam.markA.tz }, focal: cam.markA.focal },
          { position: { x: cam.markB.x, y: cam.markB.y, z: cam.markB.z }, target: { x: cam.markB.tx, y: cam.markB.ty, z: cam.markB.tz }, focal: cam.markB.focal },
        )
      : null;

  const num = (label: string, value: number, onChange: (v: number) => void) => (
    <label className="num-field" key={label}>
      <span>{label}</span>
      <input
        type="number"
        step={0.1}
        value={Number(value.toFixed(2))}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
      />
    </label>
  );

  return (
    <>
      <div className="field">
        <label htmlFor="cam-name">名称</label>
        <input id="cam-name" value={cam.name} onChange={(e) => updateCamera(id, { name: e.target.value })} />
      </div>

      <div className="field">
        <label>镜头焦距</label>
        <div className="field-row">
          {CINEMA_PRIMES.map((f) => (
            <button key={f} className={`chip ${cam.focal === f ? 'active' : ''}`} onClick={() => updateCamera(id, { focal: f })}>
              {f}
            </button>
          ))}
        </div>
      </div>
      <p className="lens-readout">
        {cam.focal}mm · {hfov.toFixed(0)}° h-fov @ {aspectId}
      </p>
      <div className="field">
        <label htmlFor="cam-sensor">传感器</label>
        <select id="cam-sensor" value={cam.sensorId} onChange={(e) => updateCamera(id, { sensorId: e.target.value })}>
          {SENSORS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label>光圈</label>
        <div className="field-row">
          {APERTURES.map((a) => (
            <button key={a} className={`chip ${cam.aperture === a ? 'active' : ''}`} onClick={() => updateCamera(id, { aperture: a })}>
              {a}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <label>位置</label>
        <div className="field-row">
          {num('X', cam.x, (v) => updateCamera(id, { x: v }))}
          {num('Y', cam.y, (v) => updateCamera(id, { y: v }))}
          {num('Z', cam.z, (v) => updateCamera(id, { z: v }))}
        </div>
      </div>
      <div className="field">
        <label>朝向点</label>
        <div className="field-row">
          {num('X', cam.tx, (v) => updateCamera(id, { tx: v }))}
          {num('Y', cam.ty, (v) => updateCamera(id, { ty: v }))}
          {num('Z', cam.tz, (v) => updateCamera(id, { tz: v }))}
        </div>
      </div>
      <div className="field">
        <label htmlFor="cam-roll">倾斜（荷兰角）</label>
        <input
          id="cam-roll"
          type="range"
          min={-45}
          max={45}
          step={1}
          value={cam.roll}
          onChange={(e) => updateCamera(id, { roll: Number(e.target.value) })}
        />
        <span className="field-value">{cam.roll}°</span>
      </div>

      <h3>将 {subjectName ?? '主体'} 取景为…</h3>
      <div className="field-row" style={{ marginBottom: 10 }}>
        {FRAME_PRESETS.map((p) => (
          <button key={p.id} className="chip" onClick={() => frameActiveCameraAs(p.id)}>
            {p.label}
          </button>
        ))}
      </div>

      <h3>运镜（A → B）</h3>
      <p className="inspector-hint">
        摆好起始构图后设 A，摆好结束构图后设 B。
        {moveCls && (
          <>
            {' '}
            自动识别：<b>{moveCls.note}</b>
          </>
        )}
      </p>
      <div className="field-row">
        <button className={`chip ${cam.markA ? 'active' : ''}`} onClick={() => setMark('A')}>
          ● 设 A
        </button>
        <button className={`chip ${cam.markB ? 'active' : ''}`} onClick={() => setMark('B')}>
          ■ 设 B
        </button>
        {(cam.markA || cam.markB) && (
          <button className="chip" onClick={clearMarks}>
            ✕ 清除
          </button>
        )}
      </div>

      <div className="field" style={{ marginTop: 10 }}>
        <label htmlFor="cam-move">运镜标注</label>
        <select
          id="cam-move"
          value={cam.movement}
          onChange={(e) => updateCamera(id, { movement: e.target.value as Movement })}
          disabled={Boolean(moveCls)}
          title={moveCls ? '已由 A→B 标记自动识别' : '手动指定提示词中的运镜'}
        >
          {(Object.keys(MOVEMENT_WORDS) as Movement[]).map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label>对准</label>
        <div className="field-row">
          {actors.map((a) => (
            <button key={a.id} className="chip" onClick={() => updateCamera(id, { tx: a.x, ty: a.height * 0.85, tz: a.z })}>
              {a.name}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
