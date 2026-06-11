import { APERTURES, CINEMA_PRIMES, SENSORS } from '../../lib/lens';
import { MOVEMENT_WORDS, type Movement } from '../../lib/prompt';
import { useStore } from '../../state/store';

const deg = (rad: number) => Math.round((rad * 180) / Math.PI);
const rad = (d: number) => (d * Math.PI) / 180;

function ActorPanel({ id }: { id: string }) {
  const actor = useStore((s) => s.actors.find((a) => a.id === id));
  const updateActor = useStore((s) => s.updateActor);
  const setAxis = useStore((s) => s.setAxis);
  const axisAId = useStore((s) => s.axisAId);
  const axisBId = useStore((s) => s.axisBId);
  const aimActiveCameraAt = useStore((s) => s.aimActiveCameraAt);
  if (!actor) return null;

  return (
    <>
      <h3>Actor</h3>
      <div className="field">
        <label htmlFor="actor-name">Name</label>
        <input
          id="actor-name"
          value={actor.name}
          onChange={(e) => updateActor(id, { name: e.target.value })}
        />
      </div>
      <div className="field">
        <label htmlFor="actor-height">Height</label>
        <input
          id="actor-height"
          type="range"
          min={0.9}
          max={2.1}
          step={0.01}
          value={actor.height}
          onChange={(e) => updateActor(id, { height: Number(e.target.value) })}
        />
        <span className="field-value">{actor.height.toFixed(2)}m</span>
      </div>
      <div className="field">
        <label htmlFor="actor-facing">Facing</label>
        <input
          id="actor-facing"
          type="range"
          min={-180}
          max={180}
          step={1}
          value={deg(actor.rotY)}
          onChange={(e) => updateActor(id, { rotY: rad(Number(e.target.value)) })}
        />
        <span className="field-value">{deg(actor.rotY)}°</span>
      </div>
      <div className="field">
        <label htmlFor="actor-color">Color</label>
        <input
          id="actor-color"
          type="color"
          value={actor.color}
          onChange={(e) => updateActor(id, { color: e.target.value })}
        />
      </div>
      <div className="field-row" style={{ marginTop: 8 }}>
        <button
          className={`chip ${axisAId === id ? 'active' : ''}`}
          onClick={() => setAxis(id, axisBId === id ? null : axisBId)}
        >
          axis A
        </button>
        <button
          className={`chip ${axisBId === id ? 'active' : ''}`}
          onClick={() => setAxis(axisAId === id ? null : axisAId, id)}
        >
          axis B
        </button>
        <button className="chip" onClick={() => aimActiveCameraAt(id)}>
          aim cam here
        </button>
      </div>
    </>
  );
}

function PropPanel({ id }: { id: string }) {
  const prop = useStore((s) => s.props.find((p) => p.id === id));
  const updateProp = useStore((s) => s.updateProp);
  if (!prop) return null;

  const dim = (key: 'w' | 'd' | 'h', label: string, max = 6) => (
    <div className="field" key={key}>
      <label htmlFor={`prop-${key}`}>{label}</label>
      <input
        id={`prop-${key}`}
        type="range"
        min={0.1}
        max={max}
        step={0.05}
        value={prop[key]}
        onChange={(e) => updateProp(id, { [key]: Number(e.target.value) })}
      />
      <span className="field-value">{prop[key].toFixed(2)}m</span>
    </div>
  );

  return (
    <>
      <h3>Prop</h3>
      <div className="field">
        <label htmlFor="prop-name">Name</label>
        <input
          id="prop-name"
          value={prop.name}
          onChange={(e) => updateProp(id, { name: e.target.value })}
        />
      </div>
      {dim('w', prop.kind === 'box' ? 'Width' : 'Diameter')}
      {prop.kind === 'box' && dim('d', 'Depth')}
      {dim('h', 'Height', 4)}
      <div className="field">
        <label htmlFor="prop-rot">Rotate</label>
        <input
          id="prop-rot"
          type="range"
          min={-180}
          max={180}
          step={1}
          value={deg(prop.rotY)}
          onChange={(e) => updateProp(id, { rotY: rad(Number(e.target.value)) })}
        />
        <span className="field-value">{deg(prop.rotY)}°</span>
      </div>
      <div className="field">
        <label htmlFor="prop-color">Color</label>
        <input
          id="prop-color"
          type="color"
          value={prop.color}
          onChange={(e) => updateProp(id, { color: e.target.value })}
        />
      </div>
    </>
  );
}

function CameraPanel({ id }: { id: string }) {
  const cam = useStore((s) => s.cameras.find((c) => c.id === id));
  const actors = useStore((s) => s.actors);
  const updateCamera = useStore((s) => s.updateCamera);
  if (!cam) return null;

  return (
    <>
      <h3>Camera</h3>
      <div className="field">
        <label htmlFor="cam-name">Name</label>
        <input
          id="cam-name"
          value={cam.name}
          onChange={(e) => updateCamera(id, { name: e.target.value })}
        />
      </div>

      <div className="field">
        <label>Lens</label>
        <div className="field-row">
          {CINEMA_PRIMES.map((f) => (
            <button
              key={f}
              className={`chip ${cam.focal === f ? 'active' : ''}`}
              onClick={() => updateCamera(id, { focal: f })}
            >
              {f}
            </button>
          ))}
        </div>
      </div>
      <div className="field">
        <label htmlFor="cam-focal">Focal</label>
        <input
          id="cam-focal"
          type="range"
          min={12}
          max={200}
          step={1}
          value={cam.focal}
          onChange={(e) => updateCamera(id, { focal: Number(e.target.value) })}
        />
        <span className="field-value">{cam.focal}mm</span>
      </div>
      <div className="field">
        <label htmlFor="cam-sensor">Sensor</label>
        <select
          id="cam-sensor"
          value={cam.sensorId}
          onChange={(e) => updateCamera(id, { sensorId: e.target.value })}
        >
          {SENSORS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label>Aperture</label>
        <div className="field-row">
          {APERTURES.map((a) => (
            <button
              key={a}
              className={`chip ${cam.aperture === a ? 'active' : ''}`}
              onClick={() => updateCamera(id, { aperture: a })}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <label htmlFor="cam-height">Height</label>
        <input
          id="cam-height"
          type="range"
          min={0.05}
          max={5}
          step={0.05}
          value={cam.y}
          onChange={(e) => updateCamera(id, { y: Number(e.target.value) })}
        />
        <span className="field-value">{cam.y.toFixed(2)}m</span>
      </div>
      <div className="field">
        <label htmlFor="cam-theight">Aim height</label>
        <input
          id="cam-theight"
          type="range"
          min={0}
          max={4}
          step={0.05}
          value={cam.ty}
          onChange={(e) => updateCamera(id, { ty: Number(e.target.value) })}
        />
        <span className="field-value">{cam.ty.toFixed(2)}m</span>
      </div>
      <div className="field">
        <label htmlFor="cam-roll">Dutch roll</label>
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

      <div className="field">
        <label htmlFor="cam-move">Movement</label>
        <select
          id="cam-move"
          value={cam.movement}
          onChange={(e) => updateCamera(id, { movement: e.target.value as Movement })}
        >
          {(Object.keys(MOVEMENT_WORDS) as Movement[]).map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label>Aim at</label>
        <div className="field-row">
          {actors.map((a) => (
            <button
              key={a.id}
              className="chip"
              onClick={() =>
                updateCamera(id, { tx: a.x, ty: a.height * 0.85, tz: a.z })
              }
            >
              {a.name}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

export function Inspector() {
  const selection = useStore((s) => s.selection);
  const removeSelected = useStore((s) => s.removeSelected);

  return (
    <div className="inspector">
      {!selection && (
        <p className="inspector-empty">
          Select an actor, prop or camera in the workspace.
          <br />
          <br />
          · drag entities to block the scene
          <br />
          · pick a camera, frame it in the preview
          <br />
          · ⏺ capture builds your storyboard
          <br />
          · the dashed line is the 180° axis
        </p>
      )}
      {selection?.type === 'actor' && <ActorPanel id={selection.id} />}
      {selection?.type === 'prop' && <PropPanel id={selection.id} />}
      {selection?.type === 'camera' && <CameraPanel id={selection.id} />}
      {selection && (
        <button className="btn btn-danger" style={{ marginTop: 12 }} onClick={removeSelected}>
          Delete {selection.type}
        </button>
      )}
    </div>
  );
}
