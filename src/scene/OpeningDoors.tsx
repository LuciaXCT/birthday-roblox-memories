import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Instance, Instances } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { playDoorChime, unlockAudio } from "../audio/soundscape";
import { createGlowTexture } from "../utils/textures";
import { prefersReducedMotion, useJourneyStore } from "../store/useJourneyStore";

// brokie was here >:3 | @quieterdown! | 6767 gng

const STONE = "#a2917b";
const STONE_DARK = "#857663";
// Low metalness keeps the gold readable without an environment map (which would
// require a network HDR fetch and stall the offline-first load).
const GOLD = "#d9b44a";
const GOLD_LIGHT = "#ffe9a8";

/** Warm dust motes drifting around the doorway threshold. */
const DoorSparkles: React.FC = () => {
  const count = 30;
  const glow = useMemo(() => createGlowTexture(), []);
  useEffect(() => () => glow.dispose(), [glow]);
  const { geometry, base } = useMemo(() => {
    const base = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      base[i * 3] = (Math.random() - 0.5) * 7.4;
      base[i * 3 + 1] = 0.3 + Math.random() * 4.6;
      base[i * 3 + 2] = 0.4 + Math.random() * 2.2;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(base.slice(), 3));
    return { geometry, base };
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state) => {
    if (prefersReducedMotion()) return;
    const attr = geometry.getAttribute("position") as THREE.BufferAttribute;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      const phase = i * 1.7;
      attr.setY(i, base[i * 3 + 1] + Math.sin(t * 0.8 + phase) * 0.35);
      attr.setX(i, base[i * 3] + Math.sin(t * 0.5 + phase) * 0.22);
    }
    attr.needsUpdate = true;
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        map={glow}
        size={0.17}
        color="#ffe9b0"
        transparent
        opacity={0.85}
        alphaTest={0.02}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
};

const FlowerBed: React.FC<{ side: -1 | 1 }> = ({ side }) => {
  const blooms = useMemo(() => {
    const palette = ["#f472b6", "#fde047", "#ffffff", "#c084fc"];
    return Array.from({ length: 12 }, (_, i) => ({
      x: -0.6 + (i % 4) * 0.4,
      z: -0.26 + Math.floor(i / 4) * 0.26,
      y: 0.66 + ((i * 5) % 3) * 0.05,
      color: palette[i % palette.length],
    }));
  }, []);

  return (
    <group>
      {/* Stone planter with soil cap */}
      <mesh position={[side * 2.6, 0.28, 1.6]} castShadow receiveShadow>
        <boxGeometry args={[1.85, 0.56, 1.15]} />
        <meshStandardMaterial color={STONE} roughness={0.95} />
      </mesh>
      <mesh position={[side * 2.6, 0.55, 1.6]}>
        <boxGeometry args={[1.65, 0.1, 0.95]} />
        <meshStandardMaterial color="#4a3527" roughness={1} />
      </mesh>
      <Instances limit={12} position={[side * 2.6, 0, 1.6]}>
        <sphereGeometry args={[0.11, 8, 8]} />
        <meshStandardMaterial roughness={0.6} />
        {blooms.map((b, i) => (
          <Instance key={i} position={[b.x, b.y, b.z]} color={b.color} />
        ))}
      </Instances>
    </group>
  );
};

export const OpeningDoors: React.FC = () => {
  const stage = useJourneyStore((s) => s.stage);
  const doorsOpening = useJourneyStore((s) => s.doorsOpening);
  const setDoorsOpening = useJourneyStore((s) => s.setDoorsOpening);
  const setStage = useJourneyStore((s) => s.setStage);

  const leftPivotRef = useRef<THREE.Group>(null);
  const rightPivotRef = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const elapsedRef = useRef(0);
  const doneRef = useRef(false);

  useFrame((_, delta) => {
    if (stage !== "doors" || !doorsOpening || doneRef.current) return;

    if (prefersReducedMotion()) {
      doneRef.current = true;
      setStage("selection");
      return;
    }

    elapsedRef.current += delta;
    const t = Math.min(1, elapsedRef.current / 2.0);
    // Smooth cubic ease-out
    const ease = 1 - Math.pow(1 - t, 3);
    const angle = ease * (Math.PI * 0.62);

    if (leftPivotRef.current) leftPivotRef.current.rotation.y = -angle;
    if (rightPivotRef.current) rightPivotRef.current.rotation.y = angle;
    if (lightRef.current) lightRef.current.intensity = 1.6 + ease * 5.0;

    if (t >= 1) {
      doneRef.current = true;
      if (lightRef.current) lightRef.current.intensity = 1.6;
      setStage("selection");
    }
  });

  if (stage !== "doors") return null;

  const openDoors = () => {
    if (doorsOpening) return;
    unlockAudio();
    playDoorChime();
    setDoorsOpening(true);
  };

  return (
    <group position={[0, 0, 32]} onClick={openDoors}>
      {/* Warm threshold light behind the doors */}
      <pointLight ref={lightRef} position={[0, 2.5, -1.5]} color="#ffd580" intensity={1.6} distance={14} />

      {/* Stone gateway pillars with gold caps */}
      {[-2.9, 2.9].map((x, i) => (
        <group key={i} position={[x, 0, 0]}>
          <mesh position={[0, 2.35, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.0, 4.7, 1.0]} />
            <meshStandardMaterial color={STONE} roughness={0.95} />
          </mesh>
          <mesh position={[0, 0.25, 0]} castShadow>
            <boxGeometry args={[1.25, 0.5, 1.25]} />
            <meshStandardMaterial color={STONE_DARK} roughness={0.95} />
          </mesh>
          <mesh position={[0, 4.8, 0]} castShadow>
            <boxGeometry args={[1.2, 0.28, 1.2]} />
            <meshStandardMaterial
              color={GOLD}
              metalness={0.35}
              roughness={0.32}
              emissive="#8a6a1f"
              emissiveIntensity={0.22}
            />
          </mesh>
          {/* Flanking entrance lantern */}
          <group position={[Math.sign(x) * 0.95, 0, 0.55]}>
            <mesh position={[0, 1.55, 0]} castShadow>
              <cylinderGeometry args={[0.07, 0.09, 3.1, 8]} />
              <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.6} />
            </mesh>
            <mesh position={[0, 3.2, 0]}>
              <boxGeometry args={[0.42, 0.5, 0.42]} />
              <meshStandardMaterial color="#fef3c7" emissive="#fbbf24" emissiveIntensity={1.8} />
            </mesh>
            <mesh position={[0, 3.5, 0]}>
              <coneGeometry args={[0.36, 0.2, 4]} />
              <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.5} />
            </mesh>
            {/* Point-light budget: 8 road lanterns + 2 entrance lanterns + doorway + candle = 12 */}
            <pointLight position={[0, 3.2, 0]} color="#ffd9a0" intensity={1.1} distance={9} decay={2} />
          </group>
        </group>
      ))}

      {/* Flattened arched gold gateway crown (stays inside the chase-camera framing) */}
      <group position={[0, 4.75, 0]} scale={[1, 0.55, 1]}>
        <mesh castShadow>
          <torusGeometry args={[2.9, 0.3, 10, 28, Math.PI]} />
          <meshStandardMaterial
            color={GOLD}
            metalness={0.35}
            roughness={0.3}
            emissive="#8a6a1f"
            emissiveIntensity={0.25}
          />
        </mesh>
      </group>
      <mesh position={[0, 6.45, 0]}>
        <sphereGeometry args={[0.2, 12, 12]} />
        <meshStandardMaterial
          color={GOLD_LIGHT}
          metalness={0.4}
          roughness={0.25}
          emissive="#c99a2e"
          emissiveIntensity={0.5}
        />
      </mesh>

      {/* Outer door frame */}
      <mesh position={[-2.25, 2.2, 0]} castShadow>
        <boxGeometry args={[0.35, 4.4, 0.45]} />
        <meshStandardMaterial color={GOLD} metalness={0.3} roughness={0.3} emissive="#7a5c19" emissiveIntensity={0.2} />
      </mesh>
      <mesh position={[2.25, 2.2, 0]} castShadow>
        <boxGeometry args={[0.35, 4.4, 0.45]} />
        <meshStandardMaterial color={GOLD} metalness={0.3} roughness={0.3} emissive="#7a5c19" emissiveIntensity={0.2} />
      </mesh>
      <mesh position={[0, 4.55, 0]} castShadow>
        <boxGeometry args={[4.85, 0.45, 0.5]} />
        <meshStandardMaterial color={GOLD} metalness={0.3} roughness={0.3} emissive="#7a5c19" emissiveIntensity={0.2} />
      </mesh>

      {/* Left hinged door */}
      <group ref={leftPivotRef} position={[-2.05, 0, 0]}>
        <mesh position={[1.0, 2.15, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.98, 4.3, 0.22]} />
          <meshStandardMaterial color="#61243a" roughness={0.45} metalness={0.15} />
        </mesh>
        <mesh position={[1.0, 2.2, 0.12]}>
          <boxGeometry args={[1.55, 3.6, 0.05]} />
          <meshStandardMaterial
            color="#f0d18e"
            metalness={0.35}
            roughness={0.25}
            emissive="#a47a1f"
            emissiveIntensity={0.35}
          />
        </mesh>
        {/* Gold knocker ring + handle */}
        <mesh position={[1.68, 2.05, 0.2]} rotation={[0, 0, 0]}>
          <torusGeometry args={[0.14, 0.035, 8, 14]} />
          <meshStandardMaterial color={GOLD_LIGHT} metalness={0.9} roughness={0.15} />
        </mesh>
        <mesh position={[1.72, 1.82, 0.2]}>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshStandardMaterial color="#ffe49e" metalness={0.85} roughness={0.15} />
        </mesh>
      </group>

      {/* Right hinged door */}
      <group ref={rightPivotRef} position={[2.05, 0, 0]}>
        <mesh position={[-1.0, 2.15, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.98, 4.3, 0.22]} />
          <meshStandardMaterial color="#61243a" roughness={0.45} metalness={0.15} />
        </mesh>
        <mesh position={[-1.0, 2.2, 0.12]}>
          <boxGeometry args={[1.55, 3.6, 0.05]} />
          <meshStandardMaterial
            color="#f0d18e"
            metalness={0.35}
            roughness={0.25}
            emissive="#a47a1f"
            emissiveIntensity={0.35}
          />
        </mesh>
        <mesh position={[-1.68, 2.05, 0.2]}>
          <torusGeometry args={[0.14, 0.035, 8, 14]} />
          <meshStandardMaterial color={GOLD_LIGHT} metalness={0.9} roughness={0.15} />
        </mesh>
        <mesh position={[-1.72, 1.82, 0.2]}>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshStandardMaterial color="#ffe49e" metalness={0.85} roughness={0.15} />
        </mesh>
      </group>

      <FlowerBed side={-1} />
      <FlowerBed side={1} />
      <DoorSparkles />
    </group>
  );
};
