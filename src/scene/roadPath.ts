import * as THREE from "three";

// brokie was here >:3 | @quieterdown! | 6767 gng
export const ROAD_CONTROL_POINTS: THREE.Vector3[] = [
  new THREE.Vector3(0, 0, 26),
  new THREE.Vector3(4, 0, 14),
  new THREE.Vector3(9, 0, 2),
  new THREE.Vector3(4, 0, -12),
  new THREE.Vector3(-6, 0, -24),
  new THREE.Vector3(-10, 0, -38),
  new THREE.Vector3(-4, 0, -52),
  new THREE.Vector3(6, 0, -64),
  new THREE.Vector3(5, 0, -78),
  new THREE.Vector3(0, 0, -92),
];

export const roadCurve = new THREE.CatmullRomCurve3(
  ROAD_CONTROL_POINTS,
  false,
  "catmullrom",
  0.5
);

export const MEMORY_PROGRESS_STOPS = [0.25, 0.5, 0.75] as const;

export function getGroundHeight(x: number, z: number): number {
  // Keep road corridor flat and smooth; gentle rolling hills outside
  const distFromCenter = Math.abs(x);
  const hillMask = Math.max(0, Math.min(1, (distFromCenter - 12) / 14));
  const wave =
    Math.sin(x * 0.08) * Math.cos(z * 0.08) * 1.4 +
    Math.sin((x + z) * 0.04) * 0.8;
  return wave * hillMask;
}
