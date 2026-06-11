import { useStore } from '../../state/store';
import type { PropItem } from '../../lib/types';
import { useGroundDrag } from './useGroundDrag';

interface Props {
  prop: PropItem;
  interactive: boolean;
}

export function PropMesh({ prop, interactive }: Props) {
  const select = useStore((s) => s.select);
  const updateProp = useStore((s) => s.updateProp);
  const selected = useStore((s) => s.selection?.type === 'prop' && s.selection.id === prop.id);

  const drag = useGroundDrag(
    (x, z) => updateProp(prop.id, { x, z }),
    () => select({ type: 'prop', id: prop.id }),
  );
  const handlers = interactive ? drag : {};

  return (
    <group position={[prop.x, 0, prop.z]} rotation={[0, prop.rotY, 0]}>
      <mesh position={[0, prop.h / 2, 0]} castShadow receiveShadow {...handlers}>
        {prop.kind === 'box' ? (
          <boxGeometry args={[prop.w, prop.h, prop.d]} />
        ) : (
          <cylinderGeometry args={[prop.w / 2, prop.w / 2, prop.h, 24]} />
        )}
        <meshStandardMaterial color={prop.color} roughness={0.9} />
      </mesh>
      {selected && interactive && (
        <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[Math.max(prop.w, prop.d) * 0.62, Math.max(prop.w, prop.d) * 0.62 + 0.05, 40]} />
          <meshBasicMaterial color="#e8b04b" transparent opacity={0.9} />
        </mesh>
      )}
    </group>
  );
}
