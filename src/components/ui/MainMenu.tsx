import React, { useState } from 'react';
import { useGameStore, RobotType, ArenaType } from '../../store/gameStore';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Zap, Target, Play, Box } from 'lucide-react';

const ROBOTS: { type: RobotType; name: string; stats: { speed: number; health: number; power: number }; description: string }[] = [
  {
    type: 'balanced',
    name: 'Striker X',
    stats: { speed: 60, health: 60, power: 60 },
    description: 'Versatile all-rounder with a quick-spin kinetic wedge.'
  },
  {
    type: 'tank',
    name: 'Iron Wall',
    stats: { speed: 30, health: 90, power: 80 },
    description: 'Slow but nearly indestructible with a heavy crushing arm.'
  },
  {
    type: 'scout',
    name: 'Neon Ghost',
    stats: { speed: 90, health: 40, power: 40 },
    description: 'Extremely fast and nimble, uses speed to outmaneuver foes.'
  }
];

const ARENAS: { type: ArenaType; name: string; color: string }[] = [
  { type: 'grid', name: 'The Grid', color: 'border-cyan-500' },
  { type: 'scrapyard', name: 'Scrap Yard', color: 'border-amber-700' },
  { type: 'volcano', name: 'Magma Core', color: 'border-red-600' }
];

export default function MainMenu() {
  const { setGameStatus, setSelectedRobot, setSelectedArena, selectedRobot, selectedArena } = useGameStore();

  return (
    <div className="fixed inset-0 bg-transparent flex items-start md:items-center justify-center p-4 md:p-8 overflow-y-auto">
      <div className="w-full max-w-7xl h-fit md:h-full flex flex-col">
        <header className="flex flex-col md:flex-row justify-between items-center md:items-start mb-6 md:mb-8 text-center md:text-left gap-4">
          <div className="flex flex-col">
            <motion.h1 
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="text-4xl sm:text-5xl md:text-7xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-cyan-400 to-blue-600 drop-shadow-[0_0_15px_rgba(34,211,238,0.5)]"
            >
              ROBOT WARS
            </motion.h1>
            <p className="text-cyan-500 font-mono text-[10px] md:text-sm tracking-[0.2em] md:tracking-[0.3em] uppercase mt-1 md:mt-2">System Online // Arena v4.02</p>
          </div>
          <div className="flex gap-4 items-center">
            <div className="bg-[#11131a] border border-cyan-900 p-2 md:p-3 flex flex-col items-end rounded-lg">
              <span className="text-[8px] md:text-[10px] uppercase text-cyan-700 font-bold">Protocol</span>
              <span className="text-sm md:text-xl font-bold text-cyan-500">SECURE-X</span>
            </div>
            <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-cyan-500 to-blue-700 rounded-full border-2 border-white/20 shadow-lg shadow-cyan-500/20"></div>
          </div>
        </header>

        <main className="flex-1 flex flex-col md:grid md:grid-cols-12 gap-6 md:gap-8 items-stretch min-h-0">
          {/* Chassis Selection Sidebar */}
          <section className="order-2 md:order-1 md:col-span-3 flex flex-col gap-3 md:gap-4 overflow-y-auto max-h-[40vh] md:max-h-none">
            <h2 className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-slate-500 mb-1 md:mb-2 border-b border-slate-800 pb-1 md:pb-2">Chassis Selection</h2>
            <div className="flex flex-col gap-2 md:gap-3">
              {ROBOTS.map((robot) => (
                <button
                  key={robot.type}
                  onClick={() => setSelectedRobot(robot.type)}
                  className={`group cursor-pointer transition-all p-3 md:p-4 border-l-4 text-left ${
                    selectedRobot === robot.type 
                      ? 'bg-cyan-900/10 border-cyan-500' 
                      : 'bg-slate-900/40 border-transparent hover:border-slate-500 opacity-60 hover:opacity-100'
                  }`}
                >
                  <h3 className={`text-sm md:text-lg font-bold ${selectedRobot === robot.type ? 'text-white' : 'text-slate-300'}`}>
                    {robot.name.toUpperCase()}
                  </h3>
                  <p className="text-[10px] md:text-xs text-slate-400 line-clamp-1">{robot.description}</p>
                </button>
              ))}
            </div>

            <div className="hidden md:block mt-auto bg-[#0d1017] p-4 rounded-xl border border-white/5">
              <h4 className="text-[10px] uppercase text-slate-500 mb-3 tracking-widest">Performance Specs</h4>
              <div className="space-y-3">
                <StatLine label="SPEED" value={ROBOTS.find(r => r.type === selectedRobot)?.stats.speed || 0} />
                <StatLine label="ARMOR" value={ROBOTS.find(r => r.type === selectedRobot)?.stats.health || 0} />
                <StatLine label="ATTACK" value={ROBOTS.find(r => r.type === selectedRobot)?.stats.power || 0} />
              </div>
            </div>
          </section>

          {/* Robot Preview Center */}
          <section className="order-1 md:order-2 md:col-span-6 flex items-center justify-center relative h-40 sm:h-64 md:h-full">
            <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/5 via-transparent to-blue-500/10 rounded-2xl md:rounded-3xl border border-white/5"></div>
            <div className="relative w-full h-full flex flex-col items-center justify-center">
              <div className="w-32 h-32 md:w-72 md:h-72 bg-cyan-500 rounded-full blur-2xl md:blur-3xl opacity-10 absolute"></div>
              <motion.div 
                key={selectedRobot}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="w-full flex items-center justify-center"
              >
                <Box className="w-24 h-24 md:w-48 md:h-48 text-cyan-400 drop-shadow-[0_0_40px_rgba(34,211,238,0.4)]" />
              </motion.div>
              <div className="absolute bottom-4 md:bottom-10 flex gap-6 md:gap-12 text-center">
                <div className="flex flex-col"><span className="text-[8px] md:text-[10px] text-slate-500 uppercase">Weapon</span><span className="text-[10px] md:text-base font-bold text-slate-200">Plasma Blade</span></div>
                <div className="flex flex-col"><span className="text-[8px] md:text-[10px] text-slate-500 uppercase">Engine</span><span className="text-[10px] md:text-base font-bold text-slate-200">K-9 Core</span></div>
              </div>
            </div>
          </section>

          {/* Arena selection sidebar */}
          <section className="order-3 md:order-3 md:col-span-3 flex flex-col gap-3 md:gap-4 overflow-y-auto max-h-[40vh] md:max-h-none pb-4 md:pb-0">
            <h2 className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-slate-500 mb-1 md:mb-2 border-b border-slate-800 pb-1 md:pb-2">Select Arena</h2>
            <div className="grid grid-cols-2 md:grid-cols-1 gap-2 md:gap-4">
              {ARENAS.map((arena) => (
                <button
                  key={arena.type}
                  onClick={() => setSelectedArena(arena.type)}
                  className={`relative group cursor-pointer overflow-hidden rounded-lg border-2 transition-all h-16 md:h-24 flex items-center justify-center text-xs md:text-xl font-black italic ${
                    selectedArena === arena.type 
                      ? 'border-cyan-500 bg-slate-800' 
                      : 'border-slate-800 hover:border-slate-500 bg-slate-900 opacity-60 hover:opacity-100'
                  }`}
                >
                  <span className={selectedArena === arena.type ? 'text-white' : 'text-slate-400'}>{arena.name.toUpperCase()}</span>
                  {selectedArena === arena.type && (
                    <div className="absolute bottom-1 right-2 text-[8px] md:text-[10px] font-bold text-cyan-400">SELECTED</div>
                  )}
                </button>
              ))}
            </div>

            <div className="mt-auto flex flex-col gap-3 md:gap-4">
              <button
                onClick={() => setGameStatus('playing')}
                className="w-full bg-gradient-to-r from-cyan-600 to-blue-700 hover:from-cyan-500 hover:to-blue-600 text-white font-black py-4 md:py-6 rounded-xl shadow-[0_10px_20px_rgba(8,145,178,0.3)] uppercase tracking-widest text-lg md:text-xl flex items-center justify-center gap-2 group transition-all active:scale-95"
              >
                START MISSION 
                <Play className="w-4 h-4 fill-current group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </section>
        </main>

        <footer className="mt-4 md:mt-8 flex justify-between items-center text-[8px] md:text-[10px] text-slate-600 font-mono border-t border-slate-800 pt-3 md:pt-4">
          <div className="hidden sm:block">LOC: TERRA-PRIME // UNIT ID: 9942-XB</div>
          <div className="flex gap-4 md:gap-6 w-full justify-between sm:w-auto">
            <span>NETWORK: SECURE</span>
            <span>VER. 2.1.0-MOBILE</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

function StatLine({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between text-[10px] font-mono tracking-tighter">
        <span>{label}</span>
        <span className="text-cyan-400">{value}%</span>
      </div>
      <div className="h-1 w-full bg-slate-800 rounded-full">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          className="h-full bg-cyan-500 shadow-[0_0_8px_#22d3ee]" 
        />
      </div>
    </div>
  );
}
