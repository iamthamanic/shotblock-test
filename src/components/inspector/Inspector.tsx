import { useStore } from '../../state/store';
import { ActorPanel, PropPanel } from './ObjectPanel';
import { CameraPanel } from './CameraPanel';
import { ShotPanel } from './ShotPanel';

const TABS = [
  { id: 'object', label: 'Object' },
  { id: 'camera', label: 'Camera' },
  { id: 'shot', label: 'Shot' },
] as const;

export function Inspector() {
  const selection = useStore((s) => s.selection);
  const tab = useStore((s) => s.inspectorTab);
  const setTab = useStore((s) => s.setInspectorTab);
  const activeCameraId = useStore((s) => s.activeCameraId);
  const removeSelected = useStore((s) => s.removeSelected);

  return (
    <div className="inspector">
      <div className="insp-tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            className={tab === t.id ? 'active' : ''}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'object' && (
        <>
          {!selection && (
            <p className="inspector-empty">
              Select an actor or prop in the viewport or scene list.
              <br />
              <br />
              · drag entities to block the scene
              <br />
              · Rotate mode spins them in place
              <br />
              · ⏺ capture builds your storyboard
            </p>
          )}
          {selection?.type === 'actor' && <ActorPanel id={selection.id} />}
          {selection?.type === 'prop' && <PropPanel id={selection.id} />}
          {selection?.type === 'camera' && <p className="inspector-empty">Camera selected — see the Camera tab.</p>}
          {selection && selection.type !== 'camera' && (
            <button className="btn btn-danger" style={{ marginTop: 12 }} onClick={removeSelected}>
              Delete {selection.type}
            </button>
          )}
        </>
      )}

      {tab === 'camera' &&
        (activeCameraId ? (
          <CameraPanel id={activeCameraId} />
        ) : (
          <p className="inspector-empty">Add a camera first.</p>
        ))}

      {tab === 'shot' && <ShotPanel />}
    </div>
  );
}
