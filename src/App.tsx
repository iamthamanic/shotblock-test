import { useState } from 'react';
import { AnimaticPlayer } from './components/board/AnimaticPlayer';
import { StoryboardStrip } from './components/board/StoryboardStrip';
import { ExportDialog } from './components/export/ExportDialog';
import { Inspector } from './components/inspector/Inspector';
import { CameraPreview } from './components/preview/CameraPreview';
import { ToolRail } from './components/toolbar/ToolRail';
import { TopBar } from './components/topbar/TopBar';
import { Viewport } from './components/viewport/Viewport';
import { useStore } from './state/store';

export default function App() {
  const playerOpen = useStore((s) => s.playerOpen);
  const exportOpen = useStore((s) => s.exportOpen);
  const [noteDismissed, setNoteDismissed] = useState(false);

  return (
    <div className="app">
      <TopBar />
      <div className="app-mid">
        <ToolRail />
        <Viewport />
        <aside className="side">
          <CameraPreview />
          <Inspector />
        </aside>
      </div>
      <StoryboardStrip />
      {playerOpen && <AnimaticPlayer />}
      {exportOpen && <ExportDialog />}
      {!noteDismissed && (
        <div className="mobile-note">
          Shotblock is built for desktop screens — the camera preview and inspector are hidden at
          this width.{' '}
          <button className="btn" onClick={() => setNoteDismissed(true)}>
            Got it
          </button>
        </div>
      )}
    </div>
  );
}
