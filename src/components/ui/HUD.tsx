import React from 'react';
import { useGameStore } from '../../store/gameStore';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Trophy, Activity, Zap } from 'lucide-react';

export default function HUD() {
  const playerHealth = useGameStore((state) => state.playerHealth);
  const selectedRobot = useGameStore((state) => state.selectedRobot);
  const score = useGameStore((state) => state.score);
  const setWeaponActive = useGameStore((state) => state.setWeaponActive);
  const isWeaponActive = useGameStore((state) => state.isWeaponActive);

  return (
    <div className="fixed inset-0 pointer-events-none z-40 p-4 md:p-10 flex flex-col justify-between select-none">
      {/* Top HUD Section */}
      <div className="flex justify-between items-start gap-4">
        <div className="space-y-4 max-w-[50%] md:max-w-none">
          <div className="flex flex-col">
            <h2 className="text-[8px] md:text-[10px] font-mono text-cyan-500 uppercase tracking-[0.2em] md:tracking-[0.3em] mb-1 flex items-center gap-1">
              <Activity className="w-2 md:w-3 h-2 md:h-3" /> System Integrity [Online]
            </h2>
            <div className="w-32 sm:w-48 md:w-80 h-1.5 md:h-2 bg-slate-900/80 border border-cyan-900/50 rounded-full overflow-hidden backdrop-blur-md relative">
              <motion.div 
                initial={{ width: '100%' }}
                animate={{ width: `${playerHealth}%` }}
                className="h-full bg-gradient-to-r from-cyan-600 to-blue-500"
                style={{ boxShadow: '0 0 15px rgba(34,211,238,0.4)' }}
              />
              <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'linear-gradient(90deg, transparent 50%, #000 50%)', backgroundSize: '4px 100%' }}></div>
            </div>
            <div className="flex justify-between items-center mt-1 md:mt-2 px-1">
              <span className="text-[8px] md:text-[10px] font-black text-white italic tracking-tighter uppercase">{Math.round(playerHealth)}% STRUC.</span>
              <span className="text-[8px] md:text-[10px] font-mono text-cyan-400">0x{Math.round(playerHealth).toString(16).toUpperCase()}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 md:gap-4">
          {/* Robot Description - Top Right */}
          <div className="bg-[#0d1017]/80 backdrop-blur-xl p-2 md:p-4 border border-white/5 rounded-lg md:rounded-xl text-right">
            <div className="text-[6px] md:text-[8px] font-mono text-cyan-700 uppercase tracking-[0.2em] mb-1 border-b border-cyan-900/30 pb-1">Combat Module</div>
            <div className="text-xs md:text-xl font-black italic text-white uppercase tracking-tighter">{selectedRobot} Unit</div>
            <div className="text-[6px] md:text-[8px] text-slate-500 font-mono mt-0.5 opacity-60">FIRMWARE V4.2</div>
          </div>

          <div className="flex flex-col items-end gap-0.5 md:gap-1">
            <div className="text-cyan-600 uppercase font-mono text-[8px] md:text-[10px] tracking-[0.1em] md:tracking-[0.2em] flex items-center gap-1 justify-end">
              Clock <Trophy className="w-2 md:w-3 h-2 md:h-3" />
            </div>
            <div className="text-2xl md:text-5xl font-black italic text-transparent bg-clip-text bg-gradient-to-b from-slate-100 to-slate-400 tracking-tighter drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]">
              {String(Math.floor(score / 60)).padStart(2, '0')}:{String(score % 60).padStart(2, '0')}
            </div>
          </div>
        </div>
      </div>

      {/* Placeholder for middle - keeping justify-between layout stable */}
      <div className="flex-1 invisible"></div>

      {/* Bottom HUD Section */}
      <div className="flex justify-between items-end">
        <div className="flex flex-col gap-1 md:gap-2">
          <div className="flex gap-1">
            {[1, 2, 3].map(i => (
              <div key={i} className="w-4 md:w-8 h-0.5 md:h-1 bg-cyan-500 shadow-[0_0_5px_#22d3ee]"></div>
            ))}
          </div>
          <div className="text-[8px] md:text-[10px] font-mono text-slate-500 uppercase tracking-widest hidden sm:block">Target Tracking: Enabled</div>
        </div>

        {/* Weapon Trigger - Bottom Right */}
        <div className="flex flex-col items-center gap-4">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onPointerDown={() => setWeaponActive(true)}
            onPointerUp={() => setWeaponActive(false)}
            onPointerLeave={() => isWeaponActive && setWeaponActive(false)}
            className={`pointer-events-auto group relative flex items-center justify-center w-20 h-20 md:w-32 md:h-32 rounded-full border-4 backdrop-blur-md transition-all touch-none select-none ${
              isWeaponActive 
                ? 'bg-red-500/20 border-red-500 shadow-[0_0_30px_#ef4444]' 
                : 'bg-cyan-500/10 border-cyan-500 shadow-[0_0_20px_#22d3ee55] hover:bg-cyan-500/20'
            }`}
          >
            <AnimatePresence>
              {isWeaponActive && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1.5, opacity: 0.5 }}
                  exit={{ scale: 2, opacity: 0 }}
                  className="absolute inset-0 bg-red-500 rounded-full"
                />
              )}
            </AnimatePresence>
            <div className="flex flex-col items-center select-none pointer-events-none">
              <Zap className={`w-8 h-8 md:w-12 md:h-12 ${isWeaponActive ? 'text-red-500 animate-pulse' : 'text-cyan-400'}`} />
            </div>
            <div className="absolute top-0 right-0 p-2">
              <div className={`w-2 h-2 rounded-full ${isWeaponActive ? 'bg-red-500 animate-ping' : 'bg-cyan-500'}`}></div>
            </div>
          </motion.button>
          <div className="text-[8px] md:text-[10px] font-mono text-cyan-500/50 uppercase tracking-[0.2em] select-none">Manual Trigger [Active]</div>
        </div>
      </div>
    </div>
  );
}
