import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Instance, Instances, Sky } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { playCandleFanfare, unlockAudio } from "../audio/soundscape";
import { createGlowTexture } from "../utils/textures";
import { getGroundHeight, MEMORY_PROGRESS_STOPS, roadCurve } from "./roadPath";
import { prefersReducedMotion, useJourneyStore } from "../store/useJourneyStore";

// brokie was here >:3 | @quieterdown! | 6767 gng

const HOUSE_SPECS = [
  { x: -13.5, z: 15, rot: 0.4, wall: "#a7f3d0", roof: "#475569", trim: "#fffbeb", awning: "#fbbf24" },
  { x: 16.5, z: 5, rot: -0.6, wall: "#ddd6fe", roof: "#334155", trim: "#fef3c7", awning: "#f472b6" },
  { x: -14, z: -7, rot: 0.5, wall: "#fed7aa", roof: "#7c2d12", trim: "#fffbeb", awning: "#38bdf8" },
  { x: 15, z: -21, rot: -0.4, wall: "#fef08a", roof: "#57534e", trim: "#fff7ed", awning: "#fb7185" },
  { x: -17, z: -35, rot: 0.7, wall: "#bae6fd", roof: "#1e3a8a", trim: "#fffbeb", awning: "#fbbf24" },
  { x: 14, z: -49, rot: -0.5, wall: "#fbcfe8", roof: "#831843", trim: "#fff1f2", awning: "#4ade80" },
  { x: -14, z: -67, rot: 0.35, wall: "#bbf7d0", roof: "#14532d", trim: "#f0fdf4", awning: "#c084fc" },
];

// Reused geometries keep cottage detailing cheap (one geometry upload per prop type).
const GEO = {
  body: new THREE.BoxGeometry(4.4, 3.6, 4.0),
  roof: new THREE.ConeGeometry(3.55, 2.05, 4),
  fascia: new THREE.BoxGeometry(5.02, 0.16, 5.02),
  chimney: new THREE.BoxGeometry(0.55, 1.4, 0.55),
  chimneyCap: new THREE.BoxGeometry(0.72, 0.14, 0.72),
  doorFrame: new THREE.BoxGeometry(1.18, 1.98, 0.12),
  door: new THREE.BoxGeometry(0.92, 1.78, 0.1),
  stoop: new THREE.BoxGeometry(1.5, 0.18, 0.95),
  windowFrame: new THREE.BoxGeometry(0.98, 0.92, 0.1),
  pane: new THREE.BoxGeometry(0.76, 0.7, 0.06),
  flowerBox: new THREE.BoxGeometry(2.7, 0.24, 0.32),
  awning: new THREE.BoxGeometry(1.2, 0.07, 0.62),
};

const ConfettiSystem: React.FC<{ active: boolean; origin: THREE.Vector3 }> = ({ active, origin }) => {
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

const Bench: React.FC<{ position: THREE.Vector3; yaw: number }> = ({ position, yaw }) => (
  <group position={position} rotation={[0, yaw, 0]}>
    <mesh position={[0, 0.46, 0]} castShadow>
      <boxGeometry args={[1.9, 0.09, 0.5]} />
      <meshStandardMaterial color="#b06a3b" roughness={0.85} />
    </mesh>
    <mesh position={[0, 0.78, -0.24]} rotation={[-0.16, 0, 0]} castShadow>
      <boxGeometry args={[1.9, 0.38, 0.08]} />
      <meshStandardMaterial color="#a75f34" roughness={0.85} />
    </mesh>
    {[-0.72, 0.72].map((x, i) => (
      <mesh key={i} position={[x, 0.23, 0]} castShadow>
        <boxGeometry args={[0.09, 0.46, 0.44]} />
        <meshStandardMaterial color="#334155" metalness={0.4} roughness={0.6} />
      </mesh>
    ))}
  </group>
);

const FenceRow: React.FC<{ x: number; z: number; count: number; rot?: number }> = ({
  x,
  z,
  count,
  rot = 0,
}) => {
  const spans = useMemo(
    () => Array.from({ length: count }, (_, i) => -((count - 1) * 0.38) / 2 + i * 0.38),
    [count]
  );
  return (
    <group position={[x, 0, z]} rotation={[0, rot, 0]}>
      <Instances limit={count}>
        <boxGeometry args={[0.09, 0.78, 0.09]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.8} />
        {spans.map((offset, i) => (
          <Instance key={i} position={[0, 0.4, offset]} />
        ))}
      </Instances>
      {[0.26, 0.6].map((y, i) => (
        <mesh key={i} position={[0, y, 0]} castShadow>
          <boxGeometry args={[0.05, 0.07, (count - 1) * 0.38 + 0.2]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
};

/** Warm fireflies drifting around the memory clearings and gazebo. */
const Fireflies: React.FC<{ clusters: THREE.Vector3[] }> = ({ clusters }) => {
  const perCluster = 22;
  const glow = useMemo(() => createGlowTexture(), []);
  useEffect(() => () => glow.dispose(), [glow]);
  const { geometry, base } = useMemo(() => {
    const base = new Float32Array(clusters.length * perCluster * 3);
    let i = 0;
    clusters.forEach((c) => {
      for (let n = 0; n < perCluster; n++) {
        base[i * 3] = c.x + (Math.random() - 0.5) * 7;
        base[i * 3 + 1] = 1.1 + Math.random() * 2.6;
        base[i * 3 + 2] = c.z + (Math.random() - 0.5) * 7;
        i += 1;
      }
    });
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(base.slice(), 3));
    return { geometry, base };
  }, [clusters, perCluster]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state) => {
    if (prefersReducedMotion()) return;
    const attr = geometry.getAttribute("position") as THREE.BufferAttribute;
    const t = state.clock.elapsedTime;
    const total = clusters.length * perCluster;
    for (let i = 0; i < total; i++) {
      const phase = i * 0.73;
      attr.setX(i, base[i * 3] + Math.sin(t * 0.55 + phase) * 0.55);
      attr.setY(i, base[i * 3 + 1] + Math.sin(t * 0.9 + phase * 1.3) * 0.4);
      attr.setZ(i, base[i * 3 + 2] + Math.cos(t * 0.5 + phase) * 0.55);
    }
    attr.needsUpdate = true;
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        map={glow}
        size={0.22}
        color="#ffe08a"
        transparent
        opacity={0.9}
        alphaTest={0.02}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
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

  // Road ribbon + warm stone curb shoulders
  const { roadGeom, curbGeom, dashes } = useMemo(() => {
    const steps = 160;
    const width = 4.6;
    const pts = roadCurve.getSpacedPoints(steps);
    const positions: number[] = [];
    const curbPositions: number[] = [];
    const indices: number[] = [];
    const curbIndices: number[] = [];
    const dashList: Array<{ pos: [number, number, number]; rotY: number }> = [];

    let curbVertex = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const tan = roadCurve.getTangentAt(i / steps).normalize();
      const perp = new THREE.Vector3(-tan.z, 0, tan.x).multiplyScalar(width / 2);

      positions.push(p.x - perp.x, 0.04, p.z - perp.z);
      positions.push(p.x + perp.x, 0.04, p.z + perp.z);

      if (i % 5 === 0 && i < pts.length - 2) {
        dashList.push({ pos: [p.x, 0.055, p.z], rotY: Math.atan2(tan.x, tan.z) });
      }

      if (i < pts.length - 1) {
        const a = i * 2;
        indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }

      // Curb strip on both shoulders (0.34u wide, slightly raised)
      if (i < pts.length - 1) {
        const next = pts[i + 1];
        const nextTan = roadCurve.getTangentAt((i + 1) / steps).normalize();
        const nextPerp = new THREE.Vector3(-nextTan.z, 0, nextTan.x).multiplyScalar(width / 2);

        [-1, 1].forEach((side) => {
          const innerNow = side < 0 ? p.x - perp.x : p.x + perp.x;
          const innerNowZ = side < 0 ? p.z - perp.z : p.z + perp.z;
          const innerNext = side < 0 ? next.x - nextPerp.x : next.x + nextPerp.x;
          const innerNextZ = side < 0 ? next.z - nextPerp.z : next.z + nextPerp.z;
          curbPositions.push(
            innerNow, 0.11, innerNowZ,
            innerNow + perp.x * 0.148 * side, 0.11, innerNowZ + perp.z * 0.148 * side
          );
          curbPositions.push(
            innerNext, 0.11, innerNextZ,
            innerNext + nextPerp.x * 0.148 * side, 0.11, innerNextZ + nextPerp.z * 0.148 * side
          );
          const base = curbVertex;
          curbIndices.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
          curbVertex += 4;
        });
      }
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    g.setIndex(indices);
    g.computeVertexNormals();

    const cg = new THREE.BufferGeometry();
    cg.setAttribute("position", new THREE.Float32BufferAttribute(curbPositions, 3));
    cg.setIndex(curbIndices);
    cg.computeVertexNormals();

    return { roadGeom: g, curbGeom: cg, dashes: dashList };
  }, []);

  // Deterministic trees: 24 deciduous + 10 pines
  const { deciduous, pines } = useMemo(() => {
    const deciduous = [];
    for (let i = 0; i < 24; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const z = 20 - i * 5.1;
      const x = side * (16 + ((i * 7) % 16));
      const scale = 0.85 + ((i * 13) % 10) * 0.055;
      deciduous.push({ pos: [x, getGroundHeight(x, z), z] as [number, number, number], scale });
    }
    const pines = Array.from({ length: 10 }, (_, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      const z = 10 - i * 10.4;
      const x = side * (24 + ((i * 9) % 9));
      return { pos: [x, getGroundHeight(x, z), z] as [number, number, number], scale: 0.9 + (i % 4) * 0.08 };
    });
    return { deciduous, pines };
  }, []);

  const flowers = useMemo(() => {
    const palette = ["#f472b6", "#fde047", "#ffffff", "#c084fc"];
    const arr = [];
    for (let i = 0; i < 96; i++) {
      const t = (i / 96) * 0.94 + 0.02;
      const p = roadCurve.getPointAt(t);
      const side = i % 2 === 0 ? -1 : 1;
      const offset = 2.9 + ((i * 17) % 8) * 0.42;
      const x = p.x + side * offset;
      const z = p.z + ((i % 3) - 1) * 0.7;
      arr.push({ pos: [x, 0, z] as [number, number, number], color: palette[i % palette.length] });
    }
    return arr;
  }, []);

  const bushes = useMemo(() => {
    const greens = ["#2f6f44", "#3c8552", "#27603b", "#4a9a5f"];
    const arr = [];
    for (let i = 0; i < 22; i++) {
      const t = 0.03 + i * 0.043;
      const p = roadCurve.getPointAt(t);
      const tan = roadCurve.getTangentAt(t);
      const side = i % 2 === 0 ? -1 : 1;
      const offset = 4.4 + (i % 3) * 0.85;
      const x = p.x + -tan.z * side * offset;
      const z = p.z + tan.x * side * offset;
      arr.push({
        pos: [x, 0.42, z] as [number, number, number],
        scale: 0.7 + ((i * 11) % 7) * 0.12,
        color: greens[i % greens.length],
      });
    }
    return arr;
  }, []);

  // 8 road lanterns (point-light budget: 8 + 2 gateway + doorway + candle = 12)
  const lanterns = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 8; i++) {
      const t = 0.08 + i * 0.112;
      const p = roadCurve.getPointAt(t);
      const tan = roadCurve.getTangentAt(t);
      const side = i % 2 === 0 ? -1 : 1;
      const x = p.x + -tan.z * side * 3.0;
      const z = p.z + tan.x * side * 3.0;
      arr.push([x, 0, z] as [number, number, number]);
    }
    return arr;
  }, []);

  const benches = useMemo(() => {
    const specs = [
      { t: 0.32, side: -1, offset: 5.4 },
      { t: 0.58, side: 1, offset: 5.2 },
      { t: 0.87, side: -1, offset: 5.6 },
    ];
    return specs.map((s) => {
      const p = roadCurve.getPointAt(s.t);
      const tan = roadCurve.getTangentAt(s.t);
      const perpX = -tan.z * s.side;
      const perpZ = tan.x * s.side;
      const pos = new THREE.Vector3(p.x + perpX * s.offset, 0, p.z + perpZ * s.offset);
      const yaw = Math.atan2(-perpX, -perpZ);
      return { pos, yaw };
    });
  }, []);

  const markerPositions = useMemo(() => MEMORY_PROGRESS_STOPS.map((t) => roadCurve.getPointAt(t)), []);
  const gazeboPos = useMemo(() => roadCurve.getPointAt(1.0), []);
  const confettiOrigin = useMemo(
    () => new THREE.Vector3(gazeboPos.x, 1.5, gazeboPos.z - 5),
    [gazeboPos]
  );
  const fireflyClusters = useMemo(
    () => [markerPositions[0], markerPositions[1], markerPositions[2], confettiOrigin],
    [markerPositions, confettiOrigin]
  );

  // Cake sprinkles around the three tiers
  const sprinkles = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => {
        const tier = i % 3;
        const radius = [0.74, 0.54, 0.35][tier];
        const angle = (i / 26) * Math.PI * 2 * 3;
        return {
          pos: [
            Math.cos(angle) * radius,
            [1.42, 1.7, 1.96][tier],
            Math.sin(angle) * radius,
          ] as [number, number, number],
          color: ["#f472b6", "#fde047", "#38bdf8", "#ffffff"][i % 4],
          rot: angle,
        };
      }),
    []
  );

  const fairyLights = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => {
        const angle = (i / 26) * Math.PI * 2;
        return {
          pos: [Math.cos(angle) * 4.62, 4.28 + (i % 3) * 0.03, Math.sin(angle) * 4.62] as [
            number,
            number,
            number
          ],
        };
      }),
    []
  );

  const scallops = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => {
        const angle = (i / 18) * Math.PI * 2;
        return {
          pos: [Math.cos(angle) * 4.62, 4.14, Math.sin(angle) * 4.62] as [number, number, number],
        };
      }),
    []
  );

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

    // Wildlife idle bounce (bird stays perched on its post)
    if (animalsRef.current && !reduced) {
      animalsRef.current.children.forEach((animal, i) => {
        if (i > 1) return;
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

    // Floating Happy Birthday 3D text above Gazebo (billboarded so it reads from every orbit angle)
    if (title3DRef.current) {
      if (!reduced) title3DRef.current.position.y = 7.2 + Math.sin(t * 2) * 0.12;
      title3DRef.current.lookAt(
        state.camera.position.x,
        title3DRef.current.position.y,
        state.camera.position.z
      );
    }
  });

  const blowCandle = () => {
    if (!candleLit) return;
    unlockAudio();
    playCandleFanfare();
    setCandleLit(false);
  };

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

      {/* Winding gravel road, stone curbs and cream center dashes */}
      <mesh geometry={roadGeom} receiveShadow>
        <meshStandardMaterial color="#9c7a54" roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={curbGeom} receiveShadow>
        <meshStandardMaterial color="#cbb894" roughness={0.92} side={THREE.DoubleSide} />
      </mesh>
      <Instances limit={dashes.length}>
        <boxGeometry args={[0.16, 0.02, 0.7]} />
        <meshStandardMaterial color="#fef3c7" />
        {dashes.map((d, i) => (
          <Instance key={i} position={d.pos} rotation={[0, d.rotY, 0]} />
        ))}
      </Instances>

      {/* 7 Pastel garden cottages with trim, stoops, flower boxes and awnings */}
      {HOUSE_SPECS.map((h, i) => (
        <group key={i} position={[h.x, getGroundHeight(h.x, h.z), h.z]} rotation={[0, h.rot, 0]}>
          <mesh geometry={GEO.body} position={[0, 1.8, 0]} castShadow receiveShadow>
            <meshStandardMaterial color={h.wall} roughness={0.78} />
          </mesh>
          <mesh geometry={GEO.roof} position={[0, 4.62, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <meshStandardMaterial color={h.roof} roughness={0.7} />
          </mesh>
          {/* Roof overhang / cream fascia board */}
          <mesh geometry={GEO.fascia} position={[0, 3.6, 0]} castShadow>
            <meshStandardMaterial color={h.trim} roughness={0.8} />
          </mesh>
          <mesh geometry={GEO.chimney} position={[1.1, 4.9, -0.6]} castShadow>
            <meshStandardMaterial color="#64748b" roughness={0.9} />
          </mesh>
          <mesh geometry={GEO.chimneyCap} position={[1.1, 5.65, -0.6]} castShadow>
            <meshStandardMaterial color={h.roof} roughness={0.85} />
          </mesh>
          {/* Arched/framed front door + stone stoop */}
          <mesh geometry={GEO.doorFrame} position={[0, 1.02, 2.02]}>
            <meshStandardMaterial color={h.trim} roughness={0.7} />
          </mesh>
          <mesh geometry={GEO.door} position={[0, 0.92, 2.1]}>
            <meshStandardMaterial color="#451a03" roughness={0.6} />
          </mesh>
          <mesh position={[0.32, 0.92, 2.16]}>
            <sphereGeometry args={[0.06, 8, 8]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh geometry={GEO.stoop} position={[0, 0.09, 2.5]} receiveShadow>
            <meshStandardMaterial color="#b8ab98" roughness={0.95} />
          </mesh>
          {/* Warm windows with cream frames */}
          {[-1.3, 1.3].map((x, wi) => (
            <group key={wi}>
              <mesh geometry={GEO.windowFrame} position={[x, 2.15, 2.02]}>
                <meshStandardMaterial color={h.trim} roughness={0.75} />
              </mesh>
              <mesh geometry={GEO.pane} position={[x, 2.15, 2.08]}>
                <meshStandardMaterial color="#fde047" emissive="#fbbf24" emissiveIntensity={0.85} />
              </mesh>
            </group>
          ))}
          {/* Shared flower box under both windows */}
          <mesh geometry={GEO.flowerBox} position={[0, 1.5, 2.2]} castShadow>
            <meshStandardMaterial color="#7c4a2d" roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.65, 2.2]}>
            <boxGeometry args={[2.55, 0.1, 0.24]} />
            <meshStandardMaterial color={h.awning} roughness={0.7} />
          </mesh>
          {/* Striped-feel awning over the door */}
          <mesh geometry={GEO.awning} position={[0, 2.92, 2.32]} rotation={[-0.22, 0, 0]} castShadow>
            <meshStandardMaterial color={h.awning} roughness={0.7} />
          </mesh>
        </group>
      ))}

      {/* Pickle/rail fences beside selected yards */}
      <FenceRow x={-10.6} z={18} count={8} />
      <FenceRow x={12.2} z={-27} count={7} rot={Math.PI / 2} />
      <FenceRow x={-12.1} z={-63} count={7} rot={Math.PI / 2} />

      {/* Instanced trees: trunks, deciduous canopies, pines */}
      <Instances limit={34}>
        <cylinderGeometry args={[0.25, 0.35, 2.2, 8]} />
        <meshStandardMaterial color="#5c3a21" roughness={0.9} />
        {deciduous.map((t, i) => (
          <Instance key={`d${i}`} position={[t.pos[0], t.pos[1] + 1.1 * t.scale, t.pos[2]]} scale={t.scale} />
        ))}
        {pines.map((t, i) => (
          <Instance key={`p${i}`} position={[t.pos[0], t.pos[1] + 1.4 * t.scale, t.pos[2]]} scale={t.scale} />
        ))}
      </Instances>
      <Instances limit={24}>
        <icosahedronGeometry args={[1.5, 1]} />
        <meshStandardMaterial color="#2f6f44" roughness={0.85} />
        {deciduous.map((t, i) => (
          <Instance key={i} position={[t.pos[0], t.pos[1] + 2.8 * t.scale, t.pos[2]]} scale={t.scale} />
        ))}
      </Instances>
      <Instances limit={20}>
        <coneGeometry args={[1.05, 2.6, 7]} />
        <meshStandardMaterial color="#1f6b45" roughness={0.85} />
        {pines.map((t, i) => (
          <Instance key={`a${i}`} position={[t.pos[0], t.pos[1] + 3.3 * t.scale, t.pos[2]]} scale={t.scale} />
        ))}
        {pines.map((t, i) => (
          <Instance key={`b${i}`} position={[t.pos[0], t.pos[1] + 4.4 * t.scale, t.pos[2]]} scale={t.scale * 0.72} />
        ))}
      </Instances>

      {/* Rounded bush hedges */}
      <Instances limit={22}>
        <icosahedronGeometry args={[0.62, 1]} />
        <meshStandardMaterial roughness={0.9} />
        {bushes.map((b, i) => (
          <Instance key={i} position={b.pos} scale={b.scale} color={b.color} />
        ))}
      </Instances>

      {/* Dense wildflowers near the bends */}
      <Instances limit={96}>
        <cylinderGeometry args={[0.04, 0.04, 0.35, 6]} />
        <meshStandardMaterial color="#15803d" />
        {flowers.map((f, i) => (
          <Instance key={`stem${i}`} position={[f.pos[0], 0.17, f.pos[2]]} />
        ))}
      </Instances>
      <Instances limit={96}>
        <sphereGeometry args={[0.14, 8, 8]} />
        <meshStandardMaterial />
        {flowers.map((f, i) => (
          <Instance key={`bloom${i}`} position={[f.pos[0], 0.38, f.pos[2]]} color={f.color} />
        ))}
      </Instances>

      {/* Roadside park benches at scenic overlooks */}
      {benches.map((b, i) => (
        <Bench key={i} position={b.pos} yaw={b.yaw} />
      ))}

      {/* 8 Road lanterns (instanced posts + emissive globes) */}
      <Instances limit={8}>
        <cylinderGeometry args={[0.08, 0.1, 2.6, 8]} />
        <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.5} />
        {lanterns.map((pos, i) => (
          <Instance key={i} position={[pos[0], 1.3, pos[2]]} />
        ))}
      </Instances>
      <Instances limit={8}>
        <sphereGeometry args={[0.22, 10, 10]} />
        <meshStandardMaterial color="#fef08a" emissive="#fbbf24" emissiveIntensity={1.6} />
        {lanterns.map((pos, i) => (
          <Instance key={i} position={[pos[0], 2.7, pos[2]]} />
        ))}
      </Instances>
      {lanterns.map((pos, i) => (
        <pointLight
          key={i}
          position={[pos[0], 2.7, pos[2]]}
          color="#fde047"
          intensity={0.65}
          distance={7}
          decay={2}
        />
      ))}

      {/* 3 Animated blocky animals: rabbit, tabby cat, fence bird */}
      <group ref={animalsRef}>
        <group position={[5.2, 0, 9]}>
          <mesh position={[0, 0.26, 0]} castShadow>
            <boxGeometry args={[0.45, 0.36, 0.6]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.52, 0.28]}>
            <boxGeometry args={[0.36, 0.34, 0.34]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.8} />
          </mesh>
          {[-0.08, 0.08].map((x, i) => (
            <mesh key={i} position={[x, 0.8, 0.28]} castShadow>
              <boxGeometry args={[0.08, 0.3, 0.08]} />
              <meshStandardMaterial color="#fbcfe8" roughness={0.85} />
            </mesh>
          ))}
          <mesh position={[0, 0.27, -0.36]}>
            <sphereGeometry args={[0.11, 8, 8]} />
            <meshStandardMaterial color="#ffffff" roughness={1} />
          </mesh>
          {[-0.1, 0.1].map((x, i) => (
            <mesh key={`w${i}`} position={[x, 0.45, 0.46]}>
              <boxGeometry args={[0.14, 0.012, 0.012]} />
              <meshStandardMaterial color="#cbd5e1" />
            </mesh>
          ))}
        </group>

        <group position={[-6.5, 0, -14]}>
          <mesh position={[0, 0.3, 0]} castShadow>
            <boxGeometry args={[0.4, 0.36, 0.72]} />
            <meshStandardMaterial color="#fb923c" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.58, 0.32]}>
            <boxGeometry args={[0.34, 0.32, 0.32]} />
            <meshStandardMaterial color="#fb923c" roughness={0.75} />
          </mesh>
          {[-0.11, 0.11].map((x, i) => (
            <mesh key={i} position={[x, 0.79, 0.32]}>
              <coneGeometry args={[0.07, 0.15, 4]} />
              <meshStandardMaterial color="#fdba74" />
            </mesh>
          ))}
          <mesh position={[0, 0.52, 0.5]}>
            <boxGeometry args={[0.14, 0.1, 0.08]} />
            <meshStandardMaterial color="#fed7aa" />
          </mesh>
          <mesh position={[0, 0.42, -0.44]} rotation={[0.9, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.05, 0.5, 6]} />
            <meshStandardMaterial color="#fb923c" />
          </mesh>
          {[-0.08, 0.08].map((x, i) => (
            <mesh key={`w${i}`} position={[x, 0.52, 0.55]}>
              <boxGeometry args={[0.13, 0.01, 0.01]} />
              <meshStandardMaterial color="#fdba74" />
            </mesh>
          ))}
        </group>

        <group position={[4.2, 0, -32]}>
          <mesh position={[0, 0.6, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 1.2, 8]} />
            <meshStandardMaterial color="#78350f" roughness={0.9} />
          </mesh>
          <group position={[0, 1.15, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.3, 0.28, 0.42]} />
              <meshStandardMaterial color="#38bdf8" />
            </mesh>
            <mesh position={[-0.18, 0.02, 0]} rotation={[0, 0, -0.35]}>
              <boxGeometry args={[0.06, 0.14, 0.26]} />
              <meshStandardMaterial color="#0ea5e9" />
            </mesh>
            <mesh position={[0.18, 0.02, 0]} rotation={[0, 0, 0.35]}>
              <boxGeometry args={[0.06, 0.14, 0.26]} />
              <meshStandardMaterial color="#0ea5e9" />
            </mesh>
            <mesh position={[0, 0.04, 0.28]} rotation={[Math.PI / 2, 0, 0]}>
              <coneGeometry args={[0.07, 0.16, 6]} />
              <meshStandardMaterial color="#f59e0b" />
            </mesh>
            <mesh position={[0, 0.02, -0.29]}>
              <boxGeometry args={[0.1, 0.04, 0.16]} />
              <meshStandardMaterial color="#0284c7" />
            </mesh>
          </group>
        </group>
      </group>

      {/* 3 Memory stop crystals with ground halos */}
      {markerPositions.map((p, idx) => (
        <mesh key={`halo${idx}`} position={[p.x, 0.07, p.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.95, 0.06, 8, 24]} />
          <meshStandardMaterial
            color={["#fbbf24", "#f472b6", "#38bdf8"][idx]}
            emissive={["#f59e0b", "#ec4899", "#0284c7"][idx]}
            emissiveIntensity={1.4}
            roughness={0.4}
          />
        </mesh>
      ))}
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

      {/* Birthday Gazebo + fairy lights + tiered cake + interactive candle */}
      <group position={[gazeboPos.x, 0, gazeboPos.z - 5]}>
        {/* Stone steps + cream plinth */}
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <cylinderGeometry args={[4.95, 5.05, 0.12, 28]} />
          <meshStandardMaterial color="#b8ab98" roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.18, 0]} receiveShadow>
          <cylinderGeometry args={[4.2, 4.4, 0.3, 28]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.6} />
        </mesh>

        {/* Columns with bases and capitals */}
        {[
          [-2.6, -2.6],
          [2.6, -2.6],
          [-2.6, 2.6],
          [2.6, 2.6],
        ].map(([cx, cz], i) => (
          <group key={i} position={[cx, 0, cz]}>
            <mesh position={[0, 0.42, 0]} castShadow>
              <cylinderGeometry args={[0.3, 0.34, 0.3, 12]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
            </mesh>
            <mesh position={[0, 2.15, 0]} castShadow>
              <cylinderGeometry args={[0.18, 0.22, 3.5, 12]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.65} />
            </mesh>
            <mesh position={[0, 4.0, 0]} castShadow>
              <boxGeometry args={[0.52, 0.22, 0.52]} />
              <meshStandardMaterial color="#fef3c7" roughness={0.6} />
            </mesh>
          </group>
        ))}

        {/* Eaves ring + scalloped pastel trim + fairy lights */}
        <mesh position={[0, 4.2, 0]} castShadow>
          <cylinderGeometry args={[4.7, 4.7, 0.2, 28]} />
          <meshStandardMaterial color="#fef3c7" roughness={0.7} />
        </mesh>
        <Instances limit={18}>
          <sphereGeometry args={[0.19, 10, 10]} />
          <meshStandardMaterial color="#f9a8d4" roughness={0.7} />
          {scallops.map((s, i) => (
            <Instance key={i} position={s.pos} scale={[1, 0.85, 1]} />
          ))}
        </Instances>
        <mesh position={[0, 4.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[4.62, 0.018, 6, 48]} />
          <meshStandardMaterial color="#4b5563" roughness={0.8} />
        </mesh>
        <Instances limit={26}>
          <sphereGeometry args={[0.075, 8, 8]} />
          <meshStandardMaterial color="#fff1b8" emissive="#fde047" emissiveIntensity={1.8} />
          {fairyLights.map((l, i) => (
            <Instance key={i} position={l.pos} />
          ))}
        </Instances>

        {/* Two-tier pastel celebration roof + gold finial */}
        <mesh position={[0, 4.82, 0]} castShadow>
          <coneGeometry args={[4.9, 0.95, 14]} />
          <meshStandardMaterial color="#f472b6" roughness={0.6} />
        </mesh>
        <mesh position={[0, 5.72, 0]} castShadow>
          <coneGeometry args={[3.15, 1.75, 14]} />
          <meshStandardMaterial color="#e11d48" roughness={0.6} />
        </mesh>
        <mesh position={[0, 6.72, 0]}>
          <sphereGeometry args={[0.2, 12, 12]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.2} />
        </mesh>

        {/* Hanging lanterns on the eaves (emissive only — light budget stays at 12) */}
        {[
          [-2.6, -2.6],
          [2.6, -2.6],
          [-2.6, 2.6],
          [2.6, 2.6],
        ].map(([lx, lz], i) => (
          <group key={`lamp${i}`} position={[lx, 0, lz]}>
            <mesh position={[0, 3.78, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 0.42, 4]} />
              <meshStandardMaterial color="#334155" />
            </mesh>
            <mesh position={[0, 3.44, 0]}>
              <boxGeometry args={[0.26, 0.32, 0.26]} />
              <meshStandardMaterial color="#fef3c7" emissive="#fbbf24" emissiveIntensity={1.7} />
            </mesh>
            <mesh position={[0, 3.23, 0]}>
              <coneGeometry args={[0.16, 0.12, 4]} />
              <meshStandardMaterial color="#b45309" />
            </mesh>
          </group>
        ))}

        {/* Table + three-tier frosted cake with sprinkles */}
        <mesh position={[0, 0.72, 0]} castShadow>
          <cylinderGeometry args={[1.05, 0.95, 0.9, 20]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.6} />
        </mesh>
        {[
          { r: 0.78, h: 0.3, y: 1.35, color: "#f9a8d4" },
          { r: 0.58, h: 0.28, y: 1.64, color: "#fef3c7" },
          { r: 0.39, h: 0.26, y: 1.91, color: "#ddd6fe" },
        ].map((tier, i) => (
          <mesh key={i} position={[0, tier.y, 0]} castShadow>
            <cylinderGeometry args={[tier.r, tier.r, tier.h, 22]} />
            <meshStandardMaterial color={tier.color} roughness={0.55} />
          </mesh>
        ))}
        {[
          { r: 0.79, y: 1.49 },
          { r: 0.59, y: 1.77 },
          { r: 0.4, y: 2.03 },
        ].map((rim, i) => (
          <mesh key={`rim${i}`} position={[0, rim.y, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[rim.r, 0.035, 6, 24]} />
            <meshStandardMaterial color="#ffffff" roughness={0.5} />
          </mesh>
        ))}
        <Instances limit={26}>
          <boxGeometry args={[0.05, 0.05, 0.05]} />
          <meshStandardMaterial roughness={0.45} />
          {sprinkles.map((s, i) => (
            <Instance key={i} position={s.pos} rotation={[0, s.rot, 0.4]} color={s.color} />
          ))}
        </Instances>

        {/* Candle (3D mesh click also blows it out) */}
        <mesh
          position={[0, 2.16, 0]}
          onClick={(e) => {
            e.stopPropagation();
            blowCandle();
          }}
        >
          <cylinderGeometry args={[0.07, 0.08, 0.4, 12]} />
          <meshStandardMaterial color="#fef3c7" />
        </mesh>
        <mesh position={[0, 2.39, 0]}>
          <cylinderGeometry args={[0.014, 0.014, 0.08, 6]} />
          <meshStandardMaterial color="#111827" />
        </mesh>
        <mesh ref={flameRef} position={[0, 2.54, 0]}>
          <coneGeometry args={[0.08, 0.24, 10]} />
          <meshStandardMaterial color="#fbbf24" emissive="#f97316" emissiveIntensity={2.2} />
        </mesh>
        <pointLight ref={candleLightRef} position={[0, 2.65, 0]} color="#fbbf24" intensity={1.0} distance={6} />

        {/* Rising smoke after candle blown out */}
        {!candleLit && (
          <group ref={smokeRef} position={[0, 2.45, 0]}>
            {[0, 1, 2, 3, 4].map((i) => (
              <mesh key={i} position={[0, i * 0.22, 0]}>
                <sphereGeometry args={[0.07 + i * 0.008, 8, 8]} />
                <meshStandardMaterial color="#94a3b8" transparent opacity={0.4} />
              </mesh>
            ))}
          </group>
        )}

        {/* Floating Happy Birthday 3D text revealed after the finale */}
        {(stage === "finale" || !candleLit) && (
          <group ref={title3DRef} position={[0, 7.2, 0]}>
            <troikaText
              text="Happy Birthday!"
              fontSize={1.15}
              color="#ffd166"
              outlineWidth={0.05}
              outlineColor="#78350f"
              anchorX="center"
              anchorY="middle"
            />
          </group>
        )}
      </group>

      <ConfettiSystem active={!candleLit} origin={confettiOrigin} />
      <Fireflies clusters={fireflyClusters} />
    </>
  );
};
