import { Canvas } from '@react-three/fiber';
import { Grid, OrbitControls } from '@react-three/drei';
import { useStore } from '../../state/store';
import { AxisOverlay } from './AxisOverlay';
import { CameraGizmo } from './CameraGizmo';
import { SceneContent } from './SceneContent';

/** Main 3D workspace: orbit navigation, draggable entities, axis overlay. */
export function Viewport() {
  const cameras = useStore((s) => s.cameras);
  const isDragging = useStore((s) => s.isDragging);
  const select = useStore((s) => s.select);
  const axisA = useStore((s) => s.actors.find((a) => a.id === s.axisAId)?.name);
  const axisB = useStore((s) => s.actors.find((a) => a.id === s.axisBId)?.name);

  return (
    <section className="viewport" aria-label="3D staging workspace">
      <Canvas
        shadows
        camera={{ position: [7, 6.5, 9], fov: 42, near: 0.1, far: 200 }}
        onPointerMissed={() => select(null)}
        dpr={[1, 2]}
      >
        <color attach="background" args={['#15161c']} />
        <fog attach="fog" args={['#15161c', 24, 60]} />
        <SceneContent interactive />
        <Grid
          position={[0, 0.01, 0]}
          args={[60, 60]}
          cellSize={1}
          cellColor="#2e323d"
          sectionSize={5}
          sectionColor="#3c4252"
          fadeDistance={36}
          infiniteGrid
        />
        <AxisOverlay />
        {cameras.map((c) => (
          <CameraGizmo key={c.id} cam={c} />
        ))}
        <OrbitControls
          makeDefault
          enabled={!isDragging}
          maxPolarAngle={Math.PI / 2.05}
          minDistance={2}
          maxDistance={40}
          target={[0, 0.8, 0]}
        />
      </Canvas>

      {axisA && axisB && (
        <div className="axis-legend">
          <span className="axis-dot" />
          axis of action: {axisA} ↔ {axisB} · tinted half = established side
        </div>
      )}
      <div className="viewport-hint">drag to move · orbit: LMB · pan: RMB · zoom: wheel</div>
    </section>
  );
}
