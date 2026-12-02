import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, extend } from "@react-three/fiber";
import { Text as TroikaText } from "troika-three-text";
import type { CharacterConfig } from "../store/useJourneyStore";

// Register troika-three-text as a React Three Fiber element
extend({ TroikaText });

declare module "@react-three/fiber" {
  interface ThreeElements {
    troikaText: Record<string, unknown>;
  }
}

// brokie was here >:3 | @quieterdown! | 6767 gng
interface BlockyCharacterProps {
  config: CharacterConfig;
  position?: [number, number, number];
  seated?: boolean;
  scale?: number;
  nameY?: number;
}

function createClothingTexture(baseColor: string, pattern: CharacterConfig["pattern"]): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d")!;

  if (pattern === "gradient") {
    const g = ctx.createLinearGradient(0, 0, 64, 64);
    g.addColorStop(0, baseColor);
    g.addColorStop(1, "#ffffff");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  } else {
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 64, 64);
  }

  if (pattern === "stripes") {
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    for (let y = 0; y < 64; y += 12) {
      ctx.fillRect(0, y, 64, 5);
    }
  } else if (pattern === "dots") {
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    for (let x = 8; x < 64; x += 16) {
      for (let y = 8; y < 64; y += 16) {
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export const BlockyCharacter: React.FC<BlockyCharacterProps> = ({
  config,
  position = [0, 0, 0],
  seated = false,
  scale = 1,
  nameY = 1.95,
}) => {
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);
  const headRef = useRef<THREE.Group>(null);

  const shirtTexture = useMemo(
    () => createClothingTexture(config.clothing, config.pattern),
    [config.clothing, config.pattern]
  );

  useEffect(() => {
    return () => {
      shirtTexture.dispose();
    };
  }, [shirtTexture]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (leftArmRef.current) leftArmRef.current.rotation.x = Math.sin(t * 2.2) * 0.12 - (seated ? 0.45 : 0);
    if (rightArmRef.current) rightArmRef.current.rotation.x = -Math.sin(t * 2.2) * 0.12 - (seated ? 0.45 : 0);
    if (headRef.current) headRef.current.rotation.y = Math.sin(t * 1.1) * 0.08;
  });

  return (
    <group position={position} scale={scale}>
      {/* Floating 3D troika-three-text Nametag */}
      <troikaText
        text={config.name || "Friend"}
        fontSize={0.22}
        color="#fff7d6"
        outlineWidth={0.02}
        outlineColor="#0f172a"
        anchorX="center"
        anchorY="middle"
        position={[0, nameY, 0]}
        rotation={[0, Math.PI, 0]}
      />

      {/* Head Group */}
      <group ref={headRef} position={[0, 1.25, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.56, 0.56, 0.56]} />
          <meshStandardMaterial color={config.skin} roughness={0.6} />
        </mesh>
        {/* Eyes (facing forward along +Z locally, rotated with vehicle) */}
        <mesh position={[-0.12, 0.04, 0.29]}>
          <boxGeometry args={[0.07, 0.09, 0.02]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0.12, 0.04, 0.29]}>
          <boxGeometry args={[0.07, 0.09, 0.02]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        {/* Smile */}
        <mesh position={[0, -0.1, 0.29]}>
          <boxGeometry args={[0.16, 0.03, 0.02]} />
          <meshStandardMaterial color="#7c2d12" />
        </mesh>

        {/* Hair Styles (0: Flat, 1: Spiky, 2: Curly, 3: Long, 4: Mohawk) */}
        {config.hairStyle === 0 && (
          <mesh position={[0, 0.3, 0]} castShadow>
            <boxGeometry args={[0.6, 0.14, 0.6]} />
            <meshStandardMaterial color={config.hairColor} roughness={0.7} />
          </mesh>
        )}
        {config.hairStyle === 1 && (
          <group position={[0, 0.33, 0]}>
            {[-0.16, 0, 0.16].map((x, idx) => (
              <mesh key={idx} position={[x, 0.08, 0]} castShadow>
                <coneGeometry args={[0.12, 0.28, 4]} />
                <meshStandardMaterial color={config.hairColor} roughness={0.7} />
              </mesh>
            ))}
          </group>
        )}
        {config.hairStyle === 2 && (
          <group position={[0, 0.28, -0.02]}>
            {[-0.2, 0, 0.2].map((x, i) => (
              <mesh key={i} position={[x, 0.05, 0]} castShadow>
                <sphereGeometry args={[0.18, 10, 10]} />
                <meshStandardMaterial color={config.hairColor} roughness={0.8} />
              </mesh>
            ))}
          </group>
        )}
        {config.hairStyle === 3 && (
          <group>
            <mesh position={[0, 0.31, 0]} castShadow>
              <boxGeometry args={[0.62, 0.14, 0.62]} />
              <meshStandardMaterial color={config.hairColor} roughness={0.7} />
            </mesh>
            <mesh position={[0, -0.05, -0.27]} castShadow>
              <boxGeometry args={[0.6, 0.68, 0.12]} />
              <meshStandardMaterial color={config.hairColor} roughness={0.7} />
            </mesh>
          </group>
        )}
        {config.hairStyle === 4 && (
          <mesh position={[0, 0.38, 0]} castShadow>
            <boxGeometry args={[0.16, 0.26, 0.56]} />
            <meshStandardMaterial color={config.hairColor} roughness={0.65} />
          </mesh>
        )}

        {/* Accessories */}
        {config.accessory === "hat" && (
          <group position={[0, 0.38, 0]}>
            <mesh position={[0, 0, 0]} castShadow>
              <cylinderGeometry args={[0.42, 0.42, 0.06, 16]} />
              <meshStandardMaterial color="#f59e0b" roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.18, 0]} castShadow>
              <cylinderGeometry args={[0.26, 0.28, 0.3, 16]} />
              <meshStandardMaterial color="#f59e0b" roughness={0.4} />
            </mesh>
          </group>
        )}
        {config.accessory === "glasses" && (
          <group position={[0, 0.04, 0.3]}>
            <mesh position={[-0.12, 0, 0]}>
              <boxGeometry args={[0.18, 0.12, 0.03]} />
              <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.2} />
            </mesh>
            <mesh position={[0.12, 0, 0]}>
              <boxGeometry args={[0.18, 0.12, 0.03]} />
              <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0.02, 0]}>
              <boxGeometry args={[0.08, 0.03, 0.03]} />
              <meshStandardMaterial color="#e2e8f0" />
            </mesh>
          </group>
        )}
      </group>

      {/* Blocky Torso */}
      <mesh position={[0, 0.62, 0]} castShadow>
        <boxGeometry args={[0.68, 0.72, 0.36]} />
        <meshStandardMaterial map={shirtTexture} roughness={0.55} />
      </mesh>

      {/* Arms */}
      <mesh ref={leftArmRef} position={[-0.48, 0.65, 0]} castShadow>
        <boxGeometry args={[0.24, 0.66, 0.24]} />
        <meshStandardMaterial color={config.skin} roughness={0.6} />
      </mesh>
      <mesh ref={rightArmRef} position={[0.48, 0.65, 0]} castShadow>
        <boxGeometry args={[0.24, 0.66, 0.24]} />
        <meshStandardMaterial color={config.skin} roughness={0.6} />
      </mesh>

      {/* Legs */}
      <group position={[0, 0.15, seated ? 0.18 : 0]} rotation={[seated ? -Math.PI / 2.2 : 0, 0, 0]}>
        <mesh position={[-0.17, -0.2, 0]} castShadow>
          <boxGeometry args={[0.28, 0.56, 0.28]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} />
        </mesh>
        <mesh position={[0.17, -0.2, 0]} castShadow>
          <boxGeometry args={[0.28, 0.56, 0.28]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} />
        </mesh>
      </group>
    </group>
  );
};
