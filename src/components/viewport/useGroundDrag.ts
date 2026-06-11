import { useRef } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import { useStore } from '../../state/store';

/**
 * Drag an entity across the ground plane (y = 0) by raycasting the pointer
 * ray against the plane. Returns handlers to spread onto a mesh/group.
 */
export function useGroundDrag(onMove: (x: number, z: number) => void, onPick?: () => void) {
  const dragging = useRef(false);
  const setDragging = useStore((s) => s.setDragging);

  const groundHit = (e: ThreeEvent<PointerEvent>): { x: number; z: number } | null => {
    const { origin, direction } = e.ray;
    if (Math.abs(direction.y) < 1e-6) return null;
    const t = -origin.y / direction.y;
    if (t < 0) return null;
    return { x: origin.x + direction.x * t, z: origin.z + direction.z * t };
  };

  return {
    onPointerDown: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      onPick?.();
      dragging.current = true;
      setDragging(true);
      (e.target as Element).setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: ThreeEvent<PointerEvent>) => {
      if (!dragging.current) return;
      const hit = groundHit(e);
      if (hit) onMove(hit.x, hit.z);
    },
    onPointerUp: (e: ThreeEvent<PointerEvent>) => {
      if (!dragging.current) return;
      dragging.current = false;
      setDragging(false);
      (e.target as Element).releasePointerCapture(e.pointerId);
    },
  };
}
