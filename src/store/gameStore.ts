import { create } from 'zustand';

export type RobotType = 'tank' | 'scout' | 'balanced';
export type ArenaType = 'grid' | 'scrapyard' | 'volcano';

interface GameState {
  gameStatus: 'menu' | 'playing' | 'gameOver';
  selectedRobot: RobotType;
  selectedArena: ArenaType;
  score: number;
  playerHealth: number;
  isWeaponActive: boolean;
  
  setGameStatus: (status: 'menu' | 'playing' | 'gameOver') => void;
  setSelectedRobot: (robot: RobotType) => void;
  setSelectedArena: (arena: ArenaType) => void;
  incrementScore: (amount: number) => void;
  updateHealth: (health: number) => void;
  setWeaponActive: (active: boolean) => void;
  resetGame: () => void;
}

export const useGameStore = create<GameState>((set) => ({
  gameStatus: 'menu',
  selectedRobot: 'balanced',
  selectedArena: 'grid',
  score: 0,
  playerHealth: 100,
  isWeaponActive: false,

  setGameStatus: (status) => set({ gameStatus: status }),
  setSelectedRobot: (robot) => set({ selectedRobot: robot }),
  setSelectedArena: (arena) => set({ selectedArena: arena }),
  incrementScore: (amount) => set((state) => ({ score: state.score + amount })),
  updateHealth: (health) => set({ playerHealth: Math.max(0, health) }),
  setWeaponActive: (active) => set({ isWeaponActive: active }),
  resetGame: () => set({ gameStatus: 'menu', score: 0, playerHealth: 100, isWeaponActive: false }),
}));
