import { useEffect, useRef, useState } from 'react';
import { toTimecode } from '../../lib/ids';
import { useStore } from '../../state/store';

/** Full-screen animatic: plays captured panels at their assigned durations. */
export function AnimaticPlayer() {
  const shots = useStore((s) => s.shots);
  const setPlayerOpen = useStore((s) => s.setPlayerOpen);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [elapsedInShot, setElapsedInShot] = useState(0);
  const raf = useRef(0);
  const last = useRef(performance.now());

  const shot = shots[index];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPlayerOpen(false);
      if (e.key === ' ') {
        e.preventDefault();
        setPlaying((p) => !p);
      }
      if (e.key === 'ArrowRight') skip(1);
      if (e.key === 'ArrowLeft') skip(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shots.length]);

  const skip = (dir: 1 | -1) => {
    setIndex((i) => Math.min(Math.max(i + dir, 0), shots.length - 1));
    setElapsedInShot(0);
  };

  useEffect(() => {
    last.current = performance.now();
    const tick = (now: number) => {
      const dt = (now - last.current) / 1000;
      last.current = now;
      if (playing && shot) {
        setElapsedInShot((e) => {
          const next = e + dt;
          if (next >= shot.durationSec) {
            if (index < shots.length - 1) {
              setIndex(index + 1);
              return 0;
            }
            setPlaying(false);
            return shot.durationSec;
          }
          return next;
        });
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [playing, index, shot, shots.length]);

  if (!shot) return null;

  const elapsedTotal =
    shots.slice(0, index).reduce((acc, s) => acc + s.durationSec, 0) + elapsedInShot;
  const totalSec = shots.reduce((acc, s) => acc + s.durationSec, 0);

  return (
    <div className="player" role="dialog" aria-label="Animatic player">
      <div className="player-stage">
        <img
          key={`${shot.id}-${index}`}
          src={shot.thumbnail}
          alt={`Shot ${shot.code}`}
          style={{ ['--shot-duration' as string]: `${shot.durationSec}s` }}
        />
      </div>
      <div className="player-bar">
        <button className="btn" onClick={() => skip(-1)} aria-label="Previous shot">
          ⏮
        </button>
        <button
          className="btn btn-accent"
          onClick={() => {
            if (!playing && index === shots.length - 1 && elapsedInShot >= shot.durationSec) {
              setIndex(0);
              setElapsedInShot(0);
            }
            setPlaying(!playing);
          }}
          aria-label={playing ? 'Pause' : 'Play'}
        >
          {playing ? '⏸' : '▶'}
        </button>
        <button className="btn" onClick={() => skip(1)} aria-label="Next shot">
          ⏭
        </button>
        <span className="player-code">
          {shot.code} · {shot.shotSize} · {shot.camera.focal}mm
        </span>
        <span className="player-action">{shot.action || shot.camera.movement}</span>
        <span className="player-tc">
          {toTimecode(elapsedTotal)} / {toTimecode(totalSec)}
        </span>
        <button className="btn" onClick={() => setPlayerOpen(false)}>
          ✕ Close
        </button>
      </div>
      <div className="player-progress">
        {shots.map((s, i) => (
          <div key={s.id} className="player-seg" style={{ flexGrow: s.durationSec }}>
            <div
              style={{
                width:
                  i < index ? '100%' : i === index ? `${(elapsedInShot / s.durationSec) * 100}%` : '0%',
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
