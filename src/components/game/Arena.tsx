import React, { useRef, useMemo } from 'react';
import { usePlane, useBox } from '@react-three/cannon';
import { useFrame } from '@react-three/fiber';
import { useGameStore } from '../../store/gameStore';
import * as THREE from 'three';
import { Sparkles, Float } from '@react-three/drei';

export default function Arena() {
  const selectedArena = useGameStore((state) => state.selectedArena);

  // Floor
  const [floorRef] = usePlane(() => ({
    rotation: [-Math.PI / 2, 0, 0],
    position: [0, 0, 0],
    material: 'ground',
  }));

  // Walls
  const Wall = ({ position, args }: { position: [number, number, number]; args: [number, number, number] }) => {
    const [ref] = useBox(() => ({ 
      position, 
      args, 
      type: 'Static',
      material: 'ground',
    }));
    return (
      <mesh ref={ref as any}>
        <boxGeometry args={args} />
        <meshStandardMaterial color={selectedArena === 'volcano' ? '#441111' : '#1a1c23'} />
      </mesh>
    );
  };

  const arenaSize = 25;
  const wallHeight = 2;

  const floorColors = {
    grid: '#1a1d25',
    scrapyard: '#2d251a',
    volcano: '#2a0a0a',
  };

  const gridColor = {
    grid: '#44ccff',
    scrapyard: '#aa8866',
    volcano: '#ff5500',
  };

  return (
    <>
      {/* Floor Visual with enhanced material */}
      <mesh ref={floorRef as any} receiveShadow>
        <planeGeometry args={[arenaSize * 2, arenaSize * 2]} />
        <meshStandardMaterial 
          color={floorColors[selectedArena]} 
          roughness={0.4} 
          metalness={0.8}
        />
      </mesh>

      {/* Brighter Grid Pattern */}
      <gridHelper 
        args={[arenaSize * 2, 40, gridColor[selectedArena], gridColor[selectedArena]]} 
        position={[0, 0.08, 0]} 
        onUpdate={(self) => { 
          const materials = Array.isArray(self.material) ? self.material : [self.material];
          materials.forEach(m => { 
            m.transparent = true; 
            m.opacity = selectedArena === 'grid' ? 0.8 : 0.4;
            if (m instanceof THREE.MeshStandardMaterial || m instanceof THREE.LineBasicMaterial) {
               // gridHelper uses LineBasicMaterial usually, which doesn't have emissive
            }
          });
        }} 
      />

      {/* Boundary Walls */}
      <Wall position={[arenaSize, wallHeight / 2, 0]} args={[1, wallHeight, arenaSize * 2]} />
      <Wall position={[-arenaSize, wallHeight / 2, 0]} args={[1, wallHeight, arenaSize * 2]} />
      <Wall position={[0, wallHeight / 2, arenaSize]} args={[arenaSize * 2, wallHeight, 1]} />
      <Wall position={[0, wallHeight / 2, -arenaSize]} args={[arenaSize * 2, wallHeight, 1]} />

      {/* Environmental Lighting */}
      <ambientLight intensity={selectedArena === 'volcano' ? 0.8 : 1.5} />
      <directionalLight 
        position={[10, 20, 10]} 
        intensity={2} 
        castShadow 
        shadow-mapSize={[2048, 2048]}
      />
      <pointLight position={[-15, 10, -15]} intensity={1.5} color="#44ddff" />
      
      {/* Dynamic Arena Elements */}
      {selectedArena === 'volcano' && <VolcanoEffects size={arenaSize} />}
      {selectedArena === 'scrapyard' && <ScrapyardDebris size={arenaSize} />}
      {selectedArena === 'grid' && <GridPillars size={arenaSize} />}

      {/* Atmospheric Effects */}
      {selectedArena === 'volcano' && (
        <Sparkles 
          count={100} 
          scale={[arenaSize * 2, 5, arenaSize * 2]} 
          size={6} 
          speed={0.5} 
          color="#ff4400" 
          opacity={0.5}
        />
      )}
    </>
  );
}

function VolcanoEffects({ size }: { size: number }) {
  const lavaPools = useMemo(() => {
    return Array.from({ length: 8 }).map((_, i) => ({
      position: [(Math.random() - 0.5) * size * 1.5, 0.06, (Math.random() - 0.5) * size * 1.5] as [number, number, number],
      scale: Math.random() * 4 + 2,
      seed: Math.random() * 10
    }));
  }, [size]);

  return (
    <group>
      {lavaPools.map((pool, i) => (
        <LavaPool key={i} {...pool} />
      ))}
      <rectAreaLight width={size * 2} height={size * 2} intensity={10} color="#ff3300" position={[0, -0.5, 0]} rotation={[-Math.PI / 2, 0, 0]} />
      <HeatHaze size={size} />
    </group>
  );
}

function HeatHaze({ size }: { size: number }) {
  const lightRef = useRef<THREE.PointLight>(null);
  useFrame((state) => {
    if (lightRef.current) {
      lightRef.current.intensity = 5 + Math.sin(state.clock.getElapsedTime() * 10) * 2;
    }
  });

  return (
    <pointLight 
      ref={lightRef} 
      position={[0, 2, 0]} 
      color="#ff5500" 
      distance={size * 2} 
      decay={2} 
    />
  );
}

function LavaPool({ position, scale, seed }: { position: [number, number, number]; scale: number; seed: number }) {
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  
  useFrame((state) => {
    if (matRef.current) {
      const pulse = (Math.sin(state.clock.getElapsedTime() * 0.5 + seed) + 1) / 2;
      matRef.current.emissiveIntensity = pulse * 2.5 + 0.5;
    }
  });

  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[scale, 32]} />
      <meshStandardMaterial ref={matRef} color="#330000" emissive="#ff3300" />
    </mesh>
  );
}

function ScrapyardDebris({ size }: { size: number }) {
  const debrisCount = 15;
  return (
    <group>
      {Array.from({ length: debrisCount }).map((_, i) => {
        const x = (Math.random() - 0.5) * size * 1.5;
        const z = (Math.random() - 0.5) * size * 1.5;
        return <ScrapItem key={i} position={[x, 1, z]} />;
      })}
    </group>
  );
}

function ScrapItem({ position }: { position: [number, number, number] }) {
  const [ref] = useBox(() => ({ 
    mass: 5, 
    position, 
    args: [1.2, 1, 1.2],
    material: 'ground', // Using ground material for weight and friction
    linearDamping: 0.2,
    angularDamping: 0.1,
  }));
  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
      <mesh ref={ref as any} castShadow>
        <boxGeometry args={[1.2, 1, 1.2]} />
        <meshStandardMaterial color="#3a2f24" roughness={1} metalness={0.6} />
      </mesh>
    </Float>
  );
}

function GridPillars({ size }: { size: number }) {
  const pillars = useMemo(() => [
    [size * 0.5, 2, size * 0.5],
    [-size * 0.5, 2, size * 0.5],
    [size * 0.5, 2, -size * 0.5],
    [-size * 0.5, 2, -size * 0.5],
    [0, 2, size * 0.7],
    [0, 2, -size * 0.7],
    [size * 0.8, 2, 0],
    [-size * 0.8, 2, 0],
    [size * 0.3, 1, size * 0.3],
    [-size * 0.3, 1, -size * 0.3],
  ], [size]);

  return (
    <group>
      {pillars.map((pos, i) => (
        <GridPillar key={i} position={pos as [number, number, number]} scale={pos[1] === 1 ? 0.5 : 1} />
      ))}
    </group>
  );
}

function GridPillar({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const [ref] = useBox(() => ({ 
    type: 'Static', 
    position, 
    args: [0.6 * scale, 4 * scale, 0.6 * scale],
    material: 'ground'
  }));
  const matRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((state) => {
    if (matRef.current) {
      const pulse = (Math.sin(state.clock.getElapsedTime() * 2) + 1) / 2;
      matRef.current.emissiveIntensity = pulse * 2 + 0.5;
    }
  });

  return (
    <mesh ref={ref as any}>
      <boxGeometry args={[0.6 * scale, 4 * scale, 0.6 * scale]} />
      <meshStandardMaterial ref={matRef} color="#050608" emissive="#22d3ee" transparent opacity={0.8} />
    </mesh>
  );
}
