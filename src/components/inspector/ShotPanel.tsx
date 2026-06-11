import { downloadDataUrl } from '../../lib/exporters';
import { useStore } from '../../state/store';
import { previewGl } from '../preview/previewGl';

const RECAPTURE_DELAY_MS = 280;

export function ShotPanel() {
  const shot = useStore((s) => s.shots.find((sh) => sh.id === s.selectedShotId));
  const updateShot = useStore((s) => s.updateShot);
  const removeShot = useStore((s) => s.removeShot);
  const updateCamera = useStore((s) => s.updateCamera);
  const setActiveCamera = useStore((s) => s.setActiveCamera);
  const cameras = useStore((s) => s.cameras);

  if (!shot) {
    return <p className="inspector-empty">Select a shot in the storyboard to edit it.</p>;
  }

  /** Restore the shot's camera pose, wait a frame, re-grab the preview. */
  const recapture = () => {
    const targetCam = cameras.find((c) => c.id === shot.cameraId) ?? cameras[0];
    if (!targetCam) return;
    const { x, y, z, tx, ty, tz, roll, focal, sensorId, aperture } = shot.camera;
    updateCamera(targetCam.id, { x, y, z, tx, ty, tz, roll, focal, sensorId, aperture });
    setActiveCamera(targetCam.id);
    setTimeout(() => {
      const gl = previewGl.current;
      if (!gl) return;
      updateShot(shot.id, { thumbnail: gl.domElement.toDataURL('image/jpeg', 0.85) });
    }, RECAPTURE_DELAY_MS);
  };

  return (
    <>
      <div className="shot-panel-thumb">
        {shot.thumbnail ? <img src={shot.thumbnail} alt={`Shot ${shot.code}`} /> : <div className="empty-thumb">no frame</div>}
        <span className="shot-code">{shot.code}</span>
        <span className="shot-size-badge">{shot.shotSize}</span>
      </div>
      <p className="lens-readout">
        {shot.camera.focal}mm · f/{shot.camera.aperture} · {shot.moveNote || shot.camera.movement} · {shot.aspectId}
      </p>

      <div className="field">
        <label htmlFor="shot-title">Title</label>
        <input id="shot-title" value={shot.title} onChange={(e) => updateShot(shot.id, { title: e.target.value })} />
      </div>
      <div className="field">
        <label htmlFor="shot-dur">Duration</label>
        <input
          id="shot-dur"
          type="range"
          min={0.5}
          max={20}
          step={0.5}
          value={shot.durationSec}
          onChange={(e) => updateShot(shot.id, { durationSec: Number(e.target.value) })}
        />
        <span className="field-value">{shot.durationSec}s</span>
      </div>
      <div className="field">
        <label htmlFor="shot-action">Action</label>
        <input
          id="shot-action"
          value={shot.action}
          placeholder="what happens in the shot…"
          onChange={(e) => updateShot(shot.id, { action: e.target.value })}
        />
      </div>
      <div className="field">
        <label htmlFor="shot-dialogue">Dialogue</label>
        <input
          id="shot-dialogue"
          value={shot.dialogue}
          placeholder='"spoken line…"'
          onChange={(e) => updateShot(shot.id, { dialogue: e.target.value })}
        />
      </div>
      <div className="field">
        <label htmlFor="shot-notes">Notes</label>
        <textarea
          id="shot-notes"
          rows={2}
          value={shot.notes}
          placeholder="production notes…"
          onChange={(e) => updateShot(shot.id, { notes: e.target.value })}
        />
      </div>

      <div className="field-row" style={{ marginTop: 10 }}>
        <button className="btn" title="Restore this shot's camera and re-grab the frame from the current scene" onClick={recapture}>
          ◉ Recapture
        </button>
        <button
          className="btn"
          disabled={!shot.thumbnail}
          onClick={() => downloadDataUrl(`shotblock-${shot.code}.jpg`, shot.thumbnail)}
        >
          ⤓ PNG
        </button>
        <button className="btn btn-danger" onClick={() => removeShot(shot.id)}>
          ✕ Delete
        </button>
      </div>
    </>
  );
}
