import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Instance, Instances, Sky } from "@react-three/drei";
import { getGroundHeight, MEMORY_PROGRESS_STOPS, roadCurve } from "./roadPath";
import { prefersReducedMotion, useJourneyStore } from "../store/useJourneyStore";

// brokie was here >:3 | @quieterdown! | 6767 gng
const HOUSE_SPECS = [
  { x: -11, z: 14, rot: 0.4, wall: "#a7f3d0", roof: "#475569" },
  { x: 14, z: 6, rot: -0.6, wall: "#ddd6fe", roof: "#334155" },
  { x: -12, z: -6, rot: 0.5, wall: "#fed7aa", roof: "#7c2d12" },
  { x: 11, z: -20, rot: -0.4, wall: "#fef08a", roof: "#57534e" },
  { x: -16, z: -34, rot: 0.7, wall: "#bae6fd", roof: "#1e3a8a" },
  { x: 10, z: -48, rot: -0.5, wall: "#fbcfe8", roof: "#831843" },
  { x: -11, z: -66, rot: 0.35, wall: "#bbf7d0", roof: "#14532d" },
];

const ConfettiSystem: React.FC<{ active: boolean; origin: THREE.Vector3 }> = ({
  active,
  origin,
}) => {
  const count = 150;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const particles = useMemo(() => {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        pos: new THREE.Vector3(origin.x, origin.y + 1.8, origin.z),
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 9,
          4 + Math.random() * 8,
          (Math.random() - 0.5) * 9
        ),
        rot: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
        rVel: new THREE.Vector3(Math.random() * 5, Math.random() * 5, Math.random() * 5),
        color: new THREE.Color(["#ffd166", "#ff6b9d", "#4cc9f0", "#80ed99", "#ffffff"][i % 5]),
      });
    }
    return arr;
  }, [origin]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const initializedRef = useRef(false);

  useFrame((_, delta) => {
    if (!active || prefersReducedMotion() || !meshRef.current) return;
    if (!initializedRef.current) {
      initializedRef.current = true;
      particles.forEach((p, idx) => meshRef.current!.setColorAt(idx, p.color));
      if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
    }

    const dt = Math.min(delta, 0.05);
    for (let i = 0; i < count; i++) {
      const p = particles[i];
      p.vel.y -= 9.8 * dt;
      p.pos.addScaledVector(p.vel, dt);
      p.rot.x += p.rVel.x * dt;
      p.rot.y += p.rVel.y * dt;

      if (p.pos.y < 0.05) {
        p.pos.set(origin.x, origin.y + 1.8, origin.z);
        p.vel.set((Math.random() - 0.5) * 8, 4 + Math.random() * 7, (Math.random() - 0.5) * 8);
      }

      dummy.position.copy(p.pos);
      dummy.rotation.copy(p.rot);
      dummy.scale.set(0.14, 0.06, 0.14);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  if (!active || prefersReducedMotion()) return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={0.35} />
    </instancedMesh>
  );
};

export const GardenTown: React.FC = () => {
  const candleLit = useJourneyStore((s) => s.candleLit);
  const setCandleLit = useJourneyStore((s) => s.setCandleLit);
  const stage = useJourneyStore((s) => s.stage);

  const flameRef = useRef<THREE.Mesh>(null);
  const candleLightRef = useRef<THREE.PointLight>(null);
  const smokeRef = useRef<THREE.Group>(null);
  const title3DRef = useRef<THREE.Group>(null);
  const markersRef = useRef<THREE.Group>(null);
  const animalsRef = useRef<THREE.Group>(null);

  // Build displaced terrain geometry
  const groundGeom = useMemo(() => {
    const geom = new THREE.PlaneGeometry(240, 240, 72, 72);
    geom.rotateX(-Math.PI / 2);
    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i) - 35;
      pos.setZ(i, z);
      pos.setY(i, getGroundHeight(x, z));
    }
    geom.computeVertexNormals();
    return geom;
  }, []);

  // Build road ribbon geometry from CatmullRomCurve3
  const { roadGeom, dashes } = useMemo(() => {
    const steps = 160;
    const width = 4.6;
    const pts = roadCurve.getSpacedPoints(steps);
    const positions: number[] = [];
    const indices: number[] = [];
    const dashList: Array<{ pos: [number, number, number]; rotY: number }> = [];

    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const tan = roadCurve.getTangentAt(i / steps).normalize();
      const perp = new THREE.Vector3(-tan.z, 0, tan.x).multiplyScalar(width / 2);

      positions.push(p.x - perp.x, 0.04, p.z - perp.z);
      positions.push(p.x + perp.x, 0.04, p.z + perp.z);

      if (i % 5 === 0 && i < pts.length - 2) {
        dashList.push({
          pos: [p.x, 0.055, p.z],
          rotY: Math.atan2(tan.x, tan.z),
        });
      }

      if (i < pts.length - 1) {
        const a = i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        indices.push(a, c, b, b, c, d);
      }
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return { roadGeom: g, dashes: dashList };
  }, []);

  // Deterministic trees (24) & flowers (84)
  const trees = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 24; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const z = 20 - i * 5.1;
      const x = side * (16 + ((i * 7) % 16));
      const scale = 0.85 + ((i * 13) % 10) * 0.055;
      arr.push({ pos: [x, getGroundHeight(x, z), z] as [number, number, number], scale });
    }
    return arr;
  }, []);

  const flowers = useMemo(() => {
    const palette = ["#f472b6", "#fde047", "#ffffff", "#c084fc"];
    const arr = [];
    for (let i = 0; i < 84; i++) {
      const t = (i / 84) * 0.94 + 0.02;
      const p = roadCurve.getPointAt(t);
      const side = i % 2 === 0 ? -1 : 1;
      const offset = 3.1 + ((i * 17) % 7) * 0.65;
      const x = p.x + side * offset;
      const z = p.z + ((i % 3) - 1) * 0.8;
      arr.push({
        pos: [x, 0, z] as [number, number, number],
        color: palette[i % palette.length],
      });
    }
    return arr;
  }, []);

  // 10 Lanterns (respecting max 12 point lights rule)
  const lanterns = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 10; i++) {
      const t = 0.08 + i * 0.09;
      const p = roadCurve.getPointAt(t);
      const tan = roadCurve.getTangentAt(t);
      const side = i % 2 === 0 ? -1 : 1;
      const x = p.x + -tan.z * side * 3.0;
      const z = p.z + tan.x * side * 3.0;
      arr.push([x, 0, z] as [number, number, number]);
    }
    return arr;
  }, []);

  const markerPositions = useMemo(
    () => MEMORY_PROGRESS_STOPS.map((t) => roadCurve.getPointAt(t)),
    []
  );
  const gazeboPos = useMemo(() => roadCurve.getPointAt(1.0), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const reduced = prefersReducedMotion();

    // Marker crystal bob & spin
    if (markersRef.current && !reduced) {
      markersRef.current.children.forEach((child, i) => {
        child.rotation.y = t * 1.1 + i;
        child.position.y = 2.0 + Math.sin(t * 2 + i) * 0.2;
      });
    }

    // Subtle animal idle bounce
    if (animalsRef.current && !reduced) {
      animalsRef.current.children.forEach((animal, i) => {
        animal.position.y = Math.abs(Math.sin(t * 3 + i * 1.5)) * 0.14;
      });
    }

    // Candle flame flicker or blowout
    if (flameRef.current && candleLightRef.current) {
      if (candleLit) {
        const s = reduced ? 1 : 0.92 + Math.sin(t * 14) * 0.14;
        flameRef.current.scale.set(s, 0.9 + s * 0.25, s);
        candleLightRef.current.intensity = 1.0;
      } else {
        flameRef.current.scale.lerp(new THREE.Vector3(0, 0, 0), 0.15);
        candleLightRef.current.intensity = Math.max(0, candleLightRef.current.intensity - 0.1);
      }
    }

    // Rising smoke after candle blowout
    if (smokeRef.current && !candleLit && !reduced) {
      smokeRef.current.children.forEach((puff, idx) => {
        puff.position.y = ((t * 0.8 + idx * 0.3) % 1.4) + 0.1;
        puff.position.x = Math.sin(t * 2 + idx) * 0.08;
      });
    }

    // Floating Happy Birthday 3D text above Gazebo
    if (title3DRef.current && !reduced) {
      title3DRef.current.position.y = 4.3 + Math.sin(t * 2) * 0.12;
    }
  });

  return (
    <>
      <Sky sunPosition={[40, 12, -80]} turbidity={6} rayleigh={1.8} />
      <fog attach="fog" args={["#ffecd2", 34, 110]} />

      <ambientLight color="#fff6eb" intensity={0.45} />
      <hemisphereLight args={["#93c5fd", "#4ade80", 0.35]} />
      <directionalLight
        position={[32, 24, 18]}
        intensity={1.35}
        color="#ffcf87"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      {/* Displaced Terrain */}
      <mesh geometry={groundGeom} receiveShadow>
        <meshStandardMaterial color="#4a7c44" roughness={0.95} />
      </mesh>

      {/* Winding Gravel Road + Dashes */}
      <mesh geometry={roadGeom} receiveShadow>
        <meshStandardMaterial color="#9c7a54" roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      {dashes.map((d, i) => (
        <mesh key={i} position={d.pos} rotation={[0, d.rotY, 0]}>
          <boxGeometry args={[0.16, 0.02, 0.7]} />
          <meshStandardMaterial color="#fef3c7" />
        </mesh>
      ))}

      {/* 7 Pastel Garden Houses */}
      {HOUSE_SPECS.map((h, i) => (
        <group key={i} position={[h.x, getGroundHeight(h.x, h.z), h.z]} rotation={[0, h.rot, 0]}>
          <mesh position={[0, 1.8, 0]} castShadow receiveShadow>
            <boxGeometry args={[4.4, 3.6, 4.0]} />
            <meshStandardMaterial color={h.wall} roughness={0.75} />
          </mesh>
          <mesh position={[0, 4.4, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[3.4, 2.0, 4]} />
            <meshStandardMaterial color={h.roof} roughness={0.7} />
          </mesh>
          {/* Chimney */}
          <mesh position={[1.1, 4.6, -0.6]} castShadow>
            <boxGeometry args={[0.55, 1.4, 0.55]} />
            <meshStandardMaterial color="#64748b" />
          </mesh>
          {/* Door */}
          <mesh position={[0, 0.9, 2.04]}>
            <boxGeometry args={[0.9, 1.8, 0.08]} />
            <meshStandardMaterial color="#451a03" />
          </mesh>
          {/* Emissive Windows */}
          <mesh position={[-1.2, 2.0, 2.04]}>
            <boxGeometry args={[0.75, 0.75, 0.06]} />
            <meshStandardMaterial color="#fde047" emissive="#fbbf24" emissiveIntensity={0.8} />
          </mesh>
          <mesh position={[1.2, 2.0, 2.04]}>
            <boxGeometry args={[0.75, 0.75, 0.06]} />
            <meshStandardMaterial color="#fde047" emissive="#fbbf24" emissiveIntensity={0.8} />
          </mesh>
        </group>
      ))}

      {/* Instanced Trees (24) */}
      <Instances limit={24}>
        <cylinderGeometry args={[0.25, 0.35, 2.2, 8]} />
        <meshStandardMaterial color="#5c3a21" roughness={0.9} />
        {trees.map((t, i) => (
          <Instance key={i} position={[t.pos[0], t.pos[1] + 1.1 * t.scale, t.pos[2]]} scale={t.scale} />
        ))}
      </Instances>
      <Instances limit={24}>
        <icosahedronGeometry args={[1.5, 1]} />
        <meshStandardMaterial color="#2f6f44" roughness={0.85} />
        {trees.map((t, i) => (
          <Instance key={i} position={[t.pos[0], t.pos[1] + 2.8 * t.scale, t.pos[2]]} scale={t.scale} />
        ))}
      </Instances>

      {/* Instanced Flowers (84) */}
      <Instances limit={84}>
        <cylinderGeometry args={[0.04, 0.04, 0.35, 6]} />
        <meshStandardMaterial color="#15803d" />
        {flowers.map((f, i) => (
          <Instance key={i} position={[f.pos[0], 0.17, f.pos[2]]} />
        ))}
      </Instances>
      <Instances limit={84}>
        <sphereGeometry args={[0.14, 8, 8]} />
        <meshStandardMaterial />
        {flowers.map((f, i) => (
          <Instance key={i} position={[f.pos[0], 0.38, f.pos[2]]} color={f.color} />
        ))}
      </Instances>

      {/* 10 Road Lanterns (<= 12 point lights cap) */}
      {lanterns.map((pos, i) => (
        <group key={i} position={pos}>
          <mesh position={[0, 1.3, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.1, 2.6, 8]} />
            <meshStandardMaterial color="#334155" metalness={0.5} />
          </mesh>
          <mesh position={[0, 2.7, 0]}>
            <sphereGeometry args={[0.22, 10, 10]} />
            <meshStandardMaterial color="#fef08a" emissive="#fbbf24" emissiveIntensity={1.6} />
          </mesh>
          <pointLight position={[0, 2.7, 0]} color="#fde047" intensity={0.65} distance={7} decay={2} />
        </group>
      ))}

      {/* 3 Animated Blocky Animals */}
      <group ref={animalsRef}>
        {/* Rabbit */}
        <group position={[5.2, 0, 9]}>
          <mesh position={[0, 0.25, 0]} castShadow>
            <boxGeometry args={[0.45, 0.35, 0.6]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0, 0.5, 0.22]}>
            <sphereGeometry args={[0.2, 10, 10]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[-0.08, 0.78, 0.2]}>
            <cylinderGeometry args={[0.04, 0.04, 0.28, 6]} />
            <meshStandardMaterial color="#fbcfe8" />
          </mesh>
          <mesh position={[0.08, 0.78, 0.2]}>
            <cylinderGeometry args={[0.04, 0.04, 0.28, 6]} />
            <meshStandardMaterial color="#fbcfe8" />
          </mesh>
        </group>

        {/* Cat */}
        <group position={[-6.5, 0, -14]}>
          <mesh position={[0, 0.3, 0]} castShadow>
            <boxGeometry args={[0.4, 0.35, 0.7]} />
            <meshStandardMaterial color="#fb923c" />
          </mesh>
          <mesh position={[0, 0.56, 0.28]}>
            <sphereGeometry args={[0.22, 10, 10]} />
            <meshStandardMaterial color="#fb923c" />
          </mesh>
          <mesh position={[-0.12, 0.78, 0.28]}>
            <coneGeometry args={[0.08, 0.16, 4]} />
            <meshStandardMaterial color="#fdba74" />
          </mesh>
          <mesh position={[0.12, 0.78, 0.28]}>
            <coneGeometry args={[0.08, 0.16, 4]} />
            <meshStandardMaterial color="#fdba74" />
          </mesh>
        </group>

        {/* Bird on Fence Post */}
        <group position={[4.2, 1.15, -32]}>
          <mesh position={[0, -0.6, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 1.2, 8]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh castShadow>
            <boxGeometry args={[0.3, 0.28, 0.42]} />
            <meshStandardMaterial color="#38bdf8" />
          </mesh>
          <mesh position={[0, 0.05, 0.28]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.07, 0.16, 6]} />
            <meshStandardMaterial color="#f59e0b" />
          </mesh>
        </group>
      </group>

      {/* 3 Memory Stop Floating Crystals */}
      <group ref={markersRef}>
        {markerPositions.map((p, idx) => (
          <mesh key={idx} position={[p.x, 2.0, p.z]} castShadow>
            <icosahedronGeometry args={[0.65, 0]} />
            <meshStandardMaterial
              color={["#fbbf24", "#f472b6", "#38bdf8"][idx]}
              emissive={["#f59e0b", "#ec4899", "#0284c7"][idx]}
              emissiveIntensity={1.2}
              roughness={0.2}
            />
          </mesh>
        ))}
      </group>

      {/* Birthday Gazebo + Interactive Candle at Progress 1.0 */}
      <group position={[gazeboPos.x, 0, gazeboPos.z - 5]}>
        {/* Gazebo Floor */}
        <mesh position={[0, 0.15, 0]} receiveShadow>
          <cylinderGeometry args={[4.2, 4.4, 0.3, 24]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.6} />
        </mesh>
        {/* 4 Columns */}
        {[
          [-2.6, -2.6],
          [2.6, -2.6],
          [-2.6, 2.6],
          [2.6, 2.6],
        ].map(([cx, cz], i) => (
          <mesh key={i} position={[cx, 2.0, cz]} castShadow>
            <cylinderGeometry args={[0.18, 0.22, 3.6, 12]} />
            <meshStandardMaterial color="#e2e8f0" />
          </mesh>
        ))}
        {/* Gazebo Roof */}
        <mesh position={[0, 4.6, 0]} castShadow>
          <coneGeometry args={[4.6, 1.8, 12]} />
          <meshStandardMaterial color="#e11d48" roughness={0.6} />
        </mesh>

        {/* Table + Cake + Clickable Candle */}
        <mesh position={[0, 0.75, 0]} castShadow>
          <cylinderGeometry args={[1.0, 0.9, 0.9, 16]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
        <mesh position={[0, 1.4, 0]} castShadow>
          <cylinderGeometry args={[0.62, 0.65, 0.42, 20]} />
          <meshStandardMaterial color="#f9a8d4" roughness={0.45} />
        </mesh>
        <mesh
          position={[0, 1.82, 0]}
          onClick={(e) => {
            e.stopPropagation();
            if (candleLit) setCandleLit(false);
          }}
        >
          <cylinderGeometry args={[0.07, 0.08, 0.45, 12]} />
          <meshStandardMaterial color="#fef3c7" />
        </mesh>
        <mesh position={[0, 2.08, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.08, 6]} />
          <meshStandardMaterial color="#111827" />
        </mesh>
        <mesh ref={flameRef} position={[0, 2.22, 0]}>
          <coneGeometry args={[0.08, 0.24, 10]} />
          <meshStandardMaterial color="#fbbf24" emissive="#f97316" emissiveIntensity={2.2} />
        </mesh>
        <pointLight ref={candleLightRef} position={[0, 2.35, 0]} color="#fbbf24" intensity={1.0} distance={6} />

        {/* Rising smoke after candle blown out */}
        {!candleLit && (
          <group ref={smokeRef} position={[0, 2.15, 0]}>
            {[0, 1, 2, 3].map((i) => (
              <mesh key={i} position={[0, i * 0.25, 0]}>
                <sphereGeometry args={[0.07, 8, 8]} />
                <meshStandardMaterial color="#94a3b8" transparent opacity={0.45} />
              </mesh>
            ))}
          </group>
        )}

        {/* Happy Birthday 3D Floating Text after Finale */}
        {(stage === "finale" || !candleLit) && (
          <group ref={title3DRef} position={[0, 4.3, 0]}>
            <troikaText
              text="Happy Birthday!"
              fontSize={0.95}
              color="#ffd166"
              outlineWidth={0.04}
              outlineColor="#78350f"
              anchorX="center"
              anchorY="middle"
              position={[0, 0, 2.8]}
              rotation={[0, 0, 0]}
            />
          </group>
        )}
      </group>

      <ConfettiSystem
        active={!candleLit}
        origin={new THREE.Vector3(gazeboPos.x, 1.5, gazeboPos.z - 5)}
      />
    </>
  );
};
