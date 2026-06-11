import { Html } from '@react-three/drei';
import { useStore } from '../../state/store';
import type { Actor } from '../../lib/types';
import { useGroundDrag } from './useGroundDrag';

interface Props {
  actor: Actor;
  interactive: boolean;
}

/** Stylized mannequin with standing/sitting poses, facing wedge, label. */
export function ActorMesh({ actor, interactive }: Props) {
  const select = useStore((s) => s.select);
  const updateActor = useStore((s) => s.updateActor);
  const selected = useStore(
    (s) => s.selection?.type === 'actor' && s.selection.id === actor.id,
  );
  const isAxis = useStore((s) => s.axisAId === actor.id || s.axisBId === actor.id);
  const showLabels = useStore((s) => s.overlays.labels);

  const drag = useGroundDrag({
    getOrigin: () => ({ x: actor.x, z: actor.z }),
    onMove: (x, z) => updateActor(actor.id, { x, z }),
    onRotate: (rotY) => updateActor(actor.id, { rotY }),
    onPick: () => select({ type: 'actor', id: actor.id }),
  });

  const h = actor.height;
  const sitting = actor.pose === 'sitting';
  // seated proportions: pelvis at seat height, torso/head lowered
  const seatY = 0.45;
  const torsoY = sitting ? seatY + h * 0.22 : h * 0.66;
  const headY = sitting ? seatY + h * 0.46 : h * 0.93;
  const handlers = interactive ? drag : {};

  return (
    <group position={[actor.x, 0, actor.z]} rotation={[0, actor.rotY, 0]}>
      <group {...handlers}>
        {sitting ? (
          <>
            {/* thighs forward */}
            <mesh position={[0, seatY, -0.18]} castShadow>
              <boxGeometry args={[0.3, 0.14, 0.45]} />
              <meshStandardMaterial color="#3d4350" roughness={0.85} />
            </mesh>
            {/* shins down */}
            <mesh position={[0, seatY / 2 - 0.05, -0.38]} castShadow>
              <boxGeometry args={[0.26, seatY, 0.13]} />
              <meshStandardMaterial color="#3d4350" roughness={0.85} />
            </mesh>
          </>
        ) : (
          <mesh position={[0, h * 0.25, 0]} castShadow>
            <boxGeometry args={[0.26, h * 0.5, 0.18]} />
            <meshStandardMaterial color="#3d4350" roughness={0.85} />
          </mesh>
        )}
        {/* torso */}
        <mesh position={[0, torsoY, 0]} castShadow>
          <capsuleGeometry args={[0.17, h * 0.3, 6, 14]} />
          <meshStandardMaterial color={actor.color} roughness={0.7} />
        </mesh>
        {/* head */}
        <mesh position={[0, headY, 0]} castShadow>
          <sphereGeometry args={[h * 0.075, 18, 14]} />
          <meshStandardMaterial color="#d9c6a8" roughness={0.6} />
        </mesh>
        {/* facing wedge (nose direction = -Z of the group) */}
        <mesh position={[0, torsoY, -0.24]} rotation={[-Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.07, 0.18, 4]} />
          <meshStandardMaterial color={actor.color} roughness={0.5} />
        </mesh>
      </group>

      {/* ground marker */}
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.3, selected ? 0.37 : 0.33, 40]} />
        <meshBasicMaterial
          color={selected ? '#e8b04b' : isAxis ? '#8a7350' : '#3a4150'}
          transparent
          opacity={selected ? 0.95 : 0.6}
        />
      </mesh>

      {interactive && showLabels && (
        <Html position={[0, (sitting ? headY : h) + 0.22, 0]} center distanceFactor={11} occlude={false} zIndexRange={[20, 0]}>
          <div
            style={{
              font: '500 11px "IBM Plex Mono", monospace',
              color: selected ? '#e8b04b' : '#cfc8ba',
              background: 'rgba(10,11,16,0.72)',
              padding: '1px 7px',
              borderRadius: 3,
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
              letterSpacing: '0.04em',
            }}
          >
            {actor.name}
          </div>
        </Html>
      )}
    </group>
  );
}
