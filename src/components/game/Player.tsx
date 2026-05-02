import React, { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useBox } from '@react-three/cannon';
import * as THREE from 'three';
import { useGameStore } from '../../store/gameStore';
import { Trail, Sparkles } from '@react-three/drei';

interface PlayerProps {
  joystickData: { x: number; y: number; distance: number };
}

export default function Player({ joystickData }: PlayerProps) {
  const selectedRobot = useGameStore((state) => state.selectedRobot);
  const updateHealth = useGameStore((state) => state.updateHealth);
  const playerHealth = useGameStore((state) => state.playerHealth);
  const isWeaponActive = useGameStore((state) => state.isWeaponActive);
  const [isSparking, setIsSparking] = useState(false);

  const [ref, api] = useBox(() => ({
    mass: selectedRobot === 'tank' ? 4.0 : selectedRobot === 'scout' ? 0.8 : 1.5,
    position: [0, 1, 0],
    args: selectedRobot === 'tank' ? [1.5, 0.8, 1.8] : selectedRobot === 'scout' ? [0.8, 1.2, 0.8] : [1.4, 0.6, 1.4],
    material: 'robot',
    linearDamping: 0.6, // Slightly reduced for more momentum
    angularDamping: 0.98, // Keep it very stable
    onCollide: (e) => {
      if (e.contact.impactVelocity > 5) {
        updateHealth(playerHealth - (e.contact.impactVelocity * 0.4));
        setIsSparking(true);
        setTimeout(() => setIsSparking(false), 200);
      }
    }
  }));

  const velocity = useRef([0, 0, 0]);
  useEffect(() => api.velocity.subscribe((v) => (velocity.current = v)), [api]);

  const rotation = useRef([0, 0, 0]);
  useEffect(() => api.rotation.subscribe((r) => (rotation.current = r)), [api]);

  const acceleration = useMemo(() => {
    let base = 25;
    if (selectedRobot === 'tank') base = 12;
    if (selectedRobot === 'scout') base = 50;
    
    if (isWeaponActive) {
      if (selectedRobot === 'scout') return base * 3;
      if (selectedRobot === 'tank') return base * 0.4;
    }
    return base;
  }, [selectedRobot, isWeaponActive]);

  useFrame((state, delta) => {
    if (joystickData.distance > 0) {
      // Physical movement via force
      const fx = joystickData.x * acceleration;
      const fz = -joystickData.y * acceleration;
      api.applyForce([fx, 0, fz], [0, 0, 0]);

      // Smoother rotation using slerp-like behavior
      const targetAngle = Math.atan2(joystickData.x, -joystickData.y);
      let currentAngle = rotation.current[1];
      
      // Handle angle wrapping for shortest path rotation
      let diff = targetAngle - currentAngle;
      while (diff < -Math.PI) diff += Math.PI * 2;
      while (diff > Math.PI) diff -= Math.PI * 2;
      
      api.rotation.set(0, currentAngle + diff * 0.15, 0);
    }

    // Special physics for active weapon
    if (isWeaponActive && selectedRobot === 'tank') {
      const rotY = rotation.current[1];
      api.applyImpulse([-Math.sin(rotY) * 3, 0, -Math.cos(rotY) * 3], [0, 0, 0]);
    }

    // Keep the robot upright
    api.angularVelocity.set(0, velocity.current[1] * 0.1, 0);

    const pos = new THREE.Vector3();
    ref.current?.getWorldPosition(pos);
    state.camera.position.lerp(new THREE.Vector3(pos.x, pos.y + 12, pos.z + 15), 0.1);
    state.camera.lookAt(pos.x, pos.y, pos.z);
  });

  const trailColor = selectedRobot === 'scout' ? '#00ffff' : selectedRobot === 'tank' ? '#ffaa00' : '#ff4400';

  return (
    <group ref={ref as any} name="player-bot">
      {/* Decorative Lights & Follow Spot */}
      <pointLight position={[0, 1, 0]} intensity={isWeaponActive ? 5 : 2} distance={10} color={selectedRobot === 'scout' ? '#00ffff' : isWeaponActive ? '#ff4400' : '#ff0000'} />
      <spotLight 
        position={[0, 10, 0]} 
        intensity={isWeaponActive ? 8 : 5} 
        distance={25} 
        angle={0.5} 
        penumbra={0.5} 
        color="#ffffff" 
        castShadow
      />

      {/* Robot-specific rendering */}
      {selectedRobot === 'tank' && <TankModel isWeaponActive={isWeaponActive} />}
      {selectedRobot === 'scout' && <ScoutModel trailColor={trailColor} isWeaponActive={isWeaponActive} />}
      {selectedRobot === 'balanced' && <BalancedModel isWeaponActive={isWeaponActive} />}

      {/* Impact Sparks */}
      {(isSparking || (isWeaponActive && selectedRobot === 'balanced')) && (
        <Sparkles 
          count={isWeaponActive ? 100 : 50} 
          scale={isWeaponActive ? 4 : 2.5} 
          size={isWeaponActive ? 8 : 5} 
          speed={isWeaponActive ? 10 : 5} 
          color={isWeaponActive && selectedRobot === 'balanced' ? '#ffffff' : trailColor} 
          noise={2}
        />
      )}
    </group>
  );
}

function TankModel({ isWeaponActive }: { isWeaponActive: boolean }) {
  const wheelRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (wheelRef.current) {
      wheelRef.current.children.forEach(w => w.rotation.x += 0.1);
    }
  });

  return (
    <group>
      {/* Main Body */}
      <mesh castShadow>
        <boxGeometry args={[1.5, 0.7, 1.8]} />
        <meshStandardMaterial color="#444444" roughness={0.8} metalness={0.7} />
      </mesh>
      
      {/* Heavy Wheels */}
      <group ref={wheelRef}>
        {[-0.8, 0.8].map((x) => 
          [-0.6, 0, 0.6].map((z) => (
            <mesh key={`${x}-${z}`} position={[x, -0.3, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.3, 0.3, 0.4, 16]} />
              <meshStandardMaterial color="#111111" />
            </mesh>
          ))
        )}
      </group>

      {/* Turret/Weapon */}
      <mesh position={[0, 0.5, 0.2]} castShadow>
        <cylinderGeometry args={[0.4, 0.6, 0.6, 8]} />
        <meshStandardMaterial color="#ffaa00" emissive="#331100" />
      </mesh>
      <mesh position={[0, 0.6, isWeaponActive ? 0.8 : 1.0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <boxGeometry args={[0.2, 1.2, 0.2]} />
        <meshStandardMaterial color="#666666" />
      </mesh>
      
      {/* Muzzle Flash */}
      {isWeaponActive && (
        <group position={[0, 0.6, 1.8]}>
          <mesh>
            <sphereGeometry args={[0.4]} />
            <meshBasicMaterial color="#ffaa00" transparent opacity={0.8} />
          </mesh>
          <pointLight intensity={10} distance={5} color="#ffaa00" />
        </group>
      )}
    </group>
  );
}

function ScoutModel({ trailColor, isWeaponActive }: { trailColor: string; isWeaponActive: boolean }) {
  const wheelRef = useRef<THREE.Group>(null);
  useFrame(() => {
    if (wheelRef.current) {
      wheelRef.current.children.forEach(w => w.rotation.x += 0.3);
    }
  });

  return (
    <group>
      {/* Sleek Core */}
      <mesh castShadow>
        <octahedronGeometry args={isWeaponActive ? [0.8] : [0.6]} />
        <meshStandardMaterial 
          color={isWeaponActive ? "#ffffff" : "#00ffff"} 
          emissive={isWeaponActive ? "#ffffff" : "#00ffff"} 
          emissiveIntensity={isWeaponActive ? 5 : 0.5} 
        />
      </mesh>

      {/* High-Speed Wheels */}
      <group ref={wheelRef}>
        {[-0.4, 0.4].map(x => (
          <mesh key={x} position={[x, -0.3, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.2, 0.2, 0.1, 8]} />
            <meshStandardMaterial color="#222222" />
          </mesh>
        ))}
      </group>

      {/* Stabilizers */}
      <mesh position={[0, 0, -0.6]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <coneGeometry args={[0.3, 0.8, 3]} />
        <meshStandardMaterial color="#333333" />
      </mesh>
      {/* Side Wings */}
      <mesh position={[0.5, 0.2, 0]} rotation={[0, 0.5, 0.5]} castShadow>
        <boxGeometry args={[0.6, 0.05, 0.4]} />
        <meshStandardMaterial color="#222222" />
      </mesh>
      <mesh position={[-0.5, 0.2, 0]} rotation={[0, -0.5, -0.5]} castShadow>
        <boxGeometry args={[0.6, 0.05, 0.4]} />
        <meshStandardMaterial color="#222222" />
      </mesh>
      
      <group position={[0, 0, -0.4]}>
        <Trail
          width={isWeaponActive ? 3 : 1.2}
          length={isWeaponActive ? 12 : 6}
          color={new THREE.Color(isWeaponActive ? "#ffffff" : trailColor)}
          attenuation={(t) => t * t}
        >
          <mesh visible={false}>
            <sphereGeometry args={[0.1]} />
          </mesh>
        </Trail>
      </group>
      
      {/* Shockwave */}
      {isWeaponActive && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1, 1.2, 32]} />
          <meshBasicMaterial color="#00ffff" transparent opacity={0.5} />
        </mesh>
      )}
    </group>
  );
}

function BalancedModel({ isWeaponActive }: { isWeaponActive: boolean }) {
  const spinnerRef = useRef<THREE.Group>(null);
  const wheelsRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (spinnerRef.current) {
      spinnerRef.current.rotation.y += isWeaponActive ? 1.2 : 0.4;
    }
    if (wheelsRef.current) {
      wheelsRef.current.children.forEach(w => w.rotation.x += 0.2);
    }
  });

  return (
    <group>
      {/* Wedge Shape */}
      <mesh rotation={[-0.2, 0, 0]} castShadow>
        <boxGeometry args={[1.4, 0.4, 1.4]} />
        <meshStandardMaterial color="#ff3300" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* Performance Wheels */}
      <group ref={wheelsRef}>
        {[-0.7, 0.7].map(x => 
          [-0.5, 0.5].map(z => (
            <mesh key={`${x}-${z}`} position={[x, -0.2, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.25, 0.25, 0.2, 16]} />
              <meshStandardMaterial color="#111111" />
            </mesh>
          ))
        )}
      </group>

      {/* Kinetic Spinner Group */}
      <group position={[0, 0.3, 0.1]} ref={spinnerRef}>
        <mesh castShadow>
          <cylinderGeometry args={[0.8, 0.8, 0.1, 16]} />
          <meshStandardMaterial 
            color={isWeaponActive ? "#ffffff" : "#888888"} 
            metalness={1} 
            roughness={0.1} 
            emissive={isWeaponActive ? "#ffffff" : "#000000"}
          />
        </mesh>
        {/* Spinner Blades */}
        <mesh rotation={[0, Math.PI / 4, 0]}>
          <boxGeometry args={[1.8, isWeaponActive ? 0.1 : 0.05, 0.2]} />
          <meshStandardMaterial color={isWeaponActive ? "#00ffff" : "#ffffff"} />
        </mesh>
      </group>
      {/* Sensor Array */}
      <mesh position={[0, 0.4, -0.4]} castShadow>
        <boxGeometry args={[0.6, 0.3, 0.3]} />
        <meshStandardMaterial color="#222222" />
      </mesh>
    </group>
  );
}

