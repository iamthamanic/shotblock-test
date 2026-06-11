import { Line } from '@react-three/drei';
import { useStore } from '../../state/store';

const headHeight = (pose: string, h: number) => (pose === 'sitting' ? 0.45 + h * 0.46 : h * 0.93);

/** Eyelines: from each character's head toward their look target (or facing). */
export function Eyelines() {
  const actors = useStore((s) => s.actors);
  const enabled = useStore((s) => s.overlays.eyelines);
  if (!enabled) return null;

  return (
    <group>
      {actors.map((a) => {
        const fromY = headHeight(a.pose, a.height);
        const target = actors.find((t) => t.id === a.lookTargetId);
        const to: [number, number, number] = target
          ? [target.x, headHeight(target.pose, target.height), target.z]
          : [a.x - Math.sin(a.rotY) * 2.6, fromY, a.z - Math.cos(a.rotY) * 2.6];
        return (
          <Line
            key={a.id}
            points={[[a.x, fromY, a.z], to]}
            color={a.color}
            lineWidth={1}
            dashed
            dashSize={0.12}
            gapSize={0.08}
            transparent
            opacity={0.65}
          />
        );
      })}
    </group>
  );
}

/** Motion paths: camera A→B marks and character walk marks. */
export function MotionPaths() {
  const cameras = useStore((s) => s.cameras);
  const actors = useStore((s) => s.actors);
  const enabled = useStore((s) => s.overlays.paths);
  if (!enabled) return null;

  return (
    <group>
      {cameras.map((c) =>
        c.markA && c.markB ? (
          <group key={c.id}>
            <Line
              points={[
                [c.markA.x, c.markA.y, c.markA.z],
                [c.markB.x, c.markB.y, c.markB.z],
              ]}
              color="#5aa7d9"
              lineWidth={1.5}
              dashed
              dashSize={0.15}
              gapSize={0.1}
              transparent
              opacity={0.8}
            />
            <mesh position={[c.markA.x, c.markA.y, c.markA.z]}>
              <sphereGeometry args={[0.05, 10, 8]} />
              <meshBasicMaterial color="#5aa7d9" />
            </mesh>
            <mesh position={[c.markB.x, c.markB.y, c.markB.z]}>
              <boxGeometry args={[0.09, 0.09, 0.09]} />
              <meshBasicMaterial color="#5aa7d9" />
            </mesh>
          </group>
        ) : null,
      )}
      {actors.map((a) =>
        a.walkA && a.walkB ? (
          <group key={a.id}>
            <Line
              points={[
                [a.walkA.x, 0.04, a.walkA.z],
                [a.walkB.x, 0.04, a.walkB.z],
              ]}
              color={a.color}
              lineWidth={1.5}
              dashed
              dashSize={0.18}
              gapSize={0.12}
              transparent
              opacity={0.7}
            />
            <mesh position={[a.walkA.x, 0.03, a.walkA.z]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.12, 16]} />
              <meshBasicMaterial color={a.color} transparent opacity={0.6} />
            </mesh>
            <mesh position={[a.walkB.x, 0.03, a.walkB.z]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.08, 0.14, 16]} />
              <meshBasicMaterial color={a.color} transparent opacity={0.8} />
            </mesh>
          </group>
        ) : null,
      )}
    </group>
  );
}
