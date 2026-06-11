import { useState } from 'react';
import { SCENE_CHAT_EXAMPLES } from '../../lib/sceneChat';
import { KEY_LIGHT_PRESETS, LIGHTING_PRESETS, STYLE_PRESETS, TARGET_MODELS, type TargetModel } from '../../lib/prompt';
import { useStore } from '../../state/store';

/** Scene meta + deterministic text-to-scene builder (no API, fully local). */
export function SceneChatPanel() {
  const scene = useStore((s) => s.scene);
  const setScene = useStore((s) => s.setScene);
  const buildFromChat = useStore((s) => s.buildFromChat);
  const [text, setText] = useState('');

  return (
    <div className="chat-panel">
      <div className="chat-col">
        <h3 className="panel-h">✨ Scene chat — describe it, we stage it</h3>
        <textarea
          rows={3}
          value={text}
          placeholder="e.g. Two friends argue in a kitchen at night…"
          aria-label="Scene description to build"
          onChange={(e) => setText(e.target.value)}
        />
        <div className="field-row">
          <button
            className="btn btn-accent"
            disabled={!text.trim()}
            onClick={() => buildFromChat(text)}
          >
            ⚙ Build scene
          </button>
        </div>
        <div className="chat-examples">
          {SCENE_CHAT_EXAMPLES.map((ex) => (
            <button key={ex.slice(0, 24)} className="chat-example" onClick={() => setText(ex)}>
              {ex}
            </button>
          ))}
        </div>
        <p className="inspector-hint">
          Builds characters, furniture and lighting from your description — replaces the current
          stage (cameras are kept).
        </p>
      </div>

      <div className="chat-col">
        <h3 className="panel-h">Scene & prompt settings</h3>
        <div className="field">
          <label htmlFor="meta-project">Project</label>
          <input
            id="meta-project"
            value={scene.projectName}
            onChange={(e) => setScene({ projectName: e.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor="meta-scene">Slugline</label>
          <input
            id="meta-scene"
            value={scene.sceneName}
            onChange={(e) => setScene({ sceneName: e.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor="meta-desc">Setting</label>
          <input
            id="meta-desc"
            value={scene.description}
            placeholder="environment description — feeds every prompt"
            onChange={(e) => setScene({ description: e.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor="meta-light">Lighting</label>
          <select
            id="meta-light"
            value={scene.lightingKey}
            onChange={(e) => setScene({ lightingKey: e.target.value })}
          >
            {Object.keys(LIGHTING_PRESETS).map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="meta-keylight">Key light</label>
          <select
            id="meta-keylight"
            title="Classic key-light position — previewed in the viewport, written into every prompt"
            value={scene.keyLightKey}
            onChange={(e) => setScene({ keyLightKey: e.target.value })}
          >
            {Object.entries(KEY_LIGHT_PRESETS).map(([k, p]) => (
              <option key={k} value={k}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="meta-style">Style</label>
          <select
            id="meta-style"
            value={scene.styleKey}
            onChange={(e) => setScene({ styleKey: e.target.value })}
          >
            {Object.keys(STYLE_PRESETS).map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="meta-target">Target AI</label>
          <select
            id="meta-target"
            value={scene.targetModel}
            onChange={(e) => setScene({ targetModel: e.target.value as TargetModel })}
          >
            {TARGET_MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
