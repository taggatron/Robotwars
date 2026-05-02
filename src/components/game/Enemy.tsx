import React, { useRef, useEffect, useState, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useBox } from '@react-three/cannon';
import * as THREE from 'three';
import { useGameStore } from '../../store/gameStore';
import { Sparkles } from '@react-three/drei';

interface EnemyProps {
  position: [number, number, number];
}

export default function Enemy({ position }: EnemyProps) {
  const [health, setHealth] = useState(100);
  const [isDead, setIsDead] = useState(false);
  const [isSparking, setIsSparking] = useState(false);
  const [isCharging, setIsCharging] = useState(false);
  const enemyType = useMemo(() => Math.floor(Math.random() * 3), []);
  const enemyColor = useMemo(() => ['#2a2a2a', '#3a2b1b', '#2b1b3a'][enemyType], [enemyType]);

  const isPlayerWeaponActive = useGameStore((state) => state.isWeaponActive);
  const incrementScore = useGameStore((state) => state.incrementScore);

  const [ref, api] = useBox(() => ({
    mass: 2.0,
    position,
    args: [1.2, 0.6, 1.2],
    material: 'robot',
    linearDamping: 0.4,
    angularDamping: 1.0,
    onCollide: (e) => {
      if (isDead) return;
      
      const impact = e.contact.impactVelocity;
      if (impact > 3) {
        let damage = impact * 2;
        // Massive damage if player is using weapon
        if (isPlayerWeaponActive) {
          damage *= 8;
        }

        setHealth(prev => {
          const next = prev - damage;
          if (next <= 0 && !isDead) {
            setIsDead(true);
            incrementScore(500);
          }
          return next;
        });

        setIsSparking(true);
        setTimeout(() => setIsSparking(false), 200);
      }
    }
  }));

  useEffect(() => {
    if (isDead) {
      api.mass.set(0);
      api.collisionFilterGroup.set(0);
      api.velocity.set(0, 0, 0);
    }
  }, [isDead, api]);

  const healthBarRef = useRef<THREE.Group>(null);
  const lastAttackTime = useRef(0);
  const weaponRef = useRef<THREE.Group>(null);
  const { scene } = useThree();

  useFrame((state) => {
    if (isDead || !ref.current) return;

    if (healthBarRef.current) {
      healthBarRef.current.quaternion.copy(state.camera.quaternion);
    }

    const playerBot = scene.getObjectByName('player-bot');
    if (!playerBot) return;

    const enemyPos = new THREE.Vector3();
    ref.current.getWorldPosition(enemyPos);

    const playerPos = new THREE.Vector3();
    playerBot.getWorldPosition(playerPos);

    const direction = new THREE.Vector3().subVectors(playerPos, enemyPos).normalize();
    const distance = enemyPos.distanceTo(playerPos);
    const time = state.clock.getElapsedTime();

    if (weaponRef.current) {
      weaponRef.current.rotation.y += isCharging ? 0.8 : 0.1;
    }

    if (distance < 20) {
      // AI Logic
      if (distance < 6 && !isCharging && time - lastAttackTime.current > 4) {
        // Start Charge Attack
        setIsCharging(true);
        lastAttackTime.current = time;
        
        // Dash towards player
        api.applyImpulse([direction.x * 18, 0, direction.z * 18], [0, 0, 0]);
        
        setTimeout(() => setIsCharging(false), 1000);
      }

      if (!isCharging) {
        // Steering: Apply impulse towards player
        api.applyImpulse([direction.x * 0.8, 0, direction.z * 0.8], [0, 0, 0]);
        
        // Face player smoothly
        const targetAngle = Math.atan2(direction.x, direction.z);
        api.rotation.set(0, targetAngle, 0);
      }
    }

    // Keep upright and grounded
    api.angularVelocity.set(0, 0, 0);
  });

  return (
    <group ref={ref as any}>
      {/* Floating Health Bar */}
      {!isDead && (
        <group position={[0, 1.6, 0]} ref={healthBarRef}>
          {/* Background */}
          <mesh>
            <planeGeometry args={[1.2, 0.15]} />
            <meshBasicMaterial color="#333333" opacity={0.8} transparent />
          </mesh>
          {/* Foreground (Health) */}
          <mesh position={[((health / 100) - 1) * 0.6, 0, 0.01]}>
            <planeGeometry args={[Math.max(0, health / 100) * 1.2, 0.1]} />
            <meshBasicMaterial color={health > 30 ? "#00ff88" : "#ff0044"} />
          </mesh>
        </group>
      )}

      {/* Main Bot Group with Death Scale Animation */}
      <group scale={isDead ? 0 : 1} visible={!isDead}>
        {/* Scavenger Chassis */}
        <mesh castShadow>
          <boxGeometry args={[1.2, 0.6, 1.2]} />
          <meshStandardMaterial 
            color={isCharging ? '#ff4400' : enemyColor} 
            roughness={0.8} 
            metalness={0.6} 
            emissive={isCharging ? '#ff2200' : '#000000'}
            emissiveIntensity={isCharging ? 2 : 0}
          />
        </mesh>

        {/* Menacing Eye */}
        <mesh position={[0, 0.35, 0.5]} castShadow>
          <boxGeometry args={[0.8, 0.15, 0.1]} />
          <meshStandardMaterial color="#000000" emissive={isCharging ? "#ffffff" : "#ff0044"} emissiveIntensity={isCharging ? 8 : 3} />
        </mesh>
        
        {/* Front Weapon: Rotating Kinetic Blade */}
        <group position={[0, 0, 0.7]} ref={weaponRef}>
          {/* Central Hub */}
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.15, 0.15, 0.4, 8]} />
            <meshStandardMaterial color="#333333" metalness={1} />
          </mesh>
          {/* Four Serrated Blades */}
          {[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((angle, i) => (
            <group key={i} rotation={[0, angle, 0]}>
              <mesh position={[0.4, 0, 0]} castShadow>
                <boxGeometry args={[0.8, 0.05, 0.25]} />
                <meshStandardMaterial 
                  color={isCharging ? "#ff0000" : "#444444"} 
                  metalness={1} 
                  emissive={isCharging ? "#ff0000" : "#000000"}
                  emissiveIntensity={isCharging ? 5 : 0}
                />
              </mesh>
            </group>
          ))}
        </group>
        
        {/* Structural Spikes & Gears */}
        <group rotation={[0, enemyType * 1.5, 0]}>
          <mesh position={[0.4, 0.4, 0.4]} castShadow>
            <coneGeometry args={[0.2, 0.6, 4]} />
            <meshStandardMaterial color="#1a1a1a" />
          </mesh>
          <mesh position={[-0.4, 0.4, -0.4]} castShadow>
            <coneGeometry args={[0.2, 0.8, 5]} />
            <meshStandardMaterial color="#111111" />
          </mesh>
        </group>

        <mesh position={[0, -0.2, 0]} castShadow>
          <cylinderGeometry args={[0.7, 0.7, 0.2, 8]} />
          <meshStandardMaterial color="#050505" />
        </mesh>
      </group>

      {/* Impact Sparks */}
      {isSparking && !isDead && (
        <Sparkles 
          count={20} 
          scale={1.5} 
          size={3} 
          speed={3} 
          color="#ff4400" 
          noise={1}
        />
      )}

      {/* Death Explosion Animation */}
      {isDead && (
        <Sparkles 
          count={100} 
          scale={3} 
          size={6} 
          speed={1} 
          color="#ff9900" 
          noise={5}
        />
      )}
    </group>
  );
}
