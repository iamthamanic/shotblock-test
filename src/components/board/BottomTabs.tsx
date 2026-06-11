import { useStore } from '../../state/store';
import { AnimaticPlayer } from './AnimaticPlayer';
import { SceneChatPanel } from './SceneChatPanel';
import { StoryboardStrip, useBoardMeta } from './StoryboardStrip';
import type { BottomTab } from '../../lib/types';

const TABS: Array<{ id: BottomTab; label: (n: number) => string }> = [
  { id: 'shots', label: (n) => `Shots${n ? ` (${n})` : ''}` },
  { id: 'board', label: () => 'Board' },
  { id: 'animatic', label: () => 'Animatic' },
  { id: 'chat', label: () => '✨ Scene Chat' },
];

export function BottomTabs() {
  const tab = useStore((s) => s.bottomTab);
  const setTab = useStore((s) => s.setBottomTab);
  const meta = useBoardMeta();

  return (
    <section className={`board ${tab === 'board' || tab === 'animatic' ? 'board-tall' : ''}`} aria-label="Storyboard area">
      <div className="board-head">
        <div className="board-tabs" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              className={tab === t.id ? 'active' : ''}
              onClick={() => setTab(t.id)}
            >
              {t.label(meta.count)}
            </button>
          ))}
        </div>
        <span className="board-meta">
          {meta.count} shots · {meta.timecode} @24fps
          {meta.flagged > 0 ? ` · ${meta.flagged} continuity warning${meta.flagged > 1 ? 's' : ''}` : ''}
        </span>
      </div>

      <div className="board-content">
        {tab === 'shots' && <StoryboardStrip layout="strip" />}
        {tab === 'board' && <StoryboardStrip layout="grid" />}
        {tab === 'animatic' &&
          (meta.count > 0 ? (
            <AnimaticPlayer embedded />
          ) : (
            <p className="board-empty">Capture shots first — the animatic plays them in order.</p>
          ))}
        {tab === 'chat' && <SceneChatPanel />}
      </div>
    </section>
  );
}
