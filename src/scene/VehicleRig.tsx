import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { MEMORY_PROGRESS_STOPS, roadCurve } from "./roadPath";
import { BlockyCharacter } from "./BlockyCharacter";
import { playMemoryChime } from "../audio/soundscape";
import { prefersReducedMotion, useJourneyStore } from "../store/useJourneyStore";

// brokie was here >:3 | @quieterdown! | 6767 gng

// Shared refs so mobile touch buttons never trigger React re-renders during driving
export const manualInputRef = {
  throttle: 0, // -1..1
  steer: 0, // -1..1
  boost: false,
};

// Live frame data for the HUD (read with requestAnimationFrame, never setState per frame)
export const driveTelemetry = {
  progress: 0,
  speed: 0,
};

const DUST_COUNT = 30;
const CAR_FRONT_WHEELS = [0, 1];
const MOTO_FRONT_WHEELS = [0];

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
  const dustRef = useRef<THREE.InstancedMesh>(null);

  const progressRef = useRef(0);
  const lateralOffsetRef = useRef(0);
  const speedRef = useRef(0);
  const steerRef = useRef(0);
  const steerVisualRef = useRef(0);
  const leanRef = useRef(0);
  const pitchRef = useRef(0);
  const prevSpeedRef = useRef(0);
  const dustTimerRef = useRef(0);
  const triggeredStopsRef = useRef<Set<number>>(new Set());
  const keysRef = useRef({ up: false, down: false, left: false, right: false, boost: false });

  const tempPos = useRef(new THREE.Vector3());
  const tempTan = useRef(new THREE.Vector3());
  const tempLook = useRef(new THREE.Vector3());
  const tempCamTarget = useRef(new THREE.Vector3());
  const tempAhead = useRef(new THREE.Vector3());

  const dust = useMemo(
    () =>
      Array.from({ length: DUST_COUNT }, () => ({
        pos: new THREE.Vector3(0, -50, 0),
        life: 0,
      })),
    []
  );
  const dustDummy = useMemo(() => new THREE.Object3D(), []);

  const { camera } = useThree();

  // Reset progress when returning to ride selection
  useEffect(() => {
    if (stage === "selection") {
      progressRef.current = 0;
      lateralOffsetRef.current = 0;
      speedRef.current = 0;
      steerRef.current = 0;
      triggeredStopsRef.current.clear();
      driveTelemetry.progress = 0;
    }
  }, [stage]);

  // Dev-only hook so QA can advance along the road without waiting on wall-clock
  // rendering (software WebGL runs far below real time). Stripped from production.
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const scope = window as unknown as {
      __gardenQA?: {
        setProgress: (p: number) => void;
        telemetry: typeof driveTelemetry;
      };
    };
    scope.__gardenQA = {
      setProgress: (p: number) => {
        progressRef.current = Math.max(0, Math.min(1, p));
        driveTelemetry.progress = progressRef.current;
      },
      telemetry: driveTelemetry,
    };
    return () => {
      delete scope.__gardenQA;
    };
  }, []);

  // Keyboard listener for Manual mode
  useEffect(() => {
    const onKey = (down: boolean) => (e: KeyboardEvent) => {
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") keysRef.current.up = down;
      if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") keysRef.current.down = down;
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keysRef.current.left = down;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keysRef.current.right = down;
      if (e.key === "Shift" || e.key === " ") keysRef.current.boost = down;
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
    // Frame-rate independent smoothing: at 60fps these match the original feel,
    // and they stay stable when a device drops to a low frame rate.
    const rawDelta = Math.min(delta, 1);
    const reduced = prefersReducedMotion();
    const lerpAmt = reduced ? 1.0 : 1 - Math.exp(-4.4 * rawDelta);

    if (stage === "doors") {
      tempCamTarget.current.set(0, 2.7, 45.5);
      camera.position.lerp(tempCamTarget.current, lerpAmt);
      camera.lookAt(0, 2.7, 32);
      return;
    }

    let throttle = 0;
    let steer = 0;
    let accel = 0;

    // Update vehicle progress along roadCurve
    if (stage === "memory-lane" && currentMemory === 0 && !editing) {
      if (mode === "guided") {
        // Gentle slowdown while approaching the next unvisited crystal
        let nextStop = 1;
        for (let i = 0; i < MEMORY_PROGRESS_STOPS.length; i++) {
          if (!triggeredStopsRef.current.has(i + 1)) {
            nextStop = MEMORY_PROGRESS_STOPS[i];
            break;
          }
        }
        const distance = nextStop - progressRef.current;
        const ease = distance < 0.035 ? 0.35 + (Math.max(0, distance) / 0.035) * 0.65 : 1;
        const cruiseProgressPerSec = 1 / 52; // ~52s full scenic cruise
        progressRef.current = Math.min(1, progressRef.current + cruiseProgressPerSec * ease * dt);
        speedRef.current = 8 * ease;
        lateralOffsetRef.current *= 0.92;
        steerRef.current = 0;
      } else {
        throttle =
          (keysRef.current.up ? 1 : 0) -
          (keysRef.current.down ? 1 : 0) +
          manualInputRef.throttle;
        steer =
          (keysRef.current.left ? -1 : 0) +
          (keysRef.current.right ? 1 : 0) +
          manualInputRef.steer;
        throttle = Math.max(-1, Math.min(1, throttle));
        steer = Math.max(-1, Math.min(1, steer));

        const boosting = keysRef.current.boost || manualInputRef.boost;
        const maxSpeed = boosting ? 19 : 13;
        const accelRate = boosting ? 18 : 12;

        if (throttle > 0.1) speedRef.current = Math.min(maxSpeed, speedRef.current + accelRate * dt);
        else if (throttle < -0.1) speedRef.current = Math.max(-5, speedRef.current - accelRate * dt);
        else speedRef.current *= 0.94;

        const curveLength = 128; // approx total curve meters
        progressRef.current = Math.max(
          0,
          Math.min(1, progressRef.current + (speedRef.current / curveLength) * dt)
        );
        lateralOffsetRef.current = Math.max(
          -1.45,
          Math.min(1.45, lateralOffsetRef.current + steer * 2.4 * dt)
        );
        steerRef.current = steer;
      }

      // Check the 3 memory stops (0.25, 0.50, 0.75)
      for (let i = 0; i < MEMORY_PROGRESS_STOPS.length; i++) {
        const stopT = MEMORY_PROGRESS_STOPS[i];
        if (progressRef.current >= stopT && !triggeredStopsRef.current.has(i + 1)) {
          triggeredStopsRef.current.add(i + 1);
          speedRef.current = 0;
          setPathProgress(progressRef.current);
          setCurrentMemory(i + 1);
          playMemoryChime();
          break;
        }
      }

      // Gazebo arrival — only after all three memory stops have been visited
      if (
        progressRef.current >= 0.995 &&
        triggeredStopsRef.current.size >= MEMORY_PROGRESS_STOPS.length
      ) {
        progressRef.current = 1;
        speedRef.current = 0;
        setPathProgress(1);
        setStage("finale");
      }
    } else if (currentMemory !== 0) {
      speedRef.current = 0;
    }

    // Position and orient the vehicle on the road curve
    const t = Math.max(0, Math.min(1, progressRef.current));
    roadCurve.getPointAt(t, tempPos.current);
    roadCurve.getTangentAt(t, tempTan.current).normalize();

    const perpX = -tempTan.current.z;
    const perpZ = tempTan.current.x;
    tempPos.current.x += perpX * lateralOffsetRef.current;
    tempPos.current.z += perpZ * lateralOffsetRef.current;

    // Chassis lean: roll into the curve, pitch with acceleration
    roadCurve.getTangentAt(Math.min(1, t + 0.02), tempAhead.current);
    const turn = tempTan.current.x * tempAhead.current.z - tempTan.current.z * tempAhead.current.x;
    const speedFactor = Math.min(1, Math.abs(speedRef.current) / 11);
    const leanScale = vehicle === "motorcycle" ? 1.75 : 1;
    const leanTarget = Math.max(
      -0.26,
      Math.min(0.26, turn * 4.2 * leanScale * speedFactor + steerRef.current * 0.05)
    );
    accel = dt > 0 ? (speedRef.current - prevSpeedRef.current) / dt : 0;
    prevSpeedRef.current = speedRef.current;
    const pitchTarget = Math.max(-0.05, Math.min(0.05, -accel * 0.0035));
    leanRef.current += (leanTarget - leanRef.current) * (1 - Math.exp(-5 * rawDelta));
    pitchRef.current += (pitchTarget - pitchRef.current) * (1 - Math.exp(-6 * rawDelta));

    steerVisualRef.current +=
      (steerRef.current - steerVisualRef.current) * (1 - Math.exp(-8 * rawDelta));

    if (vehicleGroupRef.current) {
      vehicleGroupRef.current.position.copy(tempPos.current);
      const yaw = Math.atan2(tempTan.current.x, tempTan.current.z);
      vehicleGroupRef.current.rotation.set(pitchRef.current, yaw, leanRef.current);
    }

    // Spin wheels + steer the front pair
    if (wheelsRef.current) {
      const front = vehicle === "car" ? CAR_FRONT_WHEELS : MOTO_FRONT_WHEELS;
      wheelsRef.current.children.forEach((wheel, idx) => {
        wheel.rotation.x += speedRef.current * dt * 1.6;
        if (front.includes(idx)) {
          wheel.rotation.y = steerVisualRef.current * 0.42;
        }
      });
    }

    // Dust puffs kicked up behind the wheels
    if (dustRef.current) {
      const rearOffset = vehicle === "car" ? 1.7 : 1.05;
      if (!reduced && Math.abs(speedRef.current) > 3 && stage === "memory-lane") {
        dustTimerRef.current += dt;
        if (dustTimerRef.current > 0.07) {
          dustTimerRef.current = 0;
          const p = dust.find((d) => d.life <= 0);
          if (p) {
            p.life = 0.55 + Math.random() * 0.3;
            p.pos.set(
              tempPos.current.x - tempTan.current.x * rearOffset + (Math.random() - 0.5) * 0.5,
              0.12,
              tempPos.current.z - tempTan.current.z * rearOffset + (Math.random() - 0.5) * 0.5
            );
          }
        }
      }

      dust.forEach((p, idx) => {
        if (p.life > 0) {
          p.life -= dt;
          p.pos.y += 0.45 * dt;
          p.pos.x -= tempTan.current.x * dt * 0.6;
          p.pos.z -= tempTan.current.z * dt * 0.6;
          const scale = Math.max(0, p.life) * 0.55 + 0.05;
          dustDummy.position.copy(p.pos);
          dustDummy.rotation.set(0, 0, 0);
          dustDummy.scale.setScalar(scale);
        } else {
          dustDummy.position.set(0, -60, 0);
          dustDummy.scale.setScalar(0);
        }
        dustDummy.updateMatrix();
        dustRef.current!.setMatrixAt(idx, dustDummy.matrix);
      });
      dustRef.current.instanceMatrix.needsUpdate = true;
    }

    driveTelemetry.progress = progressRef.current;
    driveTelemetry.speed = speedRef.current;

    // Smooth follow camera
    if (stage === "selection") {
      tempCamTarget.current.set(tempPos.current.x - 4.2, 2.8, tempPos.current.z + 5.6);
      camera.position.lerp(tempCamTarget.current, lerpAmt);
      camera.lookAt(tempPos.current.x, 1.3, tempPos.current.z);
    } else if (stage === "finale") {
      const gaze = roadCurve.getPointAt(1.0);
      const orbitAngle = state.clock.elapsedTime * 0.22;
      // Pull back far enough to frame the whole gazebo and the floating birthday text
      tempCamTarget.current.set(
        gaze.x + Math.sin(orbitAngle) * 11.5,
        5.2,
        gaze.z - 5 + Math.cos(orbitAngle) * 11.5
      );
      camera.position.lerp(
        tempCamTarget.current,
        reduced ? 1 : 1 - Math.exp(-2.6 * rawDelta)
      );
      camera.lookAt(gaze.x, 3.0, gaze.z - 5);
    } else {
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
      <instancedMesh
        ref={dustRef}
        args={[undefined, undefined, DUST_COUNT]}
        frustumCulled={false}
      >
        <sphereGeometry args={[0.5, 6, 6]} />
        <meshStandardMaterial color="#e7d7bd" transparent opacity={0.42} roughness={1} depthWrite={false} />
      </instancedMesh>

      {vehicle === "car" ? (
        <group>
          {/* Low wide lacquered chassis */}
          <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.2, 0.58, 3.8]} />
            <meshStandardMaterial color="#7f1d1d" roughness={0.35} metalness={0.35} />
          </mesh>
          <mesh position={[0, 0.26, 0]} castShadow>
            <boxGeometry args={[2.24, 0.22, 3.5]} />
            <meshStandardMaterial color="#450a0a" roughness={0.5} metalness={0.3} />
          </mesh>
          {/* Hood + trunk deck */}
          <mesh position={[0, 0.83, 1.22]} castShadow>
            <boxGeometry args={[1.9, 0.16, 1.15]} />
            <meshStandardMaterial color="#8f2222" roughness={0.35} metalness={0.35} />
          </mesh>
          <mesh position={[0, 0.81, -1.48]} castShadow>
            <boxGeometry args={[1.9, 0.14, 0.72]} />
            <meshStandardMaterial color="#8f2222" roughness={0.35} metalness={0.35} />
          </mesh>
          {/* Gold side trim */}
          {[-1.11, 1.11].map((x, i) => (
            <mesh key={i} position={[x, 0.62, 0]}>
              <boxGeometry args={[0.03, 0.07, 3.4]} />
              <meshStandardMaterial color="#f59e0b" metalness={0.85} roughness={0.2} />
            </mesh>
          ))}
          {/* Wheel arch fenders */}
          {[
            [-1.08, 1.15],
            [1.08, 1.15],
            [-1.08, -1.15],
            [1.08, -1.15],
          ].map(([x, z], i) => (
            <mesh key={i} position={[x, 0.38, z]} rotation={[0, Math.PI / 2, 0]} castShadow>
              <torusGeometry args={[0.44, 0.1, 6, 12, Math.PI]} />
              <meshStandardMaterial color="#7f1d1d" roughness={0.4} metalness={0.35} />
            </mesh>
          ))}
          {/* Translucent windshield with frame posts */}
          <mesh position={[0, 1.16, 0.82]} castShadow>
            <boxGeometry args={[1.86, 0.62, 0.05]} />
            <meshStandardMaterial color="#93c5fd" transparent opacity={0.32} roughness={0.1} />
          </mesh>
          {[-0.95, 0.95].map((x, i) => (
            <mesh key={i} position={[x, 1.16, 0.82]}>
              <boxGeometry args={[0.07, 0.68, 0.07]} />
              <meshStandardMaterial color="#f59e0b" metalness={0.75} roughness={0.25} />
            </mesh>
          ))}
          {/* Side glass panels */}
          {[-0.99, 0.99].map((x, i) => (
            <mesh key={i} position={[x, 1.16, -0.2]}>
              <boxGeometry args={[0.04, 0.58, 1.5]} />
              <meshStandardMaterial color="#bfdbfe" transparent opacity={0.26} roughness={0.1} />
            </mesh>
          ))}
          {/* Cream seat cushions + backrests */}
          {[-0.48, 0.48].map((x, i) => (
            <group key={i} position={[x, 0, 0]}>
              <mesh position={[0, 0.84, -0.02]} castShadow>
                <boxGeometry args={[0.52, 0.12, 0.52]} />
                <meshStandardMaterial color="#fef3c7" roughness={0.8} />
              </mesh>
              <mesh position={[0, 1.02, -0.28]} rotation={[-0.12, 0, 0]} castShadow>
                <boxGeometry args={[0.52, 0.38, 0.1]} />
                <meshStandardMaterial color="#fde68a" roughness={0.8} />
              </mesh>
            </group>
          ))}
          {/* Dashboard + steering wheel */}
          <mesh position={[0, 0.98, 0.5]}>
            <boxGeometry args={[1.9, 0.16, 0.32]} />
            <meshStandardMaterial color="#3f0d0d" roughness={0.6} />
          </mesh>
          <mesh position={[-0.48, 1.04, 0.44]} rotation={[-0.65, 0, 0]}>
            <torusGeometry args={[0.14, 0.028, 6, 14]} />
            <meshStandardMaterial color="#0f172a" roughness={0.5} />
          </mesh>
          <mesh position={[-0.48, 0.99, 0.56]} rotation={[-0.65, 0, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.22, 6]} />
            <meshStandardMaterial color="#334155" metalness={0.5} />
          </mesh>
          {/* Gold bumper, grille and spare wheel */}
          <mesh position={[0, 0.42, 1.94]}>
            <boxGeometry args={[2.22, 0.14, 0.08]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.8} roughness={0.2} />
          </mesh>
          {[-0.22, 0, 0.22].map((x, i) => (
            <mesh key={i} position={[x, 0.66, 1.93]}>
              <boxGeometry args={[0.12, 0.16, 0.05]} />
              <meshStandardMaterial color="#fde68a" metalness={0.7} roughness={0.25} />
            </mesh>
          ))}
          <mesh position={[0, 0.93, -1.8]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.3, 0.3, 0.12, 16]} />
            <meshStandardMaterial color="#111827" roughness={0.85} />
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

          {/* 4 cylinder wheels (front pair steers) */}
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
          <BlockyCharacter config={char1} position={[-0.48, 0.52, -0.05]} seated scale={0.72} nameY={1.72} />
          <BlockyCharacter config={char2} position={[0.48, 0.52, -0.05]} seated scale={0.72} nameY={2.18} />
        </group>
      ) : (
        <group>
          {/* Sport motorcycle frame */}
          <mesh position={[0, 0.55, 0]} rotation={[-0.14, 0, 0]} castShadow>
            <boxGeometry args={[0.38, 0.35, 2.1]} />
            <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.3} />
          </mesh>
          {/* Crimson fuel tank + cap */}
          <mesh position={[0, 0.85, 0.35]} castShadow>
            <boxGeometry args={[0.46, 0.34, 0.68]} />
            <meshStandardMaterial color="#e11d48" roughness={0.3} metalness={0.35} />
          </mesh>
          <mesh position={[0, 1.03, 0.2]}>
            <cylinderGeometry args={[0.08, 0.08, 0.05, 10]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.2} />
          </mesh>
          {/* Rider saddle + pillion pad */}
          <mesh position={[0, 0.78, -0.32]}>
            <boxGeometry args={[0.42, 0.15, 1.05]} />
            <meshStandardMaterial color="#090d16" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.86, -0.72]}>
            <boxGeometry args={[0.4, 0.1, 0.38]} />
            <meshStandardMaterial color="#111827" roughness={0.85} />
          </mesh>
          {/* Handlebars + fork struts down to the front axle */}
          <mesh position={[0, 1.1, 0.78]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.04, 0.04, 0.95, 8]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.8} />
          </mesh>
          {[-0.12, 0.12].map((x, i) => (
            <mesh key={i} position={[x, 0.76, 0.86]} rotation={[0.34, 0, 0]} castShadow>
              <cylinderGeometry args={[0.035, 0.035, 0.8, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.25} />
            </mesh>
          ))}
          {/* Exhaust pipe */}
          <mesh position={[0.22, 0.44, -0.35]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.075, 1.15, 10]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.25} />
          </mesh>
          {/* Front + rear mudguards */}
          <mesh position={[0, 0.46, 0.95]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.5, 0.05, 6, 12, Math.PI]} />
            <meshStandardMaterial color="#e11d48" roughness={0.4} metalness={0.3} />
          </mesh>
          <mesh position={[0, 0.46, -0.92]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.5, 0.06, 6, 12, Math.PI]} />
            <meshStandardMaterial color="#1e293b" roughness={0.55} />
          </mesh>
          {/* Headlight & taillight */}
          <mesh position={[0, 0.94, 1.0]}>
            <sphereGeometry args={[0.13, 10, 10]} />
            <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={2} />
          </mesh>
          <mesh position={[0, 0.78, -1.08]}>
            <sphereGeometry args={[0.09, 10, 10]} />
            <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={1.6} />
          </mesh>

          {/* 2 larger wheels (front steers) */}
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

          {/* Tandem riders */}
          <BlockyCharacter config={char1} position={[0, 0.68, 0.1]} seated scale={0.72} nameY={2.35} />
          <BlockyCharacter config={char2} position={[0, 0.68, -0.58]} seated scale={0.72} nameY={1.95} />
        </group>
      )}
    </group>
  );
};
