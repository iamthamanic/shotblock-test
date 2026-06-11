import { useEffect } from 'react';
import { useStore } from '../state/store';

/**
 * DCC-style hotkeys (libtv parity: V/R 快捷键): V = move gizmo, R = rotate
 * gizmo, Delete/Backspace = remove selection, Escape = deselect. Inputs and
 * other editable targets are bypassed so typing never triggers tool changes.
 */
export function useViewportHotkeys() {
  const setGizmoMode = useStore((s) => s.setGizmoMode);
  const removeSelected = useStore((s) => s.removeSelected);
  const select = useStore((s) => s.select);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
      switch (e.key) {
        case 'v':
        case 'V':
          setGizmoMode('move');
          break;
        case 'r':
        case 'R':
          setGizmoMode('rotate');
          break;
        case 'Delete':
        case 'Backspace':
          removeSelected();
          break;
        case 'Escape':
          select(null);
          break;
        default:
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setGizmoMode, removeSelected, select]);
}
