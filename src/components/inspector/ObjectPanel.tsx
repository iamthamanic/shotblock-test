import { useStore } from '../../state/store';
import { clampRig, JOINT_DEFS, POSE_KEYS, resolveRig } from '../../lib/pose';
import type { Actor } from '../../lib/types';

const deg = (rad: number) => Math.round((rad * 180) / Math.PI);
const rad = (d: number) => (d * Math.PI) / 180;

const JOINT_GROUPS = ['Body', 'Head', 'Left arm', 'Right arm', 'Left leg', 'Right leg'] as const;

/** Per-joint sliders over the resolved rig (libtv parity: 关节级控制). */
function JointEditor({ actor, onChange }: { actor: Actor; onChange: (rig: Actor['rig']) => void }) {
  const rig = resolveRig(actor);

  return (
    <details className="joints">
      <summary>Joints (fine-tune)</summary>
      {JOINT_GROUPS.map((group) => (
        <fieldset className="joint-group" key={group}>
          <legend>{group}</legend>
          {JOINT_DEFS.filter((j) => j.group === group).map((j) => (
            <div className="field" key={j.key}>
              <label htmlFor={`joint-${j.key}`}>{j.label}</label>
              <input
                id={`joint-${j.key}`}
                type="range"
                min={j.min}
                max={j.max}
                step={1}
                value={Math.round(rig[j.key])}
                onChange={(e) => onChange(clampRig({ ...rig, [j.key]: Number(e.target.value) }))}
              />
              <span className="field-value">{Math.round(rig[j.key])}°</span>
            </div>
          ))}
        </fieldset>
      ))}
      {actor.rig && (
        <button className="chip" onClick={() => onChange(undefined)}>
          ↺ reset to preset
        </button>
      )}
    </details>
  );
}

export function ActorPanel({ id }: { id: string }) {
  const actor = useStore((s) => s.actors.find((a) => a.id === id));
  const actors = useStore((s) => s.actors);
  const updateActor = useStore((s) => s.updateActor);
  const setAxis = useStore((s) => s.setAxis);
  const axisAId = useStore((s) => s.axisAId);
  const axisBId = useStore((s) => s.axisBId);
  const aimActiveCameraAt = useStore((s) => s.aimActiveCameraAt);
  if (!actor) return null;

  return (
    <>
      <div className="field">
        <label htmlFor="actor-name">Name</label>
        <input id="actor-name" value={actor.name} onChange={(e) => updateActor(id, { name: e.target.value })} />
      </div>
      <div className="field">
        <label>Pose</label>
        <div className="field-row pose-grid">
          {POSE_KEYS.map((p) => (
            <button
              key={p}
              className={`chip ${actor.pose === p ? 'active' : ''}`}
              title={`Apply ${p} pose preset`}
              onClick={() => updateActor(id, { pose: p, rig: undefined })}
            >
              {p}
            </button>
          ))}
        </div>
      </div>
      <JointEditor actor={actor} onChange={(rig) => updateActor(id, { rig })} />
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
        <label htmlFor="actor-look">Looks at</label>
        <select
          id="actor-look"
          value={actor.lookTargetId ?? ''}
          onChange={(e) => updateActor(id, { lookTargetId: e.target.value || undefined })}
        >
          <option value="">— facing direction —</option>
          {actors
            .filter((a) => a.id !== id)
            .map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="actor-color">Color</label>
        <input id="actor-color" type="color" value={actor.color} onChange={(e) => updateActor(id, { color: e.target.value })} />
      </div>
      <div className="field">
        <label>Walk path</label>
        <div className="field-row">
          <button
            className={`chip ${actor.walkA ? 'active' : ''}`}
            title="Mark walk start at current position"
            onClick={() => updateActor(id, { walkA: { x: actor.x, z: actor.z, rotY: actor.rotY } })}
          >
            ● start
          </button>
          <button
            className={`chip ${actor.walkB ? 'active' : ''}`}
            title="Mark walk end at current position"
            onClick={() => updateActor(id, { walkB: { x: actor.x, z: actor.z, rotY: actor.rotY } })}
          >
            ■ end
          </button>
          {(actor.walkA || actor.walkB) && (
            <button className="chip" onClick={() => updateActor(id, { walkA: undefined, walkB: undefined })}>
              ✕ clear
            </button>
          )}
        </div>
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

export function PropPanel({ id }: { id: string }) {
  const prop = useStore((s) => s.props.find((p) => p.id === id));
  const updateProp = useStore((s) => s.updateProp);
  if (!prop) return null;

  const dim = (key: 'w' | 'd' | 'h', label: string, max = 8) => (
    <div className="field" key={key}>
      <label htmlFor={`prop-${key}`}>{label}</label>
      <input
        id={`prop-${key}`}
        type="range"
        min={0.05}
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
      <div className="field">
        <label htmlFor="prop-name">Name</label>
        <input id="prop-name" value={prop.name} onChange={(e) => updateProp(id, { name: e.target.value })} />
      </div>
      {dim('w', prop.kind === 'cylinder' ? 'Diameter' : 'Width')}
      {prop.kind !== 'cylinder' && dim('d', 'Depth')}
      {dim('h', 'Height', 4)}
      {prop.kind === 'crowd' &&
        (['rows', 'cols'] as const).map((key) => (
          <div className="field" key={key}>
            <label htmlFor={`prop-${key}`}>{key === 'rows' ? 'Rows' : 'Columns'}</label>
            <input
              id={`prop-${key}`}
              type="range"
              min={1}
              max={12}
              step={1}
              value={prop[key] ?? 3}
              onChange={(e) => updateProp(id, { [key]: Number(e.target.value) })}
            />
            <span className="field-value">{prop[key] ?? 3}</span>
          </div>
        ))}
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
        <input id="prop-color" type="color" value={prop.color} onChange={(e) => updateProp(id, { color: e.target.value })} />
      </div>
    </>
  );
}
