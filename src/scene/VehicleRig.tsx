import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { MEMORY_PROGRESS_STOPS, roadCurve } from "./roadPath";
import { BlockyCharacter } from "./BlockyCharacter";
import { prefersReducedMotion, useJourneyStore } from "../store/useJourneyStore";

// Shared ref so mobile touch buttons never trigger React re-renders during driving
export const manualInputRef = {
  throttle: 0, // -1..1
  steer: 0,    // -1..1
};

// brokie was here >:3 | @quieterdown! | 6767 gng
export const VehicleRig: React.FC = () => {
  const char1 = useJourneyStore((s) => s.char1);
  const char2 = useJourneyStore((s) => s.char2);
  const vehicle = useJourneyStore((s) => s.vehicle);
  const mode = useJourneyStore((s) => s.mode);
  const stage = useJourneyStore((s) => s.stage);
  const currentMemory = useJourneyStore((s) => s.currentMemory);
  const editing = useJourneyStore((s) => s.editing);
  const setCurrentMemory = useJourneyStore((s) => s.setCurrentMemory);
  const setPathProgress = useJourneyStore((s) => s.setPathProgress);
  const setStage = useJourneyStore((s) => s.setStage);

  const vehicleGroupRef = useRef<THREE.Group>(null);
  const wheelsRef = useRef<THREE.Group>(null);

  const progressRef = useRef(0);
  const lateralOffsetRef = useRef(0);
  const speedRef = useRef(0);
  const triggeredStopsRef = useRef<Set<number>>(new Set());
  const keysRef = useRef({ up: false, down: false, left: false, right: false });

  const tempPos = useRef(new THREE.Vector3());
  const tempTan = useRef(new THREE.Vector3());
  const tempLook = useRef(new THREE.Vector3());
  const tempCamTarget = useRef(new THREE.Vector3());

  const { camera } = useThree();

  // Reset progress when stage resets to selection
  useEffect(() => {
    if (stage === "selection") {
      progressRef.current = 0;
      lateralOffsetRef.current = 0;
      speedRef.current = 0;
      triggeredStopsRef.current.clear();
    }
  }, [stage]);

  // Keyboard listener for Manual mode
  useEffect(() => {
    const onKey = (down: boolean) => (e: KeyboardEvent) => {
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") keysRef.current.up = down;
      if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") keysRef.current.down = down;
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keysRef.current.left = down;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keysRef.current.right = down;
    };
    const kd = onKey(true);
    const ku = onKey(false);
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    return () => {
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
    };
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const reduced = prefersReducedMotion();
    const lerpAmt = reduced ? 1.0 : 0.07;

    if (stage === "doors") {
      tempCamTarget.current.set(0, 2.35, 39.5);
      camera.position.lerp(tempCamTarget.current, lerpAmt);
      camera.lookAt(0, 2.2, 32);
      return;
    }

    // Update vehicle progress along roadCurve
    if (stage === "memory-lane" && currentMemory === 0 && !editing) {
      if (mode === "guided") {
        const cruiseProgressPerSec = 1 / 52; // ~52s full scenic cruise
        progressRef.current = Math.min(1, progressRef.current + cruiseProgressPerSec * dt);
        speedRef.current = 8;
        lateralOffsetRef.current *= 0.92;
      } else {
        const throttle =
          (keysRef.current.up ? 1 : 0) -
          (keysRef.current.down ? 1 : 0) +
          manualInputRef.throttle;
        const steer =
          (keysRef.current.left ? -1 : 0) +
          (keysRef.current.right ? 1 : 0) +
          manualInputRef.steer;

        if (throttle > 0.1) speedRef.current = Math.min(14, speedRef.current + 12 * dt);
        else if (throttle < -0.1) speedRef.current = Math.max(-5, speedRef.current - 12 * dt);
        else speedRef.current *= 0.94;

        const curveLength = 128; // approx total curve meters
        progressRef.current = Math.max(
          0,
          Math.min(1, progressRef.current + (speedRef.current / curveLength) * dt)
        );
        lateralOffsetRef.current = Math.max(
          -1.5,
          Math.min(1.5, lateralOffsetRef.current + steer * 2.4 * dt)
        );
      }

      // Check 3 memory stops (0.25, 0.50, 0.75)
      for (let i = 0; i < MEMORY_PROGRESS_STOPS.length; i++) {
        const stopT = MEMORY_PROGRESS_STOPS[i];
        if (progressRef.current >= stopT && !triggeredStopsRef.current.has(i + 1)) {
          triggeredStopsRef.current.add(i + 1);
          speedRef.current = 0;
          setPathProgress(progressRef.current);
          setCurrentMemory(i + 1);
          break;
        }
      }

      // Check Gazebo arrival (1.0)
      if (progressRef.current >= 0.995) {
        speedRef.current = 0;
        setPathProgress(1);
        setStage("finale");
      }
    } else if (currentMemory !== 0) {
      speedRef.current = 0;
    }

    // Position and orient vehicle on roadCurve
    const t = Math.max(0, Math.min(1, progressRef.current));
    roadCurve.getPointAt(t, tempPos.current);
    roadCurve.getTangentAt(t, tempTan.current).normalize();

    const perpX = -tempTan.current.z;
    const perpZ = tempTan.current.x;
    tempPos.current.x += perpX * lateralOffsetRef.current;
    tempPos.current.z += perpZ * lateralOffsetRef.current;

    if (vehicleGroupRef.current) {
      vehicleGroupRef.current.position.copy(tempPos.current);
      const yaw = Math.atan2(tempTan.current.x, tempTan.current.z);
      vehicleGroupRef.current.rotation.set(0, yaw, 0);
    }

    // Spin wheels
    if (wheelsRef.current && Math.abs(speedRef.current) > 0.05) {
      wheelsRef.current.children.forEach((w) => {
        w.rotation.x += speedRef.current * dt * 1.4;
      });
    }

    // Smooth Follow Camera
    if (stage === "selection") {
      tempCamTarget.current.set(tempPos.current.x - 4.2, 2.8, tempPos.current.z + 5.6);
      camera.position.lerp(tempCamTarget.current, lerpAmt);
      camera.lookAt(tempPos.current.x, 1.3, tempPos.current.z);
    } else if (stage === "finale") {
      const gaze = roadCurve.getPointAt(1.0);
      const orbitAngle = state.clock.elapsedTime * 0.22;
      tempCamTarget.current.set(
        gaze.x + Math.sin(orbitAngle) * 7.5,
        3.6,
        gaze.z - 5 + Math.cos(orbitAngle) * 7.5
      );
      camera.position.lerp(tempCamTarget.current, lerpAmt * 0.6);
      camera.lookAt(gaze.x, 1.8, gaze.z - 5);
    } else {
      // Behind + slightly above vehicle
      const backX = -tempTan.current.x * 7.0;
      const backZ = -tempTan.current.z * 7.0;
      tempCamTarget.current.set(tempPos.current.x + backX, 3.6, tempPos.current.z + backZ);
      camera.position.lerp(tempCamTarget.current, lerpAmt);

      tempLook.current.set(
        tempPos.current.x + tempTan.current.x * 3.5,
        1.4,
        tempPos.current.z + tempTan.current.z * 3.5
      );
      camera.lookAt(tempLook.current);
    }
  });

  return (
    <group ref={vehicleGroupRef}>
      {vehicle === "car" ? (
        <group>
          {/* Low Wide Car Chassis */}
          <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.2, 0.58, 3.8]} />
            <meshStandardMaterial color="#7f1d1d" roughness={0.35} metalness={0.35} />
          </mesh>
          {/* Glass Cabin */}
          <mesh position={[0, 1.15, -0.15]} castShadow>
            <boxGeometry args={[1.95, 0.72, 2.0]} />
            <meshStandardMaterial color="#93c5fd" transparent opacity={0.32} roughness={0.1} />
          </mesh>
          {/* Gold Trim Bumper */}
          <mesh position={[0, 0.42, 1.94]}>
            <boxGeometry args={[2.22, 0.14, 0.08]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.8} roughness={0.2} />
          </mesh>
          {/* Headlights */}
          <mesh position={[-0.75, 0.56, 1.93]}>
            <sphereGeometry args={[0.14, 10, 10]} />
            <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={2} />
          </mesh>
          <mesh position={[0.75, 0.56, 1.93]}>
            <sphereGeometry args={[0.14, 10, 10]} />
            <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={2} />
          </mesh>
          {/* Taillights */}
          <mesh position={[-0.75, 0.56, -1.93]}>
            <sphereGeometry args={[0.12, 10, 10]} />
            <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={1.6} />
          </mesh>
          <mesh position={[0.75, 0.56, -1.93]}>
            <sphereGeometry args={[0.12, 10, 10]} />
            <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={1.6} />
          </mesh>

          {/* 4 Cylinder Wheels */}
          <group ref={wheelsRef}>
            {[
              [-1.12, 0.36, 1.15],
              [1.12, 0.36, 1.15],
              [-1.12, 0.36, -1.15],
              [1.12, 0.36, -1.15],
            ].map(([wx, wy, wz], idx) => (
              <mesh key={idx} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[0.36, 0.36, 0.24, 16]} />
                <meshStandardMaterial color="#0f172a" roughness={0.8} />
              </mesh>
            ))}
          </group>

          {/* Characters seated side-by-side */}
          <BlockyCharacter config={char1} position={[-0.48, 0.52, -0.05]} seated scale={0.72} />
          <BlockyCharacter config={char2} position={[0.48, 0.52, -0.05]} seated scale={0.72} />
        </group>
      ) : (
        <group>
          {/* Sport Motorcycle Frame */}
          <mesh position={[0, 0.55, 0]} rotation={[-0.14, 0, 0]} castShadow>
            <boxGeometry args={[0.38, 0.35, 2.1]} />
            <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.3} />
          </mesh>
          {/* Fuel Tank */}
          <mesh position={[0, 0.85, 0.35]} castShadow>
            <boxGeometry args={[0.46, 0.34, 0.68]} />
            <meshStandardMaterial color="#e11d48" roughness={0.3} metalness={0.35} />
          </mesh>
          {/* Seat */}
          <mesh position={[0, 0.78, -0.35]}>
            <boxGeometry args={[0.42, 0.16, 1.05]} />
            <meshStandardMaterial color="#090d16" roughness={0.8} />
          </mesh>
          {/* Handlebars */}
          <mesh position={[0, 1.08, 0.78]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.04, 0.04, 0.95, 8]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.8} />
          </mesh>
          {/* Headlight & Taillight */}
          <mesh position={[0, 0.92, 0.98]}>
            <sphereGeometry args={[0.12, 10, 10]} />
            <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={2} />
          </mesh>
          <mesh position={[0, 0.76, -1.05]}>
            <sphereGeometry args={[0.09, 10, 10]} />
            <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={1.6} />
          </mesh>

          {/* 2 Larger Wheels */}
          <group ref={wheelsRef}>
            {[
              [0, 0.44, 0.95],
              [0, 0.44, -0.92],
            ].map(([wx, wy, wz], idx) => (
              <mesh key={idx} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[0.44, 0.44, 0.2, 18]} />
                <meshStandardMaterial color="#0f172a" roughness={0.8} />
              </mesh>
            ))}
          </group>

          {/* Tandem Riders */}
          <BlockyCharacter config={char1} position={[0, 0.68, 0.1]} seated scale={0.72} nameY={2.35} />
          <BlockyCharacter config={char2} position={[0, 0.68, -0.58]} seated scale={0.72} nameY={1.95} />
        </group>
      )}
    </group>
  );
};
