import { LIGHTING_PRESETS, STYLE_PRESETS, TARGET_MODELS, type TargetModel } from '../../lib/prompt';
import { useStore } from '../../state/store';

export function TopBar() {
  const scene = useStore((s) => s.scene);
  const setScene = useStore((s) => s.setScene);
  const setPlayerOpen = useStore((s) => s.setPlayerOpen);
  const setExportOpen = useStore((s) => s.setExportOpen);
  const shotCount = useStore((s) => s.shots.length);

  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-name">SHOTBLOCK</span>
        <span className="brand-tag">3D shot planning for AI filmmakers</span>
      </div>

      <span className="topbar-label">Scene</span>
      <input
        className="scene-desc"
        value={scene.description}
        onChange={(e) => setScene({ description: e.target.value })}
        placeholder="setting / environment — feeds every prompt"
        aria-label="Scene description"
      />

      <span className="topbar-label adv">Light</span>
      <select
        className="adv"
        value={scene.lightingKey}
        onChange={(e) => setScene({ lightingKey: e.target.value })}
        aria-label="Lighting preset"
      >
        {Object.keys(LIGHTING_PRESETS).map((k) => (
          <option key={k} value={k}>
            {k}
          </option>
        ))}
      </select>

      <span className="topbar-label adv">Style</span>
      <select
        className="adv"
        value={scene.styleKey}
        onChange={(e) => setScene({ styleKey: e.target.value })}
        aria-label="Style preset"
      >
        {Object.keys(STYLE_PRESETS).map((k) => (
          <option key={k} value={k}>
            {k}
          </option>
        ))}
      </select>

      <span className="topbar-label">Target</span>
      <select
        value={scene.targetModel}
        onChange={(e) => setScene({ targetModel: e.target.value as TargetModel })}
        aria-label="Target AI model"
      >
        {TARGET_MODELS.map((m) => (
          <option key={m.id} value={m.id}>
            {m.name}
          </option>
        ))}
      </select>

      <button className="btn" onClick={() => setPlayerOpen(true)} disabled={shotCount === 0}>
        ▶ Animatic
      </button>
      <button className="btn btn-accent" onClick={() => setExportOpen(true)}>
        Export
      </button>
    </header>
  );
}
