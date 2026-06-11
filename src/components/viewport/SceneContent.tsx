import { useStore } from '../../state/store';
import { ActorMesh } from './ActorMesh';
import { PanoramaDome } from './PanoramaDome';
import { PropMesh } from './PropMesh';

interface Props {
  /** main workspace gets drag/select + labels; camera preview gets clean geometry */
  interactive: boolean;
}

/** Geometry shared by the workspace viewport and the camera preview. */
export function SceneContent({ interactive }: Props) {
  const actors = useStore((s) => s.actors);
  const props = useStore((s) => s.props);

  return (
    <>
      <hemisphereLight args={['#7c8699', '#1c1d24', 0.85]} />
      <directionalLight
        position={[6, 9, 4]}
        intensity={1.6}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
      />
      <directionalLight position={[-5, 4, -6]} intensity={0.35} color="#9fb4d8" />

      <PanoramaDome />

      {/* stage floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#23252d" roughness={0.95} />
      </mesh>

      {actors.map((a) => (
        <ActorMesh key={a.id} actor={a} interactive={interactive} />
      ))}
      {props.map((p) => (
        <PropMesh key={p.id} prop={p} interactive={interactive} />
      ))}
    </>
  );
}
