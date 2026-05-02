import React, { useState, useRef, useEffect, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Physics, Debug, useContactMaterial } from '@react-three/cannon';
import { Sky, Stars, OrbitControls, PerspectiveCamera } from '@react-three/drei';
import Arena from './Arena';
import Player from './Player';
import Enemy from './Enemy';
import Joystick from './Joystick';
import { useGameStore } from '../../store/gameStore';
import HUD from '../ui/HUD';
import { motion, AnimatePresence } from 'motion/react';

function PhysicsMaterials() {
  useContactMaterial('robot', 'ground', { friction: 1.2, restitution: 0.1 });
  useContactMaterial('robot', 'robot', { friction: 0.05, restitution: 0.8 });
  useContactMaterial('ground', 'ground', { friction: 0.5, restitution: 0.1 });
  return null;
}

export default function GameScene() {
  const [joystickData, setJoystickData] = useState({ x: 0, y: 0, distance: 0 });
  const gameStatus = useGameStore((state) => state.gameStatus);
  const playerHealth = useGameStore((state) => state.playerHealth);
  const setGameStatus = useGameStore((state) => state.setGameStatus);
  const resetGame = useGameStore((state) => state.resetGame);
  
  const playerRef = useRef<any>(null);

  useEffect(() => {
    if (playerHealth <= 0) {
      setGameStatus('gameOver');
    }
  }, [playerHealth, setGameStatus]);

  return (
    <div className="w-full h-screen bg-neutral-900 relative">
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[0, 15, 20]} fov={50} />
        
        <Sky sunPosition={[100, 20, 100]} />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

        <Suspense fallback={null}>
          <Physics 
            gravity={[0, -9.81, 0]}
            defaultContactMaterial={{
              friction: 0.1,
              restitution: 0.3,
            }}
          >
            <PhysicsMaterials />
            <Arena />
            <Player joystickData={joystickData} />
            
            {/* Spawn Enemies */}
            <Enemy position={[10, 1, 10]} />
            <Enemy position={[-10, 1, -10]} />
            <Enemy position={[10, 1, -10]} />
          </Physics>
        </Suspense>
      </Canvas>

      {/* UI Overlays */}
      <HUD />
      <Joystick 
        onMove={(data) => setJoystickData(data)} 
        onEnd={() => setJoystickData({ x: 0, y: 0, distance: 0 })} 
      />

      {/* Game Over Overlay */}
      <AnimatePresence>
        {gameStatus === 'gameOver' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-[#050608]/90 flex flex-col items-center justify-center z-[100] p-4 text-center backdrop-blur-sm"
          >
            <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#22d3ee 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
            
            <h2 className="text-4xl sm:text-6xl md:text-8xl font-black italic text-transparent bg-clip-text bg-gradient-to-b from-red-500 to-red-800 drop-shadow-[0_0_20px_rgba(239,68,68,0.5)] uppercase tracking-tighter mb-4">
              UNIT DESTROYED
            </h2>
            <p className="text-cyan-500 font-mono text-xs sm:text-base md:text-lg mb-8 md:mb-12 uppercase tracking-[0.2em] md:tracking-[0.4em] bg-cyan-500/5 px-4 md:px-6 py-2 border border-cyan-500/20 backdrop-blur-md">
              Chassis Integrity Failure // Neural Link Severed
            </p>
            
            <button 
              onClick={() => resetGame()}
              className="bg-gradient-to-r from-cyan-600 to-blue-700 hover:from-cyan-500 hover:to-blue-600 text-white px-8 md:px-16 py-4 md:py-6 rounded-xl font-black italic uppercase text-lg md:text-2xl tracking-widest shadow-[0_10px_40px_rgba(8,145,178,0.3)] transition-all hover:scale-105 active:scale-95 flex items-center gap-3 md:gap-4"
            >
              RETURN TO BASE
              <div className="w-6 h-6 md:w-8 md:h-8 rounded-full border-2 border-white/20 flex items-center justify-center">
                <div className="w-3 h-3 md:w-4 md:h-4 bg-white rounded-sm rotate-45"></div>
              </div>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

