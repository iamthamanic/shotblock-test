import { useState } from 'react';
import { AnimaticPlayer } from './components/board/AnimaticPlayer';
import { BottomTabs } from './components/board/BottomTabs';
import { ExportDialog } from './components/export/ExportDialog';
import { Inspector } from './components/inspector/Inspector';
import { LeftPanel } from './components/outliner/LeftPanel';
import { CameraPreview } from './components/preview/CameraPreview';
import { TopBar } from './components/topbar/TopBar';
import { Viewport } from './components/viewport/Viewport';
import { useViewportHotkeys } from './hooks/useViewportHotkeys';
import { useStore } from './state/store';

export default function App() {
  const playerOpen = useStore((s) => s.playerOpen);
  const exportOpen = useStore((s) => s.exportOpen);
  const [noteDismissed, setNoteDismissed] = useState(false);
  useViewportHotkeys();

  return (
    <div className="app">
      <TopBar />
      <div className="app-mid">
        <LeftPanel />
        <Viewport />
        <aside className="side">
          <CameraPreview />
          <Inspector />
        </aside>
      </div>
      <BottomTabs />
      {playerOpen && <AnimaticPlayer />}
      {exportOpen && <ExportDialog />}
      {!noteDismissed && (
        <div className="mobile-note">
          Shotblock is built for desktop screens — panels are hidden at this width.{' '}
          <button className="btn" onClick={() => setNoteDismissed(true)}>
            Got it
          </button>
        </div>
      )}
    </div>
  );
}
