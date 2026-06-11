import { useStore } from '../../state/store';

/** Left rail: add entities. */
export function ToolRail() {
  const addActor = useStore((s) => s.addActor);
  const addProp = useStore((s) => s.addProp);
  const addCamera = useStore((s) => s.addCamera);

  return (
    <nav className="rail" aria-label="Add to scene">
      <button className="rail-btn" onClick={addActor} title="Add actor">
        ⛹
      </button>
      <span className="rail-caption">actor</span>
      <button className="rail-btn" onClick={addCamera} title="Add camera">
        ⏣
      </button>
      <span className="rail-caption">camera</span>
      <div className="rail-sep" />
      <button className="rail-btn" onClick={() => addProp('box')} title="Add box prop">
        ▣
      </button>
      <span className="rail-caption">box</span>
      <button className="rail-btn" onClick={() => addProp('cylinder')} title="Add cylinder prop">
        ◍
      </button>
      <span className="rail-caption">cyl</span>
    </nav>
  );
}
