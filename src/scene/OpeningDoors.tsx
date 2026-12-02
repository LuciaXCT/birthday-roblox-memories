import React, { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { prefersReducedMotion, useJourneyStore } from "../store/useJourneyStore";

// brokie was here >:3 | @quieterdown! | 6767 gng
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
    // Smooth ease-out cubic
    const ease = 1 - Math.pow(1 - t, 3);
    const angle = ease * (Math.PI * 0.62);

    if (leftPivotRef.current) leftPivotRef.current.rotation.y = -angle;
    if (rightPivotRef.current) rightPivotRef.current.rotation.y = angle;
    if (lightRef.current) lightRef.current.intensity = 1.5 + ease * 5.0;

    if (t >= 1) {
      doneRef.current = true;
      setStage("selection");
    }
  });

  if (stage !== "doors") return null;

  return (
    <group position={[0, 0, 32]}>
      {/* Warm doorway light behind the doors */}
      <pointLight ref={lightRef} position={[0, 2.5, -1.5]} color="#ffd580" intensity={1.5} distance={14} />

      {/* Outer golden archway frame */}
      <mesh position={[-2.25, 2.2, 0]} castShadow>
        <boxGeometry args={[0.35, 4.4, 0.45]} />
        <meshStandardMaterial color="#d4af37" metalness={0.7} roughness={0.25} />
      </mesh>
      <mesh position={[2.25, 2.2, 0]} castShadow>
        <boxGeometry args={[0.35, 4.4, 0.45]} />
        <meshStandardMaterial color="#d4af37" metalness={0.7} roughness={0.25} />
      </mesh>
      <mesh position={[0, 4.55, 0]} castShadow>
        <boxGeometry args={[4.85, 0.45, 0.5]} />
        <meshStandardMaterial color="#d4af37" metalness={0.7} roughness={0.25} />
      </mesh>

      {/* Left hinged door */}
      <group ref={leftPivotRef} position={[-2.05, 0, 0]}>
        <mesh position={[1.0, 2.15, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.98, 4.3, 0.22]} />
          <meshStandardMaterial color="#4b1d2f" roughness={0.45} metalness={0.15} />
        </mesh>
        {/* Gold molding & handle */}
        <mesh position={[1.0, 2.2, 0.12]}>
          <boxGeometry args={[1.55, 3.6, 0.05]} />
          <meshStandardMaterial color="#e6c27a" metalness={0.75} roughness={0.2} />
        </mesh>
        <mesh position={[1.72, 2.0, 0.2]}>
          <sphereGeometry args={[0.11, 16, 16]} />
          <meshStandardMaterial color="#ffe49e" metalness={0.85} roughness={0.15} />
        </mesh>
      </group>

      {/* Right hinged door */}
      <group ref={rightPivotRef} position={[2.05, 0, 0]}>
        <mesh position={[-1.0, 2.15, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.98, 4.3, 0.22]} />
          <meshStandardMaterial color="#4b1d2f" roughness={0.45} metalness={0.15} />
        </mesh>
        <mesh position={[-1.0, 2.2, 0.12]}>
          <boxGeometry args={[1.55, 3.6, 0.05]} />
          <meshStandardMaterial color="#e6c27a" metalness={0.75} roughness={0.2} />
        </mesh>
        <mesh position={[-1.72, 2.0, 0.2]}>
          <sphereGeometry args={[0.11, 16, 16]} />
          <meshStandardMaterial color="#ffe49e" metalness={0.85} roughness={0.15} />
        </mesh>
      </group>

      {/* Birthday Title HTML Overlay */}
      {!doorsOpening && (
        <Html position={[0, 2.3, 0.45]} center transform distanceFactor={8}>
          <div className="w-[320px] rounded-2xl border border-amber-300/60 bg-slate-950/85 p-6 text-center shadow-2xl backdrop-blur-md">
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-300">
              Special Birthday Adventure
            </p>
            <h1 className="font-serif-display mt-1 text-3xl font-bold text-amber-100">
              Our Roblox Memory World
            </h1>
            <p className="mt-2 text-xs text-slate-300">
              Open the luxury garden doors to begin our journey together.
            </p>
            <button
              type="button"
              onClick={() => setDoorsOpening(true)}
              aria-label="Open doors and start birthday journey"
              className="mt-4 w-full cursor-pointer rounded-full bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg transition hover:brightness-110"
            >
              Start Journey
            </button>
          </div>
        </Html>
      )}
    </group>
  );
};
