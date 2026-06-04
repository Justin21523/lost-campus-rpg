import React, { useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { Leva, useControls } from 'leva';
import { Scene } from './game/core/Scene';
import { usePlayerStore } from './stores/playerStore';

const DebugHUD = () => {
  const position = usePlayerStore((state) => state.position);
  const areaId = usePlayerStore((state) => state.currentAreaId);

  // Initialize Leva controls
  const [, setControls] = useControls(() => ({
    'Player Status': {
      X: { value: 0, editable: false },
      Y: { value: 0, editable: false },
      Z: { value: 0, editable: false },
      Area: { value: 'unknown', editable: false },
    }
  }), []);

  // Update Leva controls when store changes
  useEffect(() => {
    if (position) {
      setControls({
        X: Number(position.x.toFixed(2)),
        Y: Number(position.y.toFixed(2)),
        Z: Number(position.z.toFixed(2)),
        Area: areaId,
      });
    }
  }, [position, areaId, setControls]);

  return null;
};

const App: React.FC = () => {
  return (
    <div className="w-full h-full relative bg-gray-900">
      <Leva collapsed title="Lost Yokai Debug" />
      <DebugHUD />
      
      <div className="absolute top-4 left-4 z-10 pointer-events-none">
        <h1 className="text-2xl font-bold text-white drop-shadow-md">Lost Yokai Campus RPG</h1>
        <p className="text-sm text-gray-300">Phase 1: Player Movement & Camera System</p>
        <p className="text-xs text-yellow-400 mt-1">Use WASD to move. Left-click drag to rotate camera.</p>
      </div>

      <Canvas shadows camera={{ position: [0, 5, 10], fov: 50 }}>
        <Scene />
      </Canvas>
    </div>
  );
};

export default App;