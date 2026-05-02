import React, { useEffect } from 'react';
import MainMenu from './components/ui/MainMenu';
import GameScene from './components/game/GameScene';
import { useGameStore } from './store/gameStore';

export default function App() {
  const gameStatus = useGameStore((state) => state.gameStatus);
  const incrementScore = useGameStore((state) => state.incrementScore);

  useEffect(() => {
    let interval: any;
    if (gameStatus === 'playing') {
      interval = setInterval(() => {
        incrementScore(1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [gameStatus, incrementScore]);

  return (
    <div className="w-full h-[100dvh] bg-[#050608] text-slate-100 font-sans overflow-hidden relative border-0 md:border-8 border-[#1a1c23]">
      {/* Immersive UI Background Elements */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#22d3ee 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>
      <div className="absolute top-0 left-0 w-full h-[2px] bg-cyan-500/30 z-50"></div>
      <div className="absolute bottom-0 left-0 w-full h-[2px] bg-blue-500/30 z-50"></div>
      <div className="absolute top-0 left-0 h-full w-[2px] bg-cyan-500/30 z-50"></div>
      <div className="absolute top-0 right-0 h-full w-[2px] bg-blue-500/30 z-50"></div>

      <div className="relative z-10 w-full h-full">
        {gameStatus === 'menu' ? (
          <MainMenu />
        ) : (
          <GameScene />
        )}
      </div>
    </div>
  );
}
