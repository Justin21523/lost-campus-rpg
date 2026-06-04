import React from 'react';
import { Canvas } from '@react-three/fiber';
import { Leva } from 'leva';
import { Scene } from '../game/core/Scene';

const App: React.FC = () => {
  return (
    <div className="w-full h-full relative bg-gray-900">
      {/* Debug Panel */}
      <Leva collapsed title="Lost Yokai Debug" />
      
      {/* UI Overlay (Phase 0: Minimal) */}
      <div className="absolute top-4 left-4 z-10 pointer-events-none">
        <h1 className="text-2xl font-bold text-white drop-shadow-md">Lost Yokai Campus RPG</h1>
        <p className="text-sm text-gray-300">Phase 0: Data-Driven Foundation & Greybox Scene</p>
        <p className="text-xs text-yellow-400 mt-1">Non-commercial fan prototype. All models are placeholders.</p>
      </div>

      {/* 3D Scene */}
      <Canvas shadows camera={{ position: [0, 5, 10], fov: 50 }}>
        <Scene />
      </Canvas>
    </div>
  );
};

export default App;